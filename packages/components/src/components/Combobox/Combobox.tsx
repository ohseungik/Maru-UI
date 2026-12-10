import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { cx } from '../../utils/cx';
import { computePosition } from '../../utils/position';
import { useFieldContext } from '../Field/FieldContext';
import styles from './Combobox.module.css';

// useLayoutEffect warns during server rendering in React 18; positioning only matters in the browser.
const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

export type ComboboxSize = 'sm' | 'md' | 'lg';

export interface ComboboxOption {
  /** What is stored and submitted. */
  value: string;
  /** What the person reads, types against and hears. */
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'value' | 'defaultValue' | 'onChange' | 'role' | 'list'
> {
  /** The choices. Only these can be chosen; typing narrows the list, it does not add values. */
  options: ComboboxOption[];
  /** The chosen option's `value`, or `null` for none. Makes the field controlled. */
  value?: string | null;
  /** The initially chosen value when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the chosen `value`, or `null` when the person empties the field. */
  onValueChange?: (value: string | null) => void;
  /** Decides which options match what was typed. Defaults to a case-insensitive "contains". */
  filter?: (query: string, option: ComboboxOption) => boolean;
  size?: ComboboxSize;
  /**
   * Marks the value as invalid (`aria-invalid`). Inside a `Field` this follows the field's
   * `error` automatically.
   */
  invalid?: boolean;
  /** Submits the chosen `value` under this name in a form. */
  name?: string;
  /** Spoken and shown when nothing matches. */
  emptyLabel?: string;
  /** Spoken when the list changes. Translate it for your users. */
  resultsLabel?: (count: number) => string;
}

const defaultFilter = (query: string, option: ComboboxOption) =>
  option.label.toLowerCase().includes(query.trim().toLowerCase());

const defaultResultsLabel = (count: number) =>
  count === 1 ? '1 result available' : `${count} results available`;

/**
 * A text field with a list of options to choose from, following the ARIA 1.2 combobox pattern
 * with a list popup: focus stays in the input, and the highlighted option is named by
 * `aria-activedescendant`.
 *
 * - Typing narrows the list; ArrowDown and ArrowUp move through it, Enter chooses, Esc closes.
 * - Only an option can be chosen. Leaving the field puts the chosen label back.
 * - Inside a `Field` it takes the label, description, error, required and disabled state.
 *   On its own it needs an `aria-label` or an external `<label>`.
 *
 * The list is drawn in the browser's top layer with the Popover API, so no ancestor clips it.
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(
  {
    options,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    filter = defaultFilter,
    size = 'md',
    invalid,
    name,
    emptyLabel = 'No results',
    resultsLabel = defaultResultsLabel,
    id,
    disabled,
    required,
    className,
    placeholder,
    onBlur,
    onClick,
    onKeyDown,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const field = useFieldContext();
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number) => `${baseId}-option-${index}`;

  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [innerValue, setInnerValue] = useState<string | null>(defaultValue);
  const controlled = valueProp !== undefined;
  const value = controlled ? valueProp : innerValue;
  const selected = options.find((option) => option.value === value);
  const selectedLabel = selected?.label ?? '';

  // What the input shows, and what narrows the list. They differ on purpose: opening the list
  // on a chosen option shows every option, not only the ones that match its label.
  const [inputValue, setInputValue] = useState(selectedLabel);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // A chosen value that changes (a controlled parent accepting a choice, or a reset from outside)
  // updates the text. Adjusting state while rendering avoids a frame showing the old text.
  const [seenLabel, setSeenLabel] = useState(selectedLabel);
  if (seenLabel !== selectedLabel) {
    setSeenLabel(selectedLabel);
    setInputValue(selectedLabel);
  }

  const visible = query === '' ? options : options.filter((option) => filter(query, option));
  const expanded = open && visible.length > 0;
  const isDisabled = disabled ?? field?.disabled ?? false;
  const isInvalid = invalid ?? field?.invalid ?? false;
  const active = activeIndex >= 0 && activeIndex < visible.length ? activeIndex : -1;

  const firstEnabled = (list: ComboboxOption[]) => list.findIndex((option) => !option.disabled);

  const step = (from: number, direction: 1 | -1) => {
    const count = visible.length;
    for (let i = 1; i <= count; i += 1) {
      const next = (((from + direction * i) % count) + count) % count;
      if (!visible[next]?.disabled) return next;
    }
    return -1;
  };

  const openList = () => {
    if (open) return;
    const selectedIndex = options.findIndex((option) => option.value === value);
    setQuery('');
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabled(options));
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
    setInputValue(selectedLabel);
  };

  const choose = (option: ComboboxOption) => {
    if (option.disabled) return;
    if (!controlled) setInnerValue(option.value);
    // A controlled parent may refuse the change, so the text only follows once the value does.
    setInputValue(controlled ? selectedLabel : option.label);
    onValueChange?.(option.value);
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    const matches = text === '' ? options : options.filter((option) => filter(text, option));
    setInputValue(text);
    setQuery(text);
    setOpen(true);
    setActiveIndex(text === '' ? -1 : firstEnabled(matches));
    if (text === '' && value !== null) {
      if (!controlled) setInnerValue(null);
      onValueChange?.(null);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) openList();
        else if (visible.length > 0) setActiveIndex(step(active, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) openList();
        else if (visible.length > 0) setActiveIndex(step(active < 0 ? 0 : active, -1));
        break;
      case 'Enter':
        // While the list is open Enter chooses; it must not also submit the form.
        if (open) {
          event.preventDefault();
          const option = active >= 0 ? visible[active] : undefined;
          if (option) choose(option);
        }
        break;
      case 'Escape':
        if (open) {
          // Closes the list first, so an Esc inside a dialog does not also close the dialog.
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        break;
      default:
    }
  };

  // Placed against the input, as wide as the input, flipped above when there is no room below.
  useIsomorphicLayoutEffect(() => {
    const popup = popupRef.current;
    const input = inputRef.current;
    if (!popup || !input || !open) return;

    const place = () => {
      const anchor = input.getBoundingClientRect();
      popup.style.width = `${anchor.width}px`;
      const { x, y, side } = computePosition(
        anchor,
        { width: anchor.width, height: popup.offsetHeight },
        {
          width: document.documentElement.clientWidth,
          height: document.documentElement.clientHeight,
        },
        'bottom',
        4,
      );
      popup.style.left = `${x}px`;
      popup.style.top = `${y}px`;
      popup.dataset.placement = side;
    };

    let shown = false;
    if (typeof popup.showPopover === 'function') {
      popup.showPopover();
      shown = true;
    }
    place();

    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      if (shown) popup.hidePopover();
    };
  }, [open, visible.length]);

  // Keep the highlighted option in view. The list scrolls itself; no layout API is needed in tests.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[active];
    if (!list || !(item instanceof HTMLElement)) return;
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
    }
  }, [active, expanded]);

  const describedBy = [ariaDescribedBy, field?.describedBy].filter(Boolean).join(' ') || undefined;
  const announcement = open ? (visible.length > 0 ? resultsLabel(visible.length) : emptyLabel) : '';

  return (
    <div
      className={cx(styles.root, className)}
      data-size={size}
      data-disabled={isDisabled ? '' : undefined}
    >
      <input
        {...rest}
        ref={(node) => {
          inputRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        // Inside a Field the label points at the field's id, so that id always wins.
        id={field?.controlId ?? id}
        type="text"
        role="combobox"
        className={styles.input}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={inputValue}
        disabled={isDisabled}
        aria-required={(required ?? field?.required) ? true : undefined}
        aria-invalid={isInvalid ? true : undefined}
        aria-describedby={describedBy}
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? listboxId : undefined}
        aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
        data-invalid={isInvalid ? '' : undefined}
        data-size={size}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) openList();
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (open) close();
          else setInputValue(selectedLabel);
        }}
      />
      <span className={styles.chevron} aria-hidden="true" />
      {name ? <input type="hidden" name={name} value={value ?? ''} /> : null}
      <div
        ref={popupRef}
        popover="manual"
        className={styles.popup}
        data-open={open ? '' : undefined}
      >
        {!open ? null : visible.length > 0 ? (
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            className={styles.list}
            aria-label={rest['aria-label']}
            aria-labelledby={
              rest['aria-labelledby'] ?? (field ? `${field.controlId}-label` : undefined)
            }
          >
            {visible.map((option, index) => (
              // Options are never focused: the keyboard works them through the input (arrow keys and
              // Enter, named by aria-activedescendant), so the click handler needs no key listener.
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li
                key={option.value}
                id={optionId(index)}
                role="option"
                className={styles.option}
                aria-selected={option.value === value}
                aria-disabled={option.disabled ? true : undefined}
                data-active={index === active ? '' : undefined}
                // Keep focus in the input: a mousedown on the list would otherwise blur it.
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => {
                  if (!option.disabled && index !== activeIndex) setActiveIndex(index);
                }}
                onClick={() => {
                  choose(option);
                  inputRef.current?.focus();
                }}
              >
                <span className={styles.check} aria-hidden="true" />
                {option.label}
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty} aria-hidden="true">
            {emptyLabel}
          </div>
        )}
      </div>
      {/* Stays mounted so a change in the list is announced; sighted users get the list itself. */}
      <div role="status" className={styles.visuallyHidden}>
        {announcement}
      </div>
    </div>
  );
});
