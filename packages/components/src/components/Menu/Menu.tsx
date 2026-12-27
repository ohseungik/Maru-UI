import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { computePosition } from '../../utils/position';
import { MenuContext } from './MenuContext';
import styles from './Menu.module.css';

// useLayoutEffect warns during server rendering in React 18; positioning only matters in the browser.
const useIsomorphicLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

const ITEMS = '[role="menuitem"]:not([aria-disabled="true"])';
/** How long a pause ends a typed search, in milliseconds. */
const TYPEAHEAD_RESET = 500;

export type MenuPlacement = 'top' | 'bottom';

/** The props Menu adds to its trigger element. */
interface TriggerProps {
  id?: string;
  onClick?: MouseEventHandler<Element>;
  onKeyDown?: KeyboardEventHandler<Element>;
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
  'aria-haspopup'?: 'menu';
}

export interface MenuProps {
  /** The one element that opens the menu. It must be a button, so it takes focus and Enter/Space. */
  trigger: ReactElement<TriggerProps>;
  /** The `MenuItem`s, and `MenuSeparator`s between groups. */
  children: ReactNode;
  /** Preferred side. It flips to the opposite side when there is no room. */
  placement?: MenuPlacement;
  /** Called with the next state when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Render only the trigger. */
  disabled?: boolean;
  className?: string;
}

/**
 * A list of actions that opens from a button, following the ARIA menu button pattern.
 * Use it for commands ("Rename", "Delete"), not for choosing a value (use `Select`) and not for
 * site navigation (use links).
 *
 * - The trigger gets `aria-haspopup="menu"` and `aria-expanded`; the menu is named by the trigger.
 * - Enter, Space or ArrowDown on the trigger opens it on the first item, ArrowUp on the last.
 * - Inside, ArrowDown and ArrowUp move (and wrap), Home and End jump, and typing a letter jumps
 *   to the next item that starts with it.
 * - Enter or Space chooses an item, which closes the menu and returns focus to the trigger.
 * - Esc closes and returns focus to the trigger. Clicking outside or moving focus away closes it.
 *
 * It is drawn in the browser's top layer with the Popover API, so no ancestor can clip it, and it
 * is only in the page while open. The trigger must render one DOM element.
 */
