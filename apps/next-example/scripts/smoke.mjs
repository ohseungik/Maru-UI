/* global document, getComputedStyle */
// Starts the production build (`pnpm build` first) and checks, in a real browser, that:
//   1. the server's HTML is complete and consistent without any JavaScript,
//   2. hydration logs no error and changes no id (React `useId` agrees on server and client),
//   3. the interactive components work after hydration,
//   4. the tokens follow the system color scheme.
// Exits with 1 when any check fails. See docs/adr/004-ssr-strategy.md.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT ?? 3100);
// SMOKE_ORIGIN points the checks at a server that is already running, instead of `next start`.
const EXTERNAL_ORIGIN = process.env.SMOKE_ORIGIN;
const ORIGIN = EXTERNAL_ORIGIN ?? `http://127.0.0.1:${PORT}`;
const appDir = fileURLToPath(new URL('..', import.meta.url));

const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? `\n      ${detail}` : ''}`);
  if (!ok) failures.push(name);
};

const server = EXTERNAL_ORIGIN
  ? null
  : spawn(
      process.execPath,
      [
        createRequire(import.meta.url).resolve('next/dist/bin/next'),
        'start',
        '-p',
        String(PORT),
        '-H',
        '127.0.0.1',
      ],
      {
        cwd: appDir,
        stdio: ['ignore', 'inherit', 'inherit'],
      },
    );
let serverExited = false;
server?.on('exit', () => {
  serverExited = true;
});

async function waitForServer() {
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (serverExited) throw new Error('next start exited. Did you run `pnpm build` first?');
    try {
      const response = await fetch(ORIGIN);
      if (response.ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Nothing answered on ${ORIGIN} within 60 seconds.`);
}

/** Facts about the DOM that must hold both before and after hydration. */
const inspectDom = () => {
  const ids = [...document.querySelectorAll('[id]')]
    .map((node) => node.id)
    // Next adds its own route announcer after hydration.
    .filter((id) => !id.startsWith('__next'));
  const missing = (selector, attribute) =>
    [...document.querySelectorAll(selector)].flatMap((node) =>
      (node.getAttribute(attribute) ?? '')
        .split(/\s+/)
        .filter((id) => id && !document.getElementById(id))
        .map((id) => `${selector} -> #${id}`),
    );
  return {
    ids,
    duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
    brokenLinks: [
      ...missing('label[for]', 'for'),
      ...missing('[aria-describedby]', 'aria-describedby'),
      ...missing('[aria-labelledby]', 'aria-labelledby'),
    ],
    combobox: document.querySelectorAll('[role="combobox"]').length,
    radioGroup: document.querySelectorAll('fieldset[role="radiogroup"] legend').length,
    tableCaption: document.querySelectorAll('table > caption').length,
    textarea: document.querySelectorAll('textarea').length,
    liveRegions: document.querySelectorAll('[role="status"], [role="alert"]').length,
  };
};

