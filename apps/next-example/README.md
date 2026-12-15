# Maru UI in Next.js (App Router)

A small Next.js app whose page is a **Server Component**. It imports `Field`, `Combobox`, `RadioGroup`, `Textarea`, `Table` and more straight from `@ohseungik/maru-ui`, with no wrapper files. The package ships a `"use client"` banner (see [ADR-004](../../docs/adr/004-ssr-strategy.md)), so each component is rendered to HTML on the server and hydrated in the browser.

```bash
pnpm --filter @ohseungik/maru-next-example dev      # http://localhost:3000
pnpm --filter @ohseungik/maru-next-example build
pnpm --filter @ohseungik/maru-next-example start
```

## Smoke test

```bash
pnpm exec turbo run build --filter=@ohseungik/maru-next-example
pnpm --filter @ohseungik/maru-next-example exec playwright install chromium   # once
pnpm --filter @ohseungik/maru-next-example test:smoke
```

It starts `next start` and, in a real Chromium, checks that:

1. the server HTML has the combobox, radio group, table caption and textarea, and every `label[for]` and `aria-*` reference points at an element, with no script running;
2. after hydration the page has exactly the same ids (React `useId` agrees on both sides) and logs no console error or warning;
3. the toast, combobox, radio group, dialog and tooltip work;
4. the tokens follow the system color scheme (light and dark backgrounds differ).

Set `SMOKE_ORIGIN=http://127.0.0.1:3000` to check a server that is already running. The `Next.js` workflow runs this on every pull request.

## Setting it up in your own app

```tsx
// app/layout.tsx
import '@ohseungik/maru-tokens/css';
import '@ohseungik/maru-ui/styles.css';
```

Then import components anywhere, in Server or Client Components. Wrap the app in `ToastProvider` only if you use `useToast`.
