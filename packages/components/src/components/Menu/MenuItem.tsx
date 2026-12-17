import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useMenuContext } from './MenuContext';
import styles from './Menu.module.css';

export interface MenuItemProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'role' | 'onSelect'
> {
  /** Called when the item is chosen, by click, Enter or Space. The menu closes afterwards. */
  onSelect?: () => void;
  /** A disabled item is announced but cannot be chosen, and the arrow keys skip it. */
  disabled?: boolean;
  /** `danger` is for destructive actions such as "Delete". */
  tone?: 'default' | 'danger';
  children?: ReactNode;
}

/** One action in a `Menu`. It is a button with `role="menuitem"` that the menu moves focus between. */
export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
  { onSelect, disabled = false, tone = 'default', className, onClick, children, ...rest },
  ref,
) {
  const { close } = useMenuContext();

  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      role="menuitem"
      // Roving focus: the menu moves focus with the arrow keys, so no item is in the Tab order.
      tabIndex={-1}
      // aria-disabled, not disabled: the item stays in the accessibility tree and keeps its place.
      aria-disabled={disabled ? true : undefined}
      className={cx(styles.item, className)}
      data-tone={tone}
      onClick={(event) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
        if (event.defaultPrevented) return;
        onSelect?.();
        close(true);
      }}
    >
      {children}
    </button>
  );
});

/** A thin line between groups of items. It carries no meaning for the arrow keys. */
export function MenuSeparator({ className }: { className?: string }) {
  return <div role="separator" className={cx(styles.separator, className)} />;
}
