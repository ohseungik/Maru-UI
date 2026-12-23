import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import styles from './Spinner.module.css';

export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** What is being waited for. Read by screen readers, not shown. Translate it for your users. */
  label?: string;
  /**
   * Hides the spinner from assistive tech. For when the text next to it already says what is
   * happening, so it is not announced twice.
   */
  decorative?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * A small sign that something is loading, in the color of the text around it. When the amount
 * of work is known, use `Progress` instead.
 */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { label = 'Loading', decorative = false, size = 'md', className, ...rest },
  ref,
) {
  return (
    <span
      {...rest}
      ref={ref}
      className={cx(styles.root, className)}
      data-size={size}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative || undefined}
    >
      <span className={styles.ring} aria-hidden="true" />
      {decorative ? null : <span className={styles.label}>{label}</span>}
    </span>
  );
});
