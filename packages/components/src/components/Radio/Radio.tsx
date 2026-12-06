import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useRadioGroupContext } from './RadioContext';
import styles from './Radio.module.css';

export type RadioSize = 'sm' | 'md' | 'lg';

export interface RadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'value'
> {
  /** The value this option stands for. Required, because a group reports which one is chosen. */
  value: string;
  /** The visible label. Without it, set `aria-label` or `aria-labelledby`. */
  children?: ReactNode;
  size?: RadioSize;
}

/**
 * A native radio button with a custom circle. Put several inside a `RadioGroup`: the group
 * gives them one `name`, so the arrow keys move between them natively.
 */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { value, size, disabled, required, className, children, onChange, ...rest },
  ref,
) {
  const group = useRadioGroupContext();

  const groupProps = group
    ? {
        name: group.name,
        checked: group.value === value,
      }
    : null;
  const isDisabled = disabled ?? group?.disabled;

  return (
    <label
      className={cx(styles.root, className)}
      data-size={size ?? group?.size ?? 'md'}
      data-disabled={isDisabled ? '' : undefined}
    >
      <span className={styles.control}>
        <input
          {...rest}
          {...groupProps}
          onChange={(event) => {
            group?.onChange(event);
            onChange?.(event);
          }}
          ref={ref}
          type="radio"
          value={value}
          className={styles.input}
          disabled={isDisabled}
          required={required ?? group?.required}
        />
        <span className={styles.circle} aria-hidden="true" />
      </span>
      {children ? <span className={styles.label}>{children}</span> : null}
    </label>
  );
});
