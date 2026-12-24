import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Avatar } from './index';
import { getInitials } from './getInitials';

// The picture itself has an empty alt, so it is found in the DOM and not by role.
const picture = (container: HTMLElement) => container.querySelector('img');

describe('getInitials', () => {
  it.each([
    ['Grace Hopper', 'GH'],
    ['ada augusta lovelace', 'AL'],
    ['  Linus  ', 'L'],
    ['오승익', '오'],
    ['𠮷野 家', '𠮷家'],
    ['', ''],
  ])('%s → %s', (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});

describe('Avatar', () => {
  it('is an image named after the person', () => {
    const { container } = render(<Avatar name="Grace Hopper" src="grace.png" />);

    expect(screen.getByRole('img', { name: 'Grace Hopper' })).toBeInTheDocument();
    expect(picture(container)).toHaveAttribute('src', 'grace.png');
    expect(picture(container)).toHaveAttribute('alt', '');
  });

  it('shows initials without a picture', () => {
    const { container } = render(<Avatar name="Grace Hopper" />);

    expect(screen.getByRole('img', { name: 'Grace Hopper' })).toHaveTextContent('GH');
    expect(picture(container)).toBeNull();
  });

  it('falls back to initials when the picture does not load', () => {
    const { container } = render(<Avatar name="Grace Hopper" src="missing.png" />);

    fireEvent.error(picture(container) as HTMLImageElement);

    expect(picture(container)).toBeNull();
    expect(screen.getByRole('img', { name: 'Grace Hopper' })).toHaveTextContent('GH');
  });

  it('tries a new src after a failure', () => {
    const { container, rerender } = render(<Avatar name="Grace Hopper" src="missing.png" />);
    fireEvent.error(picture(container) as HTMLImageElement);

    rerender(<Avatar name="Grace Hopper" src="grace.png" />);

    expect(picture(container)).toHaveAttribute('src', 'grace.png');
  });

  it('is hidden from assistive tech when decorative', () => {
    render(<Avatar name="Grace Hopper" decorative data-testid="avatar" />);

    expect(screen.getByTestId('avatar')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('passes size and className through', () => {
    render(<Avatar name="Grace Hopper" size="lg" className="mine" />);

    expect(screen.getByRole('img')).toHaveAttribute('data-size', 'lg');
    expect(screen.getByRole('img')).toHaveClass('mine');
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <>
        <Avatar name="Grace Hopper" />
        <Avatar name="Ada Lovelace" src="ada.png" />
        <Avatar name="Alan Turing" decorative />
      </>,
    );

    await expectNoA11yViolations(container);
  });
});
