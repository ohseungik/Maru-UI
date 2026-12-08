import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Alert } from './Alert';

describe('Alert', () => {
  it('shows its title and message, and forwards its ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Alert ref={ref} title="Heads up">
        Your trial ends soon.
      </Alert>,
    );

    expect(screen.getByText('Heads up')).toBeInTheDocument();
    expect(screen.getByText('Your trial ends soon.')).toBeInTheDocument();
    expect(ref.current).toContainElement(screen.getByText('Heads up'));
  });

  it('works with only a message, or only a title', () => {
    const { rerender } = render(<Alert>Just a message</Alert>);
    expect(screen.getByText('Just a message')).toBeInTheDocument();

    rerender(<Alert title="Just a title" />);
    expect(screen.getByText('Just a title')).toBeInTheDocument();
  });

  it('is plain content by default, with no live role', () => {
    const { container } = render(
      <Alert tone="danger" title="Could not save">
        Try again.
      </Alert>,
    );

    expect(container.firstElementChild).not.toHaveAttribute('role');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('announces an error right away and everything else politely when live', () => {
    const { rerender } = render(
      <Alert live tone="danger">
        Could not save
      </Alert>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save');

    for (const tone of ['neutral', 'info', 'success'] as const) {
      rerender(
        <Alert live tone={tone}>
          Saved
        </Alert>,
      );
      expect(screen.getByRole('status')).toHaveTextContent('Saved');
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    }
  });

  it('shows an icon for every tone but neutral, hidden from assistive technology', () => {
    const { container, rerender } = render(<Alert tone="neutral">Note</Alert>);
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();

    const icons = { info: 'i', success: '✓', danger: '!' } as const;
    for (const [tone, glyph] of Object.entries(icons)) {
      rerender(<Alert tone={tone as keyof typeof icons}>Note</Alert>);
      expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent(glyph);
    }
  });

  it('exposes its tone and merges className', () => {
    const { container } = render(
      <Alert tone="success" className="extra">
        Saved
      </Alert>,
    );

    expect(container.firstElementChild).toHaveAttribute('data-tone', 'success');
    expect(container.firstElementChild?.className).toContain('extra');
  });

  it('has no close button unless it can be dismissed', () => {
    render(<Alert>Note</Alert>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('closes with its button, by click or keyboard', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(
      <>
        <button type="button">Before</button>
        <Alert onDismiss={onDismiss}>Note</Alert>
      </>,
    );

    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Dismiss' })).toHaveFocus();

    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('names the close button with dismissLabel', () => {
    render(
      <Alert onDismiss={() => undefined} dismissLabel="닫기">
        Note
      </Alert>,
    );
    expect(screen.getByRole('button', { name: '닫기' })).toBeInTheDocument();
  });

  it('has no axe violations in any tone, live or not', async () => {
    const { container } = render(
      <>
        <Alert title="Neutral">Note</Alert>
        <Alert tone="info" title="Info" live>
          Note
        </Alert>
        <Alert tone="success" title="Success" onDismiss={() => undefined}>
          Note
        </Alert>
        <Alert tone="danger" title="Error" live onDismiss={() => undefined}>
          Note
        </Alert>
      </>,
    );
    await expectNoA11yViolations(container);
  });
});
