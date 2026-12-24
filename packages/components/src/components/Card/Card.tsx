import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import styles from './Card.module.css';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /**
   * The element to render. A plain `div` says nothing to assistive tech; use `article` for
   * something that makes sense on its own, `section` with a name for a region of the page, or
   * `li` inside a list of cards.
   */
  as?: 'div' | 'article' | 'section' | 'li';
  variant?: 'outlined' | 'subtle';
}

/**
 * A box that groups related content. It draws the box only: the meaning comes from the element
 * chosen with `as` and from the content, such as a `Heading`. It is not clickable as a whole;
 * put a link or a button inside it.
 */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { as: Element = 'div', variant = 'outlined', className, ...rest },
  ref,
) {
  return (
    <Element
      {...rest}
      // One component for four elements, so the ref is typed as what they share.
      ref={ref as never}
      className={cx(styles.root, className)}
      data-variant={variant}
    />
  );
});
