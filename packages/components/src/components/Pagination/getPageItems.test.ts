import { describe, expect, it } from 'vitest';
import { getPageItems, type PageItem } from './getPageItems';

const show = (items: PageItem[]) =>
  items.map((item) => (item === 'ellipsis' ? '…' : item)).join(' ');

describe('getPageItems', () => {
  it('shows every page when there are few', () => {
    expect(show(getPageItems(1, 1, 1, 1))).toBe('1');
    expect(show(getPageItems(2, 5, 1, 1))).toBe('1 2 3 4 5');
    expect(show(getPageItems(4, 7, 1, 1))).toBe('1 2 3 4 5 6 7');
  });

  it('collapses the far side at the start', () => {
    expect(show(getPageItems(1, 10, 1, 1))).toBe('1 2 3 4 5 … 10');
    expect(show(getPageItems(3, 10, 1, 1))).toBe('1 2 3 4 5 … 10');
  });

  it('collapses both sides in the middle', () => {
    expect(show(getPageItems(5, 10, 1, 1))).toBe('1 … 4 5 6 … 10');
  });

  it('collapses the near side at the end', () => {
    expect(show(getPageItems(10, 10, 1, 1))).toBe('1 … 6 7 8 9 10');
    expect(show(getPageItems(8, 10, 1, 1))).toBe('1 … 6 7 8 9 10');
  });

  it('does not hide a single page behind a gap', () => {
    expect(show(getPageItems(1, 7, 1, 1))).toBe('1 2 3 4 5 6 7');
    expect(show(getPageItems(4, 8, 1, 1))).toBe('1 2 3 4 5 … 8');
  });

  it('keeps the same length wherever the page is', () => {
    const lengths = new Set(
      Array.from({ length: 20 }, (_, index) => getPageItems(index + 1, 20, 1, 1).length),
    );
    expect(lengths).toEqual(new Set([7]));
  });

  it('honours the sibling and boundary counts', () => {
    expect(show(getPageItems(50, 100, 2, 1))).toBe('1 … 48 49 50 51 52 … 100');
    expect(show(getPageItems(50, 100, 1, 2))).toBe('1 2 … 49 50 51 … 99 100');
    expect(show(getPageItems(5, 10, 0, 0))).toBe('… 5 …');
  });

  it('lists each page once, in order', () => {
    for (let page = 1; page <= 30; page += 1) {
      const numbers = getPageItems(page, 30, 1, 1).filter((item) => item !== 'ellipsis');
      expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
      expect(new Set(numbers).size).toBe(numbers.length);
      expect(numbers).toContain(page);
    }
  });
});
