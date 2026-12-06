import {
  forwardRef,
  useId,
  useState,
  type ChangeEvent,
  type FieldsetHTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { RadioGroupContext } from './RadioContext';
import type { RadioSize } from './Radio';
import styles from './RadioGroup.module.css';

export interface RadioGroupProps extends Omit<
  FieldsetHTMLAttributes<HTMLFieldSetElement>,
  'children' | 'onChange' | 'defaultValue' | 'value'
> {
  /** The group's visible name, read before each option. Always required. */
  label: ReactNode;
  /** Help text shown under the label and read with it. */
  description?: ReactNode;
  /** Error message. Its presence marks the group invalid. */
  error?: ReactNode;
  /** Shared by every option, so a form submits the chosen value under this name. */
  name?: string;
  /** The chosen value, for a controlled group. */
  value?: string;
  /** The initially chosen value, for an uncontrolled group. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
  size?: RadioSize;
  required?: boolean;
  disabled?: boolean;
  /** The `Radio` options. */
  children: ReactNode;
}

function hasContent(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

/**
 * A set of `Radio` options of which one can be chosen. It is a `<fieldset>` with a
 * `<legend>`, exposed as a radio group, so the label is read once and the arrow keys
 * move between options natively.
 */
export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  {
    label,
    description,
    error,
    name,
    value: valueProp,
    defaultValue,
    onValueChange,
    orientation = 'vertical',
    size = 'md',
    required = false,
    disabled = false,
    className,
    children,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const baseId = useId();
  const descriptionId = `${baseId}-description`;
  const errorId = `${baseId}-error`;

  const [inner, setInner] = useState(defaultValue);
  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : inner;

  const hasDescription = hasContent(description);
  const hasError = hasContent(error);
  const describedBy =
    [ariaDescribedBy, hasDescription ? descriptionId : null, hasError ? errorId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) setInner(event.target.value);
    onValueChange?.(event.target.value);
  };

  return (
    <RadioGroupContext.Provider
      value={{ name: name ?? baseId, value, onChange: handleChange, size, disabled, required }}
    >
      <fieldset
        {...rest}
        ref={ref}
        // A fieldset is a plain "group" by default; this role is the one that can be required and invalid.
        role="radiogroup"
        className={cx(styles.root, className)}
        disabled={disabled}
        aria-required={required ? true : undefined}
        aria-invalid={hasError ? true : undefined}
        aria-describedby={describedBy}
        data-invalid={hasError ? '' : undefined}
      >
        <legend className={styles.legend}>
          {label}
          {required ? (
            <span aria-hidden="true" className={styles.required}>
              {' *'}
            </span>
          ) : null}
        </legend>
        {hasDescription ? (
          <p id={descriptionId} className={styles.description}>
            {description}
          </p>
        ) : null}
        <div className={styles.options} data-orientation={orientation}>
          {children}
        </div>
        {/* The live region stays mounted so a newly added error is announced. */}
        <div aria-live="polite">
          {hasError ? (
            <p id={errorId} className={styles.error}>
              {error}
            </p>
          ) : null}
        </div>
      </fieldset>
    </RadioGroupContext.Provider>
  );
});
