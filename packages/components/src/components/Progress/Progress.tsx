import { forwardRef, type ProgressHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import styles from './Progress.module.css';

export interface ProgressProps extends Omit<
  ProgressHTMLAttributes<HTMLProgressElement>,
  'value' | 'max' | 'children'
> {
  /** Names the bar, for example "Uploading photos". */
  label: string;
  /** How much is done, from 0 to `max`. Leave it out when that is not known. */
  value?: number;
  /** What `value` counts up to. */
  max?: number;
  /** Also shows the percentage as text. Nothing is shown while the value is unknown. */
  showValue?: boolean;
  size?: 'sm' | 'md';
}

/**
 * How far a task has got, on the native `<progress>` element. Without `value` it is
 * indeterminate: something is happening, but not how much is left.
 */
export const Progress = forwardRef<HTMLProgressElement, ProgressProps>(function Progress(
  { label, value, max = 100, showValue = false, size = 'md', className, ...rest },
  ref,
) {
  const top = Number.isFinite(max) && max > 0 ? max : 100;
  const current =
    value === undefined || !Number.isFinite(value) ? undefined : Math.min(Math.max(value, 0), top);

  return (
    <div className={cx(styles.root, className)} data-size={size}>
      <progress
        aria-label={label}
        {...rest}
        ref={ref}
        className={styles.bar}
        value={current}
        max={top}
      />
      {showValue && current !== undefined ? (
        // The bar already tells assistive tech its value.
        <span className={styles.value} aria-hidden="true">
          {Math.floor((current / top) * 100)}%
        </span>
      ) : null}
    </div>
  );
});
