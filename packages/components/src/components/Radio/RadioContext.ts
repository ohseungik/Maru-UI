import { createContext, useContext } from 'react';
import type { ChangeEvent } from 'react';

export interface RadioGroupContextValue {
  name: string;
  value: string | undefined;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  size: 'sm' | 'md' | 'lg';
  disabled: boolean;
  required: boolean;
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

/** Returns the surrounding RadioGroup's wiring, or `null` for a standalone Radio. */
export function useRadioGroupContext(): RadioGroupContextValue | null {
  return useContext(RadioGroupContext);
}
