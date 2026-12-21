export type PageItem = number | 'ellipsis';

function range(start: number, end: number): number[] {
  return Array.from({ length: Math.max(end - start + 1, 0) }, (_, index) => start + index);
}

/**
 * The page numbers and gaps to show. The list is always the same length once there are enough
 * pages, so the control does not change width as the page changes. For example, with 10 pages
 * and one sibling and boundary: `1 … 4 5 6 … 10`.
 */
export function getPageItems(
  page: number,
  pageCount: number,
  siblingCount: number,
  boundaryCount: number,
): PageItem[] {
  const startPages = range(1, Math.min(boundaryCount, pageCount));
  const endPages = range(Math.max(pageCount - boundaryCount + 1, boundaryCount + 1), pageCount);

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, pageCount - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? (endPages[0] ?? pageCount) - 2 : pageCount - 1,
  );

  const before: PageItem[] =
    siblingsStart > boundaryCount + 2
      ? ['ellipsis']
      : boundaryCount + 1 < pageCount - boundaryCount
        ? [boundaryCount + 1]
        : [];
  const after: PageItem[] =
    siblingsEnd < pageCount - boundaryCount - 1
      ? ['ellipsis']
      : pageCount - boundaryCount > boundaryCount
        ? [pageCount - boundaryCount]
        : [];

  return [...startPages, ...before, ...range(siblingsStart, siblingsEnd), ...after, ...endPages];
}
