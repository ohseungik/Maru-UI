import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import styles from './Breadcrumb.module.css';

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  /** Names the landmark. Translate it for your users. */
  label?: string;
  /** The `BreadcrumbItem`s, from the top of the site down to the current page. */
  children: ReactNode;
}

/**
 * Shows where the current page sits in the site, as a trail of links. It is a `<nav>` landmark
 * holding an ordered list, so a screen reader announces the label and "list, 3 items".
 */
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { label = 'Breadcrumb', children, className, ...rest },
  ref,
) {
  return (
    <nav {...rest} ref={ref} aria-label={label} className={cx(styles.root, className)}>
      <ol className={styles.list}>{children}</ol>
    </nav>
  );
});
