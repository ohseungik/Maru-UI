import { forwardRef, useState, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { getPageItems } from './getPageItems';
import styles from './Pagination.module.css';

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  /** How many pages there are. Nothing is shown for fewer than one. */
  pageCount: number;
  /** The current page, starting at 1, for a controlled pagination. */
  page?: number;
  /** The page to start on, for an uncontrolled pagination. */
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** How many pages to show on each side of the current one. */
  siblingCount?: number;
  /** How many pages to always show at the start and at the end. */
  boundaryCount?: number;
  /** Names the landmark. Translate it for your users. */
  label?: string;
  /** Accessible name of the previous button. Translate it for your users. */
  previousLabel?: string;
  /** Accessible name of the next button. Translate it for your users. */
  nextLabel?: string;
  /** Accessible name of a page button, such as "Page 3". Translate it for your users. */
  getPageLabel?: (page: number) => string;
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(Math.trunc(value), 1), max);
}

/**
 * Moves between pages of a list. It is a `<nav>` landmark with a list of buttons; the current
 * page is marked `aria-current="page"`. Previous and next stay focusable at the ends, so focus
 * is not lost when the last page is reached; they just do nothing. It does not change the
 * address: use `onPageChange` to load the page, or to navigate.
 */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    pageCount,
    page: pageProp,
    defaultPage = 1,
    onPageChange,
    siblingCount = 1,
    boundaryCount = 1,
    label = 'Pagination',
    previousLabel = 'Previous page',
    nextLabel = 'Next page',
    getPageLabel = (n) => `Page ${n}`,
    className,
    ...rest
  },
  ref,
) {
  const [inner, setInner] = useState(defaultPage);
  const isControlled = pageProp !== undefined;

  if (pageCount < 1) return null;

  const page = clamp(isControlled ? pageProp : inner, pageCount);
  const items = getPageItems(
    page,
    pageCount,
    Math.max(siblingCount, 0),
    Math.max(boundaryCount, 0),
  );

  const go = (next: number) => {
    if (next < 1 || next > pageCount || next === page) return;
    if (!isControlled) setInner(next);
    onPageChange?.(next);
  };

  return (
    <nav {...rest} ref={ref} aria-label={label} className={cx(styles.root, className)}>
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={styles.button}
            aria-label={previousLabel}
            aria-disabled={page === 1 || undefined}
            onClick={() => go(page - 1)}
          >
            <span aria-hidden="true">‹</span>
          </button>
        </li>
        {items.map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`gap-${index}`} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                className={styles.button}
                aria-label={getPageLabel(item)}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => go(item)}
              >
                <span aria-hidden="true">{item}</span>
              </button>
            </li>
          ),
        )}
        <li>
          <button
            type="button"
            className={styles.button}
            aria-label={nextLabel}
            aria-disabled={page === pageCount || undefined}
            onClick={() => go(page + 1)}
          >
            <span aria-hidden="true">›</span>
          </button>
        </li>
      </ul>
    </nav>
  );
});