const browser = await chromium.launch();
try {
  await waitForServer();

  // 1. The HTML the server sent, as text.
  const serverResponse = await fetch(ORIGIN);
  check('the page answers 200', serverResponse.status === 200, String(serverResponse.status));
  const serverHtml = await serverResponse.text();
  for (const [name, pattern] of [
    ['server HTML has the page heading', /<h1/],
    ['server HTML has the combobox', /role="combobox"/],
    ['server HTML has the radio group', /<fieldset[^>]*role="radiogroup"/],
    ['server HTML has the table caption', /<caption/],
    ['server HTML has the textarea', /<textarea/],
    ['server HTML has the live regions', /role="status"/],
  ]) {
    check(name, pattern.test(serverHtml));
  }

  // The same HTML as a DOM, with every script blocked, so React never touches it.
  const parsing = await browser.newContext();
  const parsingPage = await parsing.newPage();
  await parsingPage.route('**/*.js', (route) => route.abort());
  await parsingPage.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
  const serverDom = await parsingPage.evaluate(inspectDom);
  await parsing.close();
  check(
    'server DOM: every label and aria reference points at an element',
    serverDom.brokenLinks.length === 0,
    serverDom.brokenLinks.join(', '),
  );
  check(
    'server DOM: ids are unique',
    serverDom.duplicateIds.length === 0,
    serverDom.duplicateIds.join(', '),
  );
  check('server DOM: it has ids to compare', serverDom.ids.length > 0);

  // 2. The same page with JavaScript, watching the console.
  const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' });
  const page = await context.newPage();
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      problems.push(`console.${message.type()}: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));

  await page.goto(ORIGIN, { waitUntil: 'networkidle' });
  // React marks the nodes it has taken over; wait for that before looking at ids.
  await page.waitForFunction(
    () =>
      Object.keys(document.querySelector('button') ?? {}).some((key) =>
        key.startsWith('__reactFiber'),
      ),
    undefined,
    { timeout: 15_000 },
  );

  const hydrated = await page.evaluate(inspectDom);
  const sorted = (ids) => [...ids].sort().join(', ');
  check(
    'hydration keeps exactly the ids the server made (useId matches)',
    sorted(serverDom.ids) === sorted(hydrated.ids),
    `server:  ${sorted(serverDom.ids)}\n      browser: ${sorted(hydrated.ids)}`,
  );
  check(
    'hydrated DOM: references still resolve and ids stay unique',
    hydrated.brokenLinks.length === 0 && hydrated.duplicateIds.length === 0,
    [...hydrated.brokenLinks, ...hydrated.duplicateIds].join(', '),
  );

  await page.getByRole('button', { name: 'Show toast' }).click();
  await page.getByRole('status').filter({ hasText: 'Saved' }).waitFor({ timeout: 10_000 });
  check('a toast announces itself after hydration', true);

  // Interactions that depend on state, the Popover API and the top layer.
  const combobox = page.getByRole('combobox', { name: /City/ });
  await combobox.focus();
  await page.keyboard.press('ArrowDown');
  check('combobox opens its list', await page.getByRole('listbox', { name: /City/ }).isVisible());
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  check('combobox chooses with the keyboard', (await combobox.inputValue()) === 'Busan');

  await page.getByRole('radio', { name: 'Free' }).focus();
  await page.keyboard.press('ArrowRight');
  check(
    'radio group moves with the arrow keys',
    await page.getByRole('radio', { name: 'Pro' }).isChecked(),
  );

  await page.getByRole('button', { name: 'Open dialog' }).click();
  const dialog = page.getByRole('dialog', { name: 'Hello from a dialog' });
  check('dialog opens', await dialog.isVisible());
  await page.keyboard.press('Escape');
  check('Esc closes the dialog', await dialog.isHidden());

  await page.getByRole('button', { name: 'Hover or focus me' }).focus();
  check(
    'tooltip opens on focus',
    await page.getByRole('tooltip').filter({ hasText: 'Opens in the top layer' }).isVisible(),
  );

  check(
    'no console errors, warnings or page errors',
    problems.length === 0,
    problems.join('\n      '),
  );

  // 4. The tokens follow the system color scheme without any script.
  const background = (scheme) =>
    browser.newContext({ colorScheme: scheme }).then(async (scoped) => {
      const scopedPage = await scoped.newPage();
      await scopedPage.goto(ORIGIN, { waitUntil: 'domcontentloaded' });
      const value = await scopedPage.evaluate(
        () => getComputedStyle(document.body).backgroundColor,
      );
      await scoped.close();
      return value;
    });
  const [light, dark] = [await background('light'), await background('dark')];
  check('light and dark use different backgrounds', light !== dark, `${light} / ${dark}`);
  check('the page is not left unstyled', light !== 'rgba(0, 0, 0, 0)', light);

  await context.close();
} catch (error) {
  failures.push('the smoke test itself');
  console.error(error);
} finally {
  await browser.close();
  server?.kill();
}

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}
console.log('\nAll checks passed.');
process.exit(0);
