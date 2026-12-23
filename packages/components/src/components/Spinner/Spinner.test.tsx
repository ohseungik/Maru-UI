import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Spinner } from './index';

describe('Spinner', () => {
  it('is a status with text for screen readers', () => {
    render(<Spinner />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('lets the label be translated', () => {
    render(<Spinner label="불러오는 중" />);

    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중');
  });

  it('is hidden from assistive tech when decorative', () => {
    render(<Spinner decorative data-testid="spinner" />);

    expect(screen.getByTestId('spinner')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('passes size, className and attributes through', () => {
    render(<Spinner size="lg" className="mine" id="s" />);

    const spinner = screen.getByRole('status');
    expect(spinner).toHaveAttribute('data-size', 'lg');
    expect(spinner).toHaveClass('mine');
    expect(spinner).toHaveAttribute('id', 's');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Spinner />
        <Spinner decorative />
      </>,
    );

    await expectNoA11yViolations(container);
  });
});
