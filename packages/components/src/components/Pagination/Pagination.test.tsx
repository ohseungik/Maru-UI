import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Pagination } from './index';

const pageButton = (n: number) => screen.getByRole('button', { name: `Page ${n}` });

describe('Pagination', () => {
  it('is a navigation landmark with a list of buttons', () => {
    render(<Pagination pageCount={5} />);

    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
  });

  it('marks the current page', () => {
    render(<Pagination pageCount={5} defaultPage={3} />);

    expect(pageButton(3)).toHaveAttribute('aria-current', 'page');
    expect(pageButton(2)).not.toHaveAttribute('aria-current');
  });

  it('shows gaps for long lists, hidden from assistive tech', () => {
    render(<Pagination pageCount={10} defaultPage={5} />);

    expect(pageButton(1)).toBeInTheDocument();
    expect(pageButton(10)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Page 2' })).not.toBeInTheDocument();
    expect(screen.getAllByText('…')).toHaveLength(2);
    for (const gap of screen.getAllByText('…')) {
      expect(gap).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('changes page on a click and tells the parent', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination pageCount={5} onPageChange={onPageChange} />);

    await user.click(pageButton(4));
    expect(onPageChange).toHaveBeenCalledWith(4);
    expect(pageButton(4)).toHaveAttribute('aria-current', 'page');
  });

  it('goes to the next and previous page', async () => {
    const user = userEvent.setup();
    render(<Pagination pageCount={5} defaultPage={2} />);

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(pageButton(3)).toHaveAttribute('aria-current', 'page');

    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    await user.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(pageButton(1)).toHaveAttribute('aria-current', 'page');
  });

  it('keeps the ends focusable and does nothing there', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination pageCount={3} defaultPage={3} onPageChange={onPageChange} />);
    const next = screen.getByRole('button', { name: 'Next page' });

    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).not.toBeDisabled();
    next.focus();
    await user.keyboard('{Enter}');

    expect(onPageChange).not.toHaveBeenCalled();
    expect(next).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Previous page' })).not.toHaveAttribute(
      'aria-disabled',
    );
  });

  it('does not report the page it is already on', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination pageCount={5} defaultPage={2} onPageChange={onPageChange} />);

    await user.click(pageButton(2));
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('moves with the keyboard: Tab to a page, Enter to choose it', async () => {
    const user = userEvent.setup();
    render(<Pagination pageCount={5} />);

    await user.tab();
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(pageButton(2)).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(pageButton(2)).toHaveAttribute('aria-current', 'page');
  });

  it('follows the page it is given when controlled, and only asks to change', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination pageCount={5} page={2} onPageChange={onPageChange} />);

    await user.click(pageButton(4));
    expect(onPageChange).toHaveBeenCalledWith(4);
    expect(pageButton(2)).toHaveAttribute('aria-current', 'page');
    expect(pageButton(4)).not.toHaveAttribute('aria-current');
  });

  it('works controlled by a parent', async () => {
    const user = userEvent.setup();
    function Parent() {
      const [page, setPage] = useState(1);
      return <Pagination pageCount={4} page={page} onPageChange={setPage} />;
    }
    render(<Parent />);

    await user.click(pageButton(3));
    expect(pageButton(3)).toHaveAttribute('aria-current', 'page');
  });

  it('keeps a page outside the range inside it', () => {
    render(<Pagination pageCount={3} page={9} />);

    expect(pageButton(3)).toHaveAttribute('aria-current', 'page');
  });

  it('renders nothing without pages', () => {
    const { container } = render(<Pagination pageCount={0} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('lets the labels be translated', () => {
    render(
      <Pagination
        pageCount={3}
        label="페이지 이동"
        previousLabel="이전 페이지"
        nextLabel="다음 페이지"
        getPageLabel={(n) => `${n}페이지`}
      />,
    );

    expect(screen.getByRole('navigation', { name: '페이지 이동' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '이전 페이지' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '2페이지' })).toBeInTheDocument();
  });

  it('has no axe violations', async () => {
    const { container } = render(<Pagination pageCount={12} defaultPage={6} />);

    await expectNoA11yViolations(container);
  });
});
