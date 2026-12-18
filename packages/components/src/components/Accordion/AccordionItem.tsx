import {
  forwardRef,
  useRef,
  type DetailsHTMLAttributes,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import { cx } from '../../utils/cx';
import { useAccordionName } from './AccordionContext';
import styles from './Accordion.module.css';

export interface AccordionItemProps extends Omit<
  DetailsHTMLAttributes<HTMLDetailsElement>,
  'title' | 'onToggle'
> {
  /** The always-visible heading of the item. It is the button that opens and closes it. */
  title: ReactNode;
  /** Whether the item starts open. */
  defaultOpen?: boolean;
  /** Called after the item opened or closed, by the user or by another item taking its place. */
  onOpenChange?: (open: boolean) => void;
  /** Stops the item from being opened or closed. */
  disabled?: boolean;
  /** What the item reveals. */
  children?: ReactNode;
}

/**
 * One section of an `Accordion`. It also works on its own as a disclosure: a single
 * "Show more" that reveals content.
 */
export const AccordionItem = forwardRef<HTMLDetailsElement, AccordionItemProps>(
  function AccordionItem(
    { title, defaultOpen = false, onOpenChange, disabled = false, children, className, ...rest },
    ref,
  ) {
    const name = useAccordionName();

    // The browser also fires `toggle` for an item that starts open. That is not a change.
    const lastOpen = useRef(defaultOpen);
    const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
      const next = event.currentTarget.open;
      if (next === lastOpen.current) return;
      lastOpen.current = next;
      onOpenChange?.(next);
    };

    return (
      <details
        {...rest}
        ref={ref}
        name={name}
        open={defaultOpen || undefined}
        onToggle={handleToggle}
        className={cx(styles.item, className)}
        data-disabled={disabled || undefined}
      >
        <summary
          className={styles.summary}
          aria-disabled={disabled || undefined}
          onClick={(event) => {
            // A native summary cannot be disabled, so refuse the toggle ourselves.
            if (disabled) event.preventDefault();
          }}
        >
          <span className={styles.title}>{title}</span>
          <span className={styles.chevron} aria-hidden="true" />
        </summary>
        <div className={styles.panel}>{children}</div>
      </details>
    );
  },
);
