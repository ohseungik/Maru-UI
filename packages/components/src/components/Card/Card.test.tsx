import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Card, CardBody, CardFooter, CardHeader } from './index';

describe('Card', () => {
  it('is a plain div by default', () => {
    render(<Card data-testid="card">Body</Card>);

    expect(screen.getByTestId('card').tagName).toBe('DIV');
    expect(screen.getByTestId('card')).toHaveAttribute('data-variant', 'outlined');
  });

  it('renders the element asked for', () => {
    render(
      <>
        <Card as="article">One</Card>
        <Card as="section" aria-label="Summary">
          Two
        </Card>
        <ul>
          <Card as="li">Three</Card>
        </ul>
      </>,
    );

    expect(screen.getByRole('article')).toHaveTextContent('One');
    expect(screen.getByRole('region', { name: 'Summary' })).toHaveTextContent('Two');
    expect(screen.getByRole('listitem')).toHaveTextContent('Three');
  });

  it('renders its parts in order', () => {
    render(
      <Card data-testid="card">
        <CardHeader>Head</CardHeader>
        <CardBody>Body</CardBody>
        <CardFooter>Foot</CardFooter>
      </Card>,
    );

    expect(screen.getByTestId('card')).toHaveTextContent('HeadBodyFoot');
  });

  it('passes className, attributes and ref through', () => {
    let node: HTMLElement | null = null;
    render(
      <Card
        className="mine"
        id="c"
        variant="subtle"
        ref={(element) => {
          node = element;
        }}
      >
        <CardBody className="body" data-testid="body">
          x
        </CardBody>
      </Card>,
    );

    expect(node).toHaveClass('mine');
    expect(node).toHaveAttribute('id', 'c');
    expect(node).toHaveAttribute('data-variant', 'subtle');
    expect(screen.getByTestId('body')).toHaveClass('body');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Card as="article">
        <CardHeader>
          <h2>Title</h2>
        </CardHeader>
        <CardBody>Body</CardBody>
        <CardFooter>
          <button type="button">Open</button>
        </CardFooter>
      </Card>,
    );

    await expectNoA11yViolations(container);
  });
});
