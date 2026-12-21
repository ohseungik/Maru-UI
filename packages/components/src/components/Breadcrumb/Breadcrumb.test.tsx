import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Breadcrumb, BreadcrumbItem } from './index';

function setup() {
  return render(
    <Breadcrumb>
      <BreadcrumbItem href="/">Home</BreadcrumbItem>
      <BreadcrumbItem href="/docs">Docs</BreadcrumbItem>
      <BreadcrumbItem current>Breadcrumb</BreadcrumbItem>
    </Breadcrumb>,
  );
}

describe('Breadcrumb', () => {
  it('is a navigation landmark holding an ordered list', () => {
    setup();

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('list').tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('links the steps above the current page', () => {
    setup();

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
  });

  it('marks the current page, and does not link it', () => {
    setup();

    const current = screen.getByText('Breadcrumb');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current.closest('a')).toBeNull();
    expect(screen.getAllByRole('link')).toHaveLength(2);
  });

  it('keeps the separators out of the text and out of the accessibility tree', () => {
    const { container } = setup();

    expect(container).toHaveTextContent('HomeDocsBreadcrumb');
    for (const separator of container.querySelectorAll('li > span:last-child')) {
      expect(separator).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('lets the label be translated', () => {
    render(
      <Breadcrumb label="현재 위치">
        <BreadcrumbItem current>홈</BreadcrumbItem>
      </Breadcrumb>,
    );

    expect(screen.getByRole('navigation', { name: '현재 위치' })).toBeInTheDocument();
  });

  it('passes link props through, so a router can be used', () => {
    render(
      <Breadcrumb>
        <BreadcrumbItem href="/docs" data-testid="link" className="mine">
          Docs
        </BreadcrumbItem>
      </Breadcrumb>,
    );

    expect(screen.getByTestId('link')).toHaveClass('mine');
  });

  it('shows an item without href as plain text', () => {
    render(
      <Breadcrumb>
        <BreadcrumbItem>Section</BreadcrumbItem>
      </Breadcrumb>,
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('Section')).not.toHaveAttribute('aria-current');
  });

  it('has no axe violations', async () => {
    const { container } = setup();

    await expectNoA11yViolations(container);
  });
});
