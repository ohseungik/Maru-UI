import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Menu, MenuItem, MenuSeparator } from './index';

function setup(onSelect = vi.fn()) {
  render(
    <>
      <button type="button">Before</button>
      <Menu trigger={<button type="button">Actions</button>}>
        <MenuItem onSelect={() => onSelect('rename')}>Rename</MenuItem>
        <MenuItem onSelect={() => onSelect('duplicate')}>Duplicate</MenuItem>
        <MenuItem disabled onSelect={() => onSelect('archive')}>
          Archive
        </MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger" onSelect={() => onSelect('delete')}>
          Delete
        </MenuItem>
      </Menu>
      <button type="button">After</button>
    </>,
  );
  return { trigger: screen.getByRole('button', { name: 'Actions' }), onSelect };
}

describe('Menu', () => {
  it('is only a closed button until it opens', () => {
    const { trigger } = setup();

    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).not.toHaveAttribute('aria-controls');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens on click, named by its trigger, with focus on the first item', async () => {
    const { trigger } = setup();
    await userEvent.click(trigger);

    const menu = screen.getByRole('menu', { name: 'Actions' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('aria-controls', menu.id);
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
  });

  it('keeps the id the trigger already has', async () => {
    render(
      <Menu
        trigger={
          <button type="button" id="mine">
            Actions
          </button>
        }
      >
        <MenuItem>One</MenuItem>
      </Menu>,
    );
    await userEvent.click(screen.getByRole('button'));

    expect(screen.getByRole('menu')).toHaveAttribute('aria-labelledby', 'mine');
  });

  it('opens with Enter, Space or ArrowDown on the first item, and ArrowUp on the last', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();

    trigger.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await user.keyboard('{Escape}');

    await user.keyboard(' ');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await user.keyboard('{Escape}');

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
    await user.keyboard('{Escape}');

    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
  });

  it('moves with the arrow keys, wraps, and skips disabled items', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();

    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
  });

  it('jumps with Home and End', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    await user.keyboard('{End}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();

    await user.keyboard('{Home}');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
  });

  it('jumps to the next item that starts with the typed letter', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    await user.keyboard('d');
    expect(screen.getByRole('menuitem', { name: 'Duplicate' })).toHaveFocus();

    await user.keyboard('d');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();
  });

  it('does not land on a disabled item when typing', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    await user.keyboard('a');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();
  });

  it('chooses with Enter, closes, and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    const { trigger, onSelect } = setup();
    await user.click(trigger);
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onSelect).toHaveBeenCalledWith('duplicate');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('chooses with Space and with a click', async () => {
    const user = userEvent.setup();
    const { trigger, onSelect } = setup();
    await user.click(trigger);
    await user.keyboard(' ');
    expect(onSelect).toHaveBeenLastCalledWith('rename');

    await user.click(trigger);
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onSelect).toHaveBeenLastCalledWith('delete');
    expect(trigger).toHaveFocus();
  });

  it('does not choose a disabled item, and stays open', async () => {
    const user = userEvent.setup();
    const { trigger, onSelect } = setup();
    await user.click(trigger);

    const archive = screen.getByRole('menuitem', { name: 'Archive' });
    expect(archive).toHaveAttribute('aria-disabled', 'true');
    await user.click(archive);

    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('closes with Esc and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps Esc from reaching the page when it closes the menu', async () => {
    const user = userEvent.setup();
    const onPageKeyDown = vi.fn();
    document.addEventListener('keydown', onPageKeyDown);
    const { trigger } = setup();
    await user.click(trigger);
    onPageKeyDown.mockClear();

    await user.keyboard('{Escape}');
    expect(onPageKeyDown).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    expect(onPageKeyDown).toHaveBeenCalledTimes(1);
    document.removeEventListener('keydown', onPageKeyDown);
  });

  it('closes on Tab and lets focus move on', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);
    await user.tab();

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('closes when the pointer goes down outside', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);
    await user.click(document.body);

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('toggles closed when the trigger is clicked again', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);
    await user.click(trigger);

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('reports opening and closing', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Menu trigger={<button type="button">Actions</button>} onOpenChange={onOpenChange}>
        <MenuItem>One</MenuItem>
      </Menu>,
    );
    await user.click(screen.getByRole('button'));
    await user.keyboard('{Escape}');

    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it('leaves the items out of the Tab order', async () => {
    const user = userEvent.setup();
    const { trigger } = setup();
    await user.click(trigger);

    for (const item of screen.getAllByRole('menuitem')) {
      expect(item).toHaveAttribute('tabindex', '-1');
    }
  });

  it('marks a danger item and a separator', async () => {
    const { trigger } = setup();
    await userEvent.click(trigger);

    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-tone', 'danger');
    expect(screen.getByRole('separator')).toBeInTheDocument();
  });

  it('keeps the trigger own handlers', async () => {
    const onClick = vi.fn();
    render(
      <Menu
        trigger={
          <button type="button" onClick={onClick}>
            Actions
          </button>
        }
      >
        <MenuItem>One</MenuItem>
      </Menu>,
    );
    await userEvent.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('renders only the trigger when disabled', async () => {
    render(
      <Menu disabled trigger={<button type="button">Actions</button>}>
        <MenuItem>One</MenuItem>
      </Menu>,
    );
    const trigger = screen.getByRole('button');

    expect(trigger).not.toHaveAttribute('aria-haspopup');
    await userEvent.click(trigger);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('can still be closed with Esc when every item is disabled', async () => {
    const user = userEvent.setup();
    render(
      <Menu trigger={<button type="button">Actions</button>}>
        <MenuItem disabled>One</MenuItem>
      </Menu>,
    );
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('menu')).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveFocus();
  });

  it('refuses an item outside a Menu', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<MenuItem>Orphan</MenuItem>)).toThrow('inside a <Menu>');
    error.mockRestore();
  });

  it('has no axe violations, closed or open', async () => {
    const { container } = render(
      <Menu trigger={<button type="button">Actions</button>}>
        <MenuItem>Rename</MenuItem>
        <MenuSeparator />
        <MenuItem tone="danger" disabled>
          Delete
        </MenuItem>
      </Menu>,
    );
    await expectNoA11yViolations(container);

    await userEvent.click(screen.getByRole('button'));
    await expectNoA11yViolations(document.body);
  });
});
