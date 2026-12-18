import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { AccordionNameContext } from './AccordionContext';
import styles from './Accordion.module.css';

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `multiple` (default) lets every item be open at once. `single` keeps one open: opening an
   * item closes the others. The browser does this itself, through the shared `name` of the
   * native `<details>` elements, so the keyboard and screen readers behave as they do natively.
   */
  type?: 'single' | 'multiple';
  /** The `AccordionItem`s. */
  children: ReactNode;
}

/**
 * A stack of `AccordionItem`s that look and behave as one group. Each item is a native
 * `<details>`, so Enter and Space toggle it, Tab moves between the headings, and the content of
 * a closed item is hidden from everyone, including assistive tech.
 */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  { type = 'multiple', children, className, ...rest },
  ref,
) {
  const name = useId();

  return (
    <div {...rest} ref={ref} className={cx(styles.root, className)}>
      <AccordionNameContext.Provider value={type === 'single' ? name : undefined}>
        {children}
      </AccordionNameContext.Provider>
    </div>
  );
});
