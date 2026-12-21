import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './Breadcrumb.module.css';

export interface BreadcrumbItemProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'children'
> {
  /**
   * Marks the page the person is on, usually the last item. It is not a link, and is announced
   * as "current page".
   */
  current?: boolean;
  children: ReactNode;
}

/**
 * One step of a `Breadcrumb`. With `href` it is a link; with `current` it is plain text for the
 * page itself. Any other props go to the link, so a router can be used through them.
 */
export const BreadcrumbItem = forwardRef<HTMLAnchorElement, BreadcrumbItemProps>(
  function BreadcrumbItem({ current = false, href, children, className, ...rest }, ref) {
    return (
      <li className={styles.item}>
        {current || href === undefined ? (
          <span
            className={cx(styles.text, className)}
            aria-current={current ? 'page' : undefined}
            data-current={current || undefined}
          >
            {children}
          </span>
        ) : (
          <a {...rest} ref={ref} href={href} className={cx(styles.link, className)}>
            {children}
          </a>
        )}
        <span className={styles.separator} aria-hidden="true" />
      </li>
    );
  },
);
