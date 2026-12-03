import { useCallback, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'maru-demo-theme';

function currentTheme(): Theme {
  const applied = document.documentElement.dataset['theme'];
  if (applied === 'light' || applied === 'dark') return applied;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** The page theme. It starts from what index.html applied, or the system setting. */
export function useTheme(): readonly [Theme, (next: Theme) => void] {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const update = useCallback((next: Theme) => {
    setTheme(next);
    document.documentElement.dataset['theme'] = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked. The choice then lasts until the page is closed.
    }
  }, []);

  return [theme, update] as const;
}
