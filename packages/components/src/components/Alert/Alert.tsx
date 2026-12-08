import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './Alert.module.css';

export type AlertTone = 'neutral' | 'info' | 'success' | 'danger';

const ICONS: Record<AlertTone, string | null> = {
  neutral: null,
  info: 'i',
  success: '✓',
  danger: '!',
};

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone;
  /** A few words naming what this is about. */
  title?: ReactNode;
  /** The message itself. */
  children?: ReactNode;
  /**
   * Makes the alert a live region: `danger` is announced right away (`role="alert"`), the other
   * tones politely (`role="status"`). Leave it off for a message that is simply on the page.
   * It only announces what appears **after** the page has loaded, so for messages that come and
   * go, keep the alert mounted and fill it.
   */
  live?: boolean;
  /** Adds a close button that calls this. Without it the alert cannot be dismissed. */
  onDismiss?: () => void;
  /** Accessible name of the close button. Translate it for your users. */
  dismissLabel?: string;
}

/**
 * A message shown inline in the page, next to what it is about, such as a form-level error or a
 * notice at the top of a section. Unlike a toast it stays until it is removed. Every tone but
 * `neutral` has an icon, so color is never the only cue.
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = 'neutral',
    title,
    children,
    live = false,
    onDismiss,
    dismissLabel = 'Dismiss',
    className,
    ...rest
  },
  ref,
) {
  const role = live ? (tone === 'danger' ? 'alert' : 'status') : undefined;
  const icon = ICONS[tone];

  return (
    <div {...rest} ref={ref} role={role} className={cx(styles.root, className)} data-tone={tone}>
      {icon ? (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <div className={styles.content}>
        {title ? <div className={styles.title}>{title}</div> : null}
        {children ? <div className={styles.body}>{children}</div> : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          className={styles.close}
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <span aria-hidden="true">✕</span>
        </button>
      ) : null}
    </div>
  );
});
