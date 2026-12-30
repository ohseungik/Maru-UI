import { expect, test as base, type Page } from '@playwright/test';

// Every test also fails on an error in the page, not only on what it asserts.
const test = base.extend<{ noPageErrors: void }>({
  noPageErrors: [
    // Not called `use`, which the React hooks lint rule would take for React's own.
    async ({ page }, run) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      await run();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const field = (page: Page) => page.getByRole('textbox', { name: 'Message' });
const messages = (page: Page) =>
  page.getByRole('region', { name: 'Conversation' }).getByRole('listitem');
const status = (page: Page) => page.getByRole('status').filter({ hasText: /Maru|Reply/ });
const chatMenu = (page: Page) => page.getByRole('button', { name: 'Chat' });

async function askWithoutWaiting(page: Page, question: string) {
  await field(page).fill(question);
  await field(page).press('Enter');
}

async function askAndWait(page: Page, question: string) {
  await askWithoutWaiting(page, question);
  await expect(status(page)).toHaveText('Maru replied.', { timeout: 20_000 });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('Enter sends, Shift+Enter adds a line, and the reply is announced', async ({ page }) => {
  await field(page).fill('first line');
  await field(page).press('Shift+Enter');
  await field(page).pressSequentially('second line');
  await expect(messages(page)).toHaveCount(0);

  await field(page).press('Enter');
  await expect(messages(page)).toHaveCount(2);
  await expect(messages(page).first()).toContainText('first line\nsecond line', {
    useInnerText: true,
  });
  await expect(field(page)).toHaveValue('');
  await expect(field(page)).toBeFocused();
  await expect(status(page)).toHaveText('Maru is replying.');
  await expect(status(page)).toHaveText('Maru replied.', { timeout: 20_000 });
});

test('Enter that confirms IME text does not send', async ({ page }) => {
  await field(page).fill('안녕');
  await field(page).dispatchEvent('keydown', { key: 'Enter', isComposing: true });

  await expect(messages(page)).toHaveCount(0);
  await expect(field(page)).toHaveValue('안녕');
});

async function replySlowly(page: Page) {
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('combobox', { name: 'Reply speed' }).selectOption('slow');
  await page.keyboard.press('Escape');
}

test('Stop cuts the reply short and returns to the message field', async ({ page }) => {
  await replySlowly(page);
  await askWithoutWaiting(page, 'How do themes work?');

  // Sending leaves focus in the field, and Stop is the next stop for Tab.
  await expect(field(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Stop' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(status(page)).toHaveText('Reply stopped.');
  await expect(messages(page).last()).toContainText('Stopped');
  await expect(field(page)).toBeFocused();
});

test('Stop does not send the next question typed while waiting', async ({ page }) => {
  await replySlowly(page);
  await askWithoutWaiting(page, 'How do themes work?');
  await field(page).fill('my next question');

  await page.getByRole('button', { name: 'Stop' }).click();

  await expect(status(page)).toHaveText('Reply stopped.');
  await expect(messages(page)).toHaveCount(2);
  await expect(field(page)).toHaveValue('my next question');
});

test('focus is not lost when a reply ends while Stop has it', async ({ page }) => {
  await askWithoutWaiting(page, 'How do themes work?');
  await page.getByRole('button', { name: 'Stop' }).focus();

  await expect(status(page)).toHaveText('Maru replied.', { timeout: 20_000 });
  await expect(field(page)).toBeFocused();
});

test('focus stays where the reader moved it when a reply ends', async ({ page }) => {
  await askWithoutWaiting(page, 'How do themes work?');
  await page.getByRole('button', { name: 'Stop' }).focus();
  await chatMenu(page).focus();

  await expect(status(page)).toHaveText('Maru replied.', { timeout: 20_000 });
  await expect(chatMenu(page)).toBeFocused();
});

test('the conversation can be copied from the menu', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await expect(chatMenu(page)).toBeDisabled();
  await askAndWait(page, 'How do themes work?');

  await chatMenu(page).press('Enter');
  await page.getByRole('menuitem', { name: 'Copy conversation' }).press('Enter');

  await expect(chatMenu(page)).toBeFocused();
  // Windows puts CRLF line endings on its clipboard.
  const clipboard = () =>
    page.evaluate(async () => (await navigator.clipboard.readText()).replaceAll('\r\n', '\n'));
  await expect.poll(clipboard).toMatch(/^You: How do themes work\?\n\nMaru: /);
});

test('clearing asks first, and returns focus to a sensible place', async ({ page }) => {
  await askAndWait(page, 'How do themes work?');
  const dialog = page.getByRole('dialog', { name: 'Clear the conversation?' });
  const openDialog = async () => {
    await chatMenu(page).press('ArrowUp');
    await expect(page.getByRole('menuitem', { name: 'Clear conversation' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
  };

  await openDialog();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(chatMenu(page)).toBeFocused();
  await expect(messages(page)).toHaveCount(2);

  await openDialog();
  await dialog.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(messages(page)).toHaveCount(0);
  await expect(field(page)).toBeFocused();
});

test('the theme choice survives a reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('switch', { name: 'Dark mode' }).press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('nothing scrolls sideways on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await askAndWait(page, 'How do themes work?');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
