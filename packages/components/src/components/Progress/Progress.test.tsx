import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Progress } from './index';

const bar = () => screen.getByRole('progressbar');

describe('Progress', () => {
  it('is a native progress element named by its label', () => {
    render(<Progress label="Uploading" value={40} />);

    const element = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(element.tagName).toBe('PROGRESS');
    expect(element).toHaveAttribute('value', '40');
    expect(element).toHaveAttribute('max', '100');
  });

  it('is indeterminate without a value', () => {
    render(<Progress label="Working" showValue />);

    expect(bar()).not.toHaveAttribute('value');
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it('keeps the value between 0 and max', () => {
    const { rerender } = render(<Progress label="Uploading" value={250} max={200} />);
    expect(bar()).toHaveAttribute('value', '200');

    rerender(<Progress label="Uploading" value={-5} max={200} />);
    expect(bar()).toHaveAttribute('value', '0');
  });

  it('falls back when max or value is not usable', () => {
    const { rerender } = render(<Progress label="Uploading" value={50} max={0} />);
    expect(bar()).toHaveAttribute('max', '100');

    rerender(<Progress label="Uploading" value={Number.NaN} />);
    expect(bar()).not.toHaveAttribute('value');
  });

  it('shows the percentage without announcing it twice', () => {
    render(<Progress label="Uploading" value={1} max={3} showValue />);

    expect(screen.getByText('33%')).toHaveAttribute('aria-hidden', 'true');
  });

  it('does not show 100% before the work is done', () => {
    render(<Progress label="Uploading" value={999} max={1000} showValue />);

    expect(screen.getByText('99%')).toBeInTheDocument();
  });

  it('passes native attributes to the bar and className to the wrapper', () => {
    const { container } = render(<Progress label="Uploading" id="up" className="mine" />);

    expect(bar()).toHaveAttribute('id', 'up');
    expect(container.firstChild).toHaveClass('mine');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Progress label="Uploading" value={40} showValue />
        <Progress label="Working" />
      </>,
    );

    await expectNoA11yViolations(container);
  });
});
