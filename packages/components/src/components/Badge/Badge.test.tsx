import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders its text in an inline element and forwards its ref', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Badge ref={ref}>Beta</Badge>);

    const badge = screen.getByText('Beta');
    expect(badge.tagName).toBe('SPAN');
    expect(ref.current).toBe(badge);
  });

  it('defaults to a neutral, medium badge', () => {
    render(<Badge>Beta</Badge>);

    expect(screen.getByText('Beta')).toHaveAttribute('data-tone', 'neutral');
    expect(screen.getByText('Beta')).toHaveAttribute('data-size', 'md');
  });

  it.each(['neutral', 'info', 'success', 'danger'] as const)('exposes the %s tone', (tone) => {
    render(<Badge tone={tone}>Label</Badge>);
    expect(screen.getByText('Label')).toHaveAttribute('data-tone', tone);
  });

  it('exposes its size, and merges className and other attributes', () => {
    render(
      <Badge size="sm" className="extra" data-testid="badge" title="Release stage">
        Beta
      </Badge>,
    );

    const badge = screen.getByTestId('badge');
    expect(badge).toHaveAttribute('data-size', 'sm');
    expect(badge.className).toContain('extra');
    expect(badge).toHaveAttribute('title', 'Release stage');
  });

  it('is not a live region and takes no focus', () => {
    render(<Badge tone="danger">Failed</Badge>);

    const badge = screen.getByText('Failed');
    expect(badge).not.toHaveAttribute('role');
    expect(badge).not.toHaveAttribute('tabindex');
  });

  it('has no axe violations in any tone', async () => {
    const { container } = render(
      <p>
        <Badge>Neutral</Badge> <Badge tone="info">Info</Badge> <Badge tone="success">Paid</Badge>{' '}
        <Badge tone="danger">Failed</Badge>
      </p>,
    );
    await expectNoA11yViolations(container);
  });
});