export function Menu({
  trigger,
  children,
  placement = 'bottom',
  onOpenChange,
  disabled = false,
  className,
}: MenuProps) {
  const menuId = useId();
  const generatedTriggerId = useId();
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpenState] = useState(false);
  // Which item gets focus when the menu opens: keyboard users choose with ArrowDown or ArrowUp.
  const openAt = useRef<'first' | 'last'>('first');
  const typeahead = useRef({ text: '', timer: 0 });

  const latest = useRef({ open, onOpenChange });
  useIsomorphicLayoutEffect(() => {
    latest.current = { open, onOpenChange };
  });

  const setOpen = (next: boolean) => {
    if (next === latest.current.open) return;
    setOpenState(next);
    latest.current.onOpenChange?.(next);
  };

  // The menu is rendered right after its trigger, so the trigger is its previous sibling.
  const getTrigger = () => menuRef.current?.previousElementSibling ?? null;

  const close = (returnFocus: boolean) => {
    const target = getTrigger();
    setOpen(false);
    if (returnFocus && target instanceof HTMLElement) target.focus();
  };

  useIsomorphicLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu || !open) return;

    const place = () => {
      const anchor = getTrigger();
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const viewport = {
        width: document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
      };
      const size = { width: menu.offsetWidth, height: menu.offsetHeight };
      const { y, side } = computePosition(rect, size, viewport, placement, 4);
      // A menu lines up with the start edge of its button, rather than being centered under it.
      const x = Math.max(8, Math.min(rect.left, viewport.width - 8 - size.width));
      menu.style.left = `${x}px`;
      menu.style.top = `${y}px`;
      menu.dataset.placement = side;
    };

    // Without the Popover API the element still shows through the `data-open` style.
    let shown = false;
    if (typeof menu.showPopover === 'function') {
      menu.showPopover();
      shown = true;
    }
    place();

    const isOutside = (target: EventTarget | null) =>
      target instanceof Node && !menu.contains(target) && !getTrigger()?.contains(target);

    // The trigger is left out: its own click handler toggles, and closing here as well would
    // reopen the menu straight away.
    const onPointerDown = (event: PointerEvent) => {
      if (isOutside(event.target)) setOpen(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (isOutside(event.target)) setOpen(false);
    };

    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('focusin', onFocusIn);

    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('focusin', onFocusIn);
      window.clearTimeout(typeahead.current.timer);
      typeahead.current.text = '';
      if (shown) menu.hidePopover();
    };
  }, [open, placement]);

  // Focus moves into the menu when it opens, onto the first or last item.
  useEffect(() => {
    if (!open) return;
    const items = menuRef.current?.querySelectorAll<HTMLElement>(ITEMS);
    // With every item disabled the menu itself takes focus, so Esc and Tab still close it.
    if (!items || items.length === 0) {
      menuRef.current?.focus();
      return;
    }
    (openAt.current === 'last' ? items[items.length - 1] : items[0])?.focus();
  }, [open]);

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const menu = menuRef.current;
    if (!menu) return;
    const items = [...menu.querySelectorAll<HTMLElement>(ITEMS)];
    const current = items.indexOf(document.activeElement as HTMLElement);
    const focusAt = (index: number) => items[(index + items.length) % items.length]?.focus();

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusAt(current + 1);
        return;
      case 'ArrowUp':
        event.preventDefault();
        focusAt(current < 0 ? items.length - 1 : current - 1);
        return;
      case 'Home':
        event.preventDefault();
        focusAt(0);
        return;
      case 'End':
        event.preventDefault();
        focusAt(items.length - 1);
        return;
      case 'Escape':
        // The menu is the topmost thing, so Esc closes it first and goes no further.
        event.preventDefault();
        event.stopPropagation();
        close(true);
        return;
      case 'Tab':
        // Move focus to the trigger first, then let Tab carry it on from there: the item
        // that has focus is about to be removed, and some environments would otherwise
        // restart from the top of the page. Shift+Tab goes to the element before the trigger.
        close(true);
        return;
      default:
    }

    // Typing a letter jumps to the next item that starts with what has been typed.
    const typed = event.key.length === 1 && event.key !== ' ';
    if (typed && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const state = typeahead.current;
      window.clearTimeout(state.timer);
      state.text += event.key.toLowerCase();
      state.timer = window.setTimeout(() => {
        state.text = '';
      }, TYPEAHEAD_RESET);

      // One letter, or the same letter again and again, steps through the items that start with
      // it. Several different letters narrow the search, starting from the current item.
      const repeated = [...state.text].every((letter) => letter === state.text[0]);
      const needle = repeated ? (state.text[0] ?? '') : state.text;
      const from = repeated ? current + 1 : Math.max(current, 0);
      for (let step = 0; step < items.length; step += 1) {
        const item = items[(from + step) % items.length];
        if (item?.textContent?.trim().toLowerCase().startsWith(needle)) {
          item.focus();
          break;
        }
      }
    }
  };

  const element = Children.only(trigger);
  if (!isValidElement<TriggerProps>(element)) return <>{trigger}</>;
  if (disabled) return element;

  const own = element.props;
  const triggerId = own.id ?? generatedTriggerId;
  const enhanced = cloneElement(element, {
    id: triggerId,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: (event) => {
      own.onClick?.(event);
      if (event.defaultPrevented) return;
      openAt.current = 'first';
      setOpen(!latest.current.open);
    },
    onKeyDown: (event) => {
      own.onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        openAt.current = event.key === 'ArrowUp' ? 'last' : 'first';
        if (latest.current.open) {
          // Already open (focus came back to the trigger): go to the matching end.
          const items = menuRef.current?.querySelectorAll<HTMLElement>(ITEMS);
          if (items && items.length > 0) {
            (event.key === 'ArrowUp' ? items[items.length - 1] : items[0])?.focus();
          }
        } else {
          setOpen(true);
        }
      }
    },
  });

  return (
    <MenuContext.Provider value={{ close }}>
      {enhanced}
      {open ? (
        // Only in the page while open: an empty hidden menu would be an invalid role, and the
        // items start fresh each time.
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          popover="manual"
          aria-labelledby={triggerId}
          // Focusable by script only, as the menu role asks for when it handles keys.
          tabIndex={-1}
          className={cx(styles.root, className)}
          data-open=""
          data-placement={placement}
          onKeyDown={handleMenuKeyDown}
        >
          {children}
        </div>
      ) : null}
    </MenuContext.Provider>
  );
}
