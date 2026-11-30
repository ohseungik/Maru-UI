import type { Preview } from '@storybook/react-vite';
import { useEffect, useState, type ReactNode } from 'react';
import '@ohseungik/maru-tokens/css';

type Theme = 'light' | 'dark';
/** What the toolbar offers: a fixed theme, or whatever the operating system prefers. */
type ThemeChoice = Theme | 'system';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Turns the toolbar choice into a theme, following the system setting live when asked to. */
function useResolvedTheme(choice: ThemeChoice): Theme {
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    setSystemDark(query.matches);
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  if (choice === 'system') return systemDark ? 'dark' : 'light';
  return choice;
}

/** Applies the selected theme and base page styles to the preview iframe. */
function ThemeSync({ choice, children }: { choice: ThemeChoice; children: ReactNode }) {
  const theme = useResolvedTheme(choice);

  useEffect(() => {
    document.documentElement.dataset['theme'] = theme;
    document.body.style.background = 'var(--maru-color-bg-default)';
    document.body.style.color = 'var(--maru-color-text-default)';
    document.body.style.fontFamily = 'var(--maru-font-family-sans)';
  }, [theme]);

  return <>{children}</>;
}

function toChoice(value: unknown): ThemeChoice {
  return value === 'light' || value === 'dark' ? value : 'system';
}

const preview: Preview = {
  // Follow the system by default, like the library does when no theme is set.
  initialGlobals: { theme: 'system' },
  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        dynamicTitle: true,
        items: [
          { value: 'system', title: 'System', icon: 'browser' },
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
        ],
      },
    },
  },
  decorators: [
    (Story, context) => (
      <ThemeSync choice={toChoice(context.globals['theme'])}>
        <Story />
      </ThemeSync>
    ),
  ],
  parameters: {
    layout: 'padded',
    options: {
      storySort: {
        order: ['Introduction', 'Getting Started', 'Accessibility', 'Foundations', 'Components'],
      },
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
