import { createContext, useContext } from 'react';

/** The shared `name` that makes native `<details>` elements close each other. */
export const AccordionNameContext = createContext<string | undefined>(undefined);

export function useAccordionName(): string | undefined {
  return useContext(AccordionNameContext);
}
