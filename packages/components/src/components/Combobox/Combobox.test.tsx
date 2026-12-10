import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState, type ComponentProps, type FormEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Field } from '../Field';
import { Combobox, type ComboboxOption } from './Combobox';

const cities: ComboboxOption[] = [
  { value: 'seoul', label: 'Seoul' },
  { value: 'busan', label: 'Busan' },
  { value: 'daegu', label: 'Daegu', disabled: true },
  { value: 'daejeon', label: 'Daejeon' },
];

function setup(props: Partial<ComponentProps<typeof Combobox>> = {}) {
  render(<Combobox aria-label="City" options={cities} {...props} />);
  return screen.getByRole('combobox', { name: 'City' }) as HTMLInputElement;
}

const activeOption = (input: HTMLElement) =>
  document.getElementById(input.getAttribute('aria-activedescendant') ?? '');

describe('Combobox', () => {
  it('renders a collapsed combobox and forwards its ref', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Combobox ref={ref} aria-label="City" options={cities} />);

    const input = screen.getByRole('combobox', { name: 'City' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('shows the label of the chosen value', () => {
    expect(setup({ defaultValue: 'busan' })).toHaveValue('Busan');
  });

  it('opens on click and lists every option', async () => {
    const input = setup();
    await userEvent.click(input);

    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox', { name: 'City' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
  });

  it('opens with ArrowDown and moves through the options, skipping disabled ones', async () => {
    const user = userEvent.setup();
    const input = setup();
    await user.tab();

    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(activeOption(input)).toHaveTextContent('Seoul');

    await user.keyboard('{ArrowDown}');
    expect(activeOption(input)).toHaveTextContent('Busan');

    await user.keyboard('{ArrowDown}');
    expect(activeOption(input)).toHaveTextContent('Daejeon');

    await user.keyboard('{ArrowDown}');
    expect(activeOption(input)).toHaveTextContent('Seoul');

    await user.keyboard('{ArrowUp}');
    expect(activeOption(input)).toHaveTextContent('Daejeon');
  });

  it('keeps focus in the input while an option is highlighted', async () => {
    const user = userEvent.setup();
    const input = setup();
    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowDown}');

    expect(input).toHaveFocus();
  });

  it('chooses the highlighted option with Enter and closes', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const input = setup({ onValueChange });
    await user.tab();
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expect(input).toHaveValue('Busan');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(onValueChange).toHaveBeenCalledWith('busan');
  });

  it('does not submit a form when Enter chooses an option', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Combobox aria-label="City" options={cities} />
        <button type="submit">Send</button>
      </form>,
    );
    await user.tab();
    await user.keyboard('{ArrowDown}{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('narrows the list as you type, and highlights the first match', async () => {
    const user = userEvent.setup();
    const input = setup();
    await user.click(input);
    await user.keyboard('dae');

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Daegu',
      'Daejeon',
    ]);
    // The first match is disabled, so the first one that can be chosen is highlighted.
    expect(activeOption(input)).toHaveTextContent('Daejeon');
  });

  it('matches case-insensitively and accepts a custom filter', async () => {
    const user = userEvent.setup();
    const input = setup({
      filter: (query, option) => option.label.toLowerCase().startsWith(query),
    });
    await user.click(input);
    await user.keyboard('e');

    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    await user.clear(input);
    await user.keyboard('s');
    expect(screen.getAllByRole('option')).toHaveLength(1);
  });

  it('announces how many results there are, and when there are none', async () => {
    const user = userEvent.setup();
    const input = setup();
    await user.click(input);
    expect(screen.getByRole('status')).toHaveTextContent('4 results available');

    await user.keyboard('seo');
    expect(screen.getByRole('status')).toHaveTextContent('1 result available');

    await user.keyboard('zzz');
    expect(screen.getByRole('status')).toHaveTextContent('No results');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('uses the labels it is given for results and the empty state', async () => {
    const user = userEvent.setup();
    const input = setup({
      resultsLabel: (count) => `${count}개 결과`,
      emptyLabel: '결과 없음',
    });
    await user.click(input);
    expect(screen.getByRole('status')).toHaveTextContent('4개 결과');

    await user.keyboard('zzz');
    expect(screen.getByRole('status')).toHaveTextContent('결과 없음');
  });

  it('closes with Esc and puts the chosen label back', async () => {
    const user = userEvent.setup();
    const input = setup({ defaultValue: 'seoul' });
    await user.click(input);
    await user.keyboard('bus');
    expect((input as HTMLInputElement).value).toContain('bus');

    await user.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).toHaveValue('Seoul');
  });

  it('keeps Esc from reaching the page when it closes the list', async () => {
    const user = userEvent.setup();
    const onPageKeyDown = vi.fn();
    document.addEventListener('keydown', onPageKeyDown);
    const input = setup();
    await user.click(input);
    onPageKeyDown.mockClear();

    // The first Esc closes the list (so a surrounding dialog stays open); the second is free.
    await user.keyboard('{Escape}');
    expect(onPageKeyDown).not.toHaveBeenCalled();

    await user.keyboard('{Escape}');
    expect(onPageKeyDown).toHaveBeenCalledTimes(1);
    document.removeEventListener('keydown', onPageKeyDown);
  });

  it('chooses with the mouse and keeps focus in the input', async () => {
    const user = userEvent.setup();
    const input = setup();
    await user.click(input);
    await user.click(screen.getByRole('option', { name: 'Daejeon' }));

    expect(input).toHaveValue('Daejeon');
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('does not choose a disabled option', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const input = setup({ onValueChange });
    await user.click(input);

    const daegu = screen.getByRole('option', { name: 'Daegu' });
    expect(daegu).toHaveAttribute('aria-disabled', 'true');
    await user.click(daegu);

    expect(onValueChange).not.toHaveBeenCalled();
    expect(input).toHaveAttribute('aria-expanded', 'true');
  });

  it('marks the chosen option as selected and starts on it when reopened', async () => {
    const user = userEvent.setup();
    const input = setup({ defaultValue: 'busan' });
    await user.click(input);

    expect(screen.getByRole('option', { name: 'Busan' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'Seoul' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(activeOption(input)).toHaveTextContent('Busan');
  });

  it('puts the chosen label back when focus leaves', async () => {
    const user = userEvent.setup();
    const input = setup({ defaultValue: 'seoul' });
    await user.click(input);
    await user.keyboard('xyz');
    await user.tab();

    expect(input).toHaveValue('Seoul');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('clears the value when the text is emptied', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const input = setup({ defaultValue: 'seoul', onValueChange });
    await user.clear(input);

    expect(onValueChange).toHaveBeenCalledWith(null);
    await user.tab();
    expect(input).toHaveValue('');
  });

  it('follows a controlled value, including changes from outside', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string | null>('seoul');
      return (
        <>
          <Combobox aria-label="City" options={cities} value={value} onValueChange={setValue} />
          <button type="button" onClick={() => setValue('busan')}>
            Reset
          </button>
        </>
      );
    }
    render(<Controlled />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveValue('Seoul');

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(input).toHaveValue('Busan');
  });

  it('shows only the value it is given when controlled', async () => {
    const user = userEvent.setup();
    const input = setup({ value: 'seoul' });
    await user.click(input);
    await user.click(screen.getByRole('option', { name: 'Busan' }));

    expect(input).toHaveValue('Seoul');
  });

  it('submits the chosen value under its name', async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="Trip">
        <Combobox aria-label="City" options={cities} name="city" />
      </form>,
    );
    const form = screen.getByRole('form', { name: 'Trip' }) as HTMLFormElement;
    expect(new FormData(form).get('city')).toBe('');

    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', { name: 'Busan' }));

    expect(new FormData(form).get('city')).toBe('busan');
  });

  it('takes its label, description, error and required state from a Field', () => {
    render(
      <Field label="City" description="Where you live." error="Pick a city" required>
        <Combobox options={cities} />
      </Field>,
    );

    const input = screen.getByRole('combobox', { name: /City/ });
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription(/Where you live\./);
    expect(input).toHaveAccessibleDescription(/Pick a city/);
  });

  it('names its list after the Field label', async () => {
    render(
      <Field label="City">
        <Combobox options={cities} />
      </Field>,
    );
    await userEvent.click(screen.getByRole('combobox'));

    expect(screen.getByRole('listbox', { name: 'City' })).toBeInTheDocument();
  });

  it('marks itself invalid', () => {
    expect(setup({ invalid: true })).toBeInvalid();
  });

  it('does not open when disabled', async () => {
    const user = userEvent.setup();
    const input = setup({ disabled: true });
    expect(input).toBeDisabled();

    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('exposes size and merges className', () => {
    const { container } = render(
      <Combobox aria-label="City" options={cities} size="lg" className="extra" />,
    );
    expect(container.firstElementChild).toHaveAttribute('data-size', 'lg');
    expect(container.firstElementChild?.className).toContain('extra');
  });

  it('has no axe violations, closed or open', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Field label="City" description="Where you live.">
        <Combobox options={cities} defaultValue="busan" />
      </Field>,
    );
    await expectNoA11yViolations(container);

    await user.click(screen.getByRole('combobox'));
    await expectNoA11yViolations(container);
  });
});
