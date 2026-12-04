import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Field } from '../Field';
import { Textarea } from './Textarea';

describe('Textarea', () => {
  it('renders a native textarea and forwards its ref', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} aria-label="Message" />);

    const box = screen.getByRole('textbox', { name: 'Message' });
    expect(box.tagName).toBe('TEXTAREA');
    expect(ref.current).toBe(box);
  });

  it('defaults to 3 rows, md size and a valid state', () => {
    render(<Textarea aria-label="Message" />);

    const box = screen.getByRole('textbox');
    expect(box).toHaveAttribute('rows', '3');
    expect(box).toHaveAttribute('data-size', 'md');
    expect(box).not.toHaveAttribute('aria-invalid');
    expect(box).not.toHaveAttribute('data-autogrow');
  });

  it('accepts multi-line text and reports changes', async () => {
    const onChange = vi.fn();
    render(<Textarea aria-label="Message" onChange={onChange} />);

    const box = screen.getByRole('textbox');
    await userEvent.type(box, 'a{Enter}b');

    expect(box).toHaveValue('a\nb');
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('merges className and style, and exposes the auto-grow limit', () => {
    render(
      <Textarea
        aria-label="Message"
        className="extra"
        style={{ color: 'red' }}
        autoGrow
        maxRows={5}
      />,
    );

    const box = screen.getByRole('textbox');
    expect(box.className).toContain('extra');
    expect(box).toHaveAttribute('data-autogrow');
    expect(box.style.color).toBe('red');
    expect(box.style.getPropertyValue('--textarea-max-rows')).toBe('5');
  });

  it('marks itself invalid for assistive technology', () => {
    render(<Textarea aria-label="Message" invalid />);

    const box = screen.getByRole('textbox');
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toBeInvalid();
  });

  it('takes its label, description, error and required state from a Field', () => {
    render(
      <Field label="Bio" description="A few words." error="Too short" required>
        <Textarea />
      </Field>,
    );

    const box = screen.getByRole('textbox', { name: /Bio/ });
    expect(box).toBeRequired();
    expect(box).toBeInvalid();
    expect(box).toHaveAccessibleDescription(/A few words\./);
    expect(box).toHaveAccessibleDescription(/Too short/);
  });

  it('does not accept input when disabled', async () => {
    render(<Textarea aria-label="Message" disabled />);

    const box = screen.getByRole('textbox');
    expect(box).toBeDisabled();

    await userEvent.type(box, 'hello');
    expect(box).toHaveValue('');
  });

  it('is reachable with the keyboard and leaves the tab order when disabled', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Textarea aria-label="Message" />
        <Textarea aria-label="Locked" disabled />
        <button type="button">Next</button>
      </>,
    );

    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });

  it('keeps Tab for moving focus and Enter for new lines', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Message" />);

    await user.tab();
    await user.keyboard('one{Enter}two');

    expect(screen.getByRole('textbox')).toHaveValue('one\ntwo');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Textarea aria-label="Message" />);
    await expectNoA11yViolations(container);
  });
});
