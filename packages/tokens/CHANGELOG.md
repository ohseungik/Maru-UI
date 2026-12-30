# @ohseungik/maru-tokens

## 0.4.0

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes

- 3228a25: Add `success` and `info` tones to `Toast`, with new `text.success` and `text.info` tokens (contrast-checked in both themes). Every tone but `neutral` shows an icon besides its color. Closing a toast that has focus now gives focus back to where it came from.

## 0.1.2

## 0.1.1

## 0.1.0

### Minor Changes

- f2f8270: First public release.

  `@ohseungik/maru-tokens`

  - Design tokens as CSS variables (`--maru-*`) with light and dark themes, in three layers: palette, scale and semantic.
  - The same values as typed JavaScript.
  - Text and focus-ring colors are tested against WCAG 2.2 AA contrast ratios in both themes.

  `@ohseungik/maru-ui`

  - Button, Checkbox, Dialog, Field, Heading, Input, Select, Stack, Switch, Tabs, Text and Tooltip.
  - Built on native elements: `<button>`, `<input>`, `<select>` and `<dialog>`. Tooltip uses the Popover API and degrades without it.
  - Keyboard and screen reader behavior covered by tests, with axe checks on every component.
  - Honors dark mode, `forced-colors` and `prefers-reduced-motion`.
  - ESM only, with TypeScript declarations. The build starts with `"use client"` so it works in the Next.js App Router.
  - Requires `@ohseungik/maru-tokens` as a peer dependency.
