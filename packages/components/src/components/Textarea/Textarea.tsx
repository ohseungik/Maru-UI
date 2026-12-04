import { forwardRef, type CSSProperties, type TextareaHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { useFieldContext } from '../Field/FieldContext';
import styles from './Textarea.module.css';

export type TextareaSize = 'sm' | 'md' | 'lg';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: TextareaSize;
  /**
   * Marks the value as invalid (`aria-invalid`). Inside a `Field` this follows the
   * field's `error` automatically, so you rarely need to set it yourself.
   */
  invalid?: boolean;
  /**
   * Grows with its content, up to `maxRows`, instead of scrolling at `rows`. Uses the CSS
   * `field-sizing` property; browsers without it keep the fixed height and scroll.
   */
  autoGrow?: boolean;
  /** The most rows an auto-growing textarea reaches before it scrolls. Defaults to 8. */
  maxRows?: number;
}

/**
 * A native multi-line text field. Inside a `Field` it picks up the label, description,
 * error, required and disabled state from the field; on its own it needs an `aria-label`
 * or an external `<label>`.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    size = 'md',
    rows = 3,
    invalid,
    autoGrow = false,
    maxRows,
    id,
    disabled,
    required,
    className,
    style,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const field = useFieldContext();

  const isInvalid = invalid ?? field?.invalid ?? false;
  const describedBy = [ariaDescribedBy, field?.describedBy].filter(Boolean).join(' ') || undefined;
  const mergedStyle =
    autoGrow && maxRows !== undefined
      ? ({ ...style, '--textarea-max-rows': maxRows } as CSSProperties)
      : style;

  return (
    <textarea
      {...rest}
      ref={ref}
      // Inside a Field the label points at the field's id, so that id always wins.
      id={field?.controlId ?? id}
      rows={rows}
      className={cx(styles.root, className)}
      style={mergedStyle}
      data-size={size}
      data-autogrow={autoGrow ? '' : undefined}
      data-invalid={isInvalid ? '' : undefined}
      aria-invalid={isInvalid ? true : undefined}
      aria-describedby={describedBy}
      disabled={disabled ?? field?.disabled}
      required={required ?? field?.required}
    />
  );
});
