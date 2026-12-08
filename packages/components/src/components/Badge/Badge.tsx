import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import styles from './Badge.module.css';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'danger';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** What the badge says about its subject. Defaults to `neutral`. */
  tone?: BadgeTone;
  size?: BadgeSize;
}

/**
 * A short status label ("Beta", "Paid", "Failed"). It is plain inline text: it is not announced
 * when it changes and cannot be operated. The words carry the meaning and the tone only adds to
 * it, so write "Failed", not just a red dot.
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', size = 'md', className, children, ...rest },
  ref,
) {
  return (
    <span
      {...rest}
      ref={ref}
      className={cx(styles.root, className)}
      data-tone={tone}
      data-size={size}
    >
      {children}
    </span>
  );
});
