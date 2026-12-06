import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type ComponentProps } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Radio } from './Radio';
import { RadioGroup } from './RadioGroup';

function Plans(props: Partial<ComponentProps<typeof RadioGroup>>) {
  return (
    <RadioGroup label="Plan" {...props}>
      <Radio value="free">Free</Radio>
      <Radio value="pro">Pro</Radio>
      <Radio value="team">Team</Radio>
    </RadioGroup>
  );
}

describe('Radio', () => {
  it('renders a native radio, forwards its ref and passes attributes through', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Radio ref={ref} value="a" name="x" className="extra">
        A
      </Radio>,
    );

    const radio = screen.getByRole('radio', { name: 'A' });
    expect(radio.tagName).toBe('INPUT');
    expect(radio).toHaveAttribute('type', 'radio');
    expect(radio).toHaveAttribute('value', 'a');
    expect(ref.current).toBe(radio);
    expect(radio.closest('label')?.className).toContain('extra');
  });

  it('works on its own, without a group', async () => {
    const onChange = vi.fn();
    render(
      <Radio value="a" onChange={onChange}>
        A
      </Radio>,
    );

    await userEvent.click(screen.getByRole('radio', { name: 'A' }));
    expect(screen.getByRole('radio')).toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('exposes size as a data attribute, from the prop or the group', () => {
    render(
      <>
        <Radio value="a" size="lg">
          A
        </Radio>
        <RadioGroup label="G" size="sm">
          <Radio value="b">B</Radio>
        </RadioGroup>
      </>,
    );

    expect(screen.getByRole('radio', { name: 'A' }).closest('label')).toHaveAttribute(
      'data-size',
      'lg',
    );
    expect(screen.getByRole('radio', { name: 'B' }).closest('label')).toHaveAttribute(
      'data-size',
      'sm',
    );
  });
});

describe('RadioGroup', () => {
  it('is a named radio group holding one radio per option', () => {
    render(<Plans />);

    const group = screen.getByRole('radiogroup', { name: 'Plan' });
    expect(group.tagName).toBe('FIELDSET');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(
      screen.getAllByRole('radio').every((radio) => !(radio as HTMLInputElement).checked),
    ).toBe(true);
  });

  it('gives every option the same name, and a generated one by default', () => {
    render(<Plans />);
    const names = screen.getAllByRole('radio').map((radio) => radio.getAttribute('name'));

    expect(names[0]).toBeTruthy();
    expect(new Set(names).size).toBe(1);
  });

  it('uses the name it is given, so a form can submit it', () => {
    render(
      <form aria-label="Signup">
        <Plans name="plan" defaultValue="pro" />
      </form>,
    );

    const form = screen.getByRole('form', { name: 'Signup' }) as HTMLFormElement;
    expect(new FormData(form).get('plan')).toBe('pro');
  });

  it('starts from defaultValue and follows clicks when uncontrolled', async () => {
    const onValueChange = vi.fn();
    render(<Plans defaultValue="free" onValueChange={onValueChange} />);

    expect(screen.getByRole('radio', { name: 'Free' })).toBeChecked();

    await userEvent.click(screen.getByRole('radio', { name: 'Team' }));

    expect(screen.getByRole('radio', { name: 'Team' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Free' })).not.toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith('team');
  });

  it('shows only the value it is given when controlled', async () => {
    const onValueChange = vi.fn();
    render(<Plans value="free" onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole('radio', { name: 'Pro' }));

    expect(onValueChange).toHaveBeenCalledWith('pro');
    expect(screen.getByRole('radio', { name: 'Free' })).toBeChecked();
  });

  it('calls a Radio own onChange as well', async () => {
    const onChange = vi.fn();
    render(
      <RadioGroup label="Plan">
        <Radio value="a" onChange={onChange}>
          A
        </Radio>
      </RadioGroup>,
    );

    await userEvent.click(screen.getByRole('radio'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('joins the label, description and error to the group', () => {
    render(<Plans description="You can change it later." error="Pick a plan" required />);

    const group = screen.getByRole('radiogroup', { name: /Plan/ });
    expect(group).toHaveAttribute('aria-required', 'true');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription(/You can change it later\./);
    expect(group).toHaveAccessibleDescription(/Pick a plan/);
    expect(
      screen.getAllByRole('radio').every((radio) => (radio as HTMLInputElement).required),
    ).toBe(true);
  });

  it('is valid when there is no error', () => {
    render(<Plans />);

    const group = screen.getByRole('radiogroup');
    expect(group).not.toHaveAttribute('aria-invalid');
    expect(group).not.toHaveAttribute('aria-required');
  });

  it('exposes orientation as a data attribute', () => {
    const { container } = render(<Plans orientation="horizontal" />);
    expect(container.querySelector('[data-orientation="horizontal"]')).not.toBeNull();
  });

  it('disables every option when the group is disabled, and one when only it is', async () => {
    const { rerender } = render(<Plans disabled />);
    expect(
      screen.getAllByRole('radio').every((radio) => (radio as HTMLInputElement).disabled),
    ).toBe(true);

    rerender(
      <RadioGroup label="Plan">
        <Radio value="a">A</Radio>
        <Radio value="b" disabled>
          B
        </Radio>
      </RadioGroup>,
    );
    expect(screen.getByRole('radio', { name: 'A' })).toBeEnabled();
    expect(screen.getByRole('radio', { name: 'B' })).toBeDisabled();
  });

  it('is one tab stop, and the arrow keys move and choose', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <>
        <button type="button">Before</button>
        <Plans defaultValue="free" onValueChange={onValueChange} />
        <button type="button">After</button>
      </>,
    );

    await user.tab();
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Free' })).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Pro' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Pro' })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith('pro');

    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('lets Space choose the focused option', async () => {
    const user = userEvent.setup();
    render(<Plans />);

    await user.tab();
    await user.keyboard(' ');

    expect(screen.getByRole('radio', { name: 'Free' })).toBeChecked();
  });

  it('has no axe violations', async () => {
    const { container } = render(
      <Plans description="You can change it later." error="Pick a plan" required />,
    );
    await expectNoA11yViolations(container);
  });
});
