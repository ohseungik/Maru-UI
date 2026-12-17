import { createContext, useContext } from 'react';

export interface MenuContextValue {
  /** Closes the menu. `returnFocus` sends focus back to the trigger, as after choosing an item. */
  close: (returnFocus: boolean) => void;
}

export const MenuContext = createContext<MenuContextValue | null>(null);

export function useMenuContext(): MenuContextValue {
  const context = useContext(MenuContext);
  if (!context) throw new Error('MenuItem must be used inside a <Menu>.');
  return context;
}
