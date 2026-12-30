# @ohseungik/maru-ui

## 0.4.0

### Minor Changes

- ba80601: Add `Card` (with `CardHeader`, `CardBody` and `CardFooter`) and `Avatar`. `Card` renders as a `div`, `article`, `section` or `li`. `Avatar` shows initials when there is no picture or it fails to load, including a failure that happens before hydration.
- f51fc98: Add `Progress` and `Spinner`. `Progress` is a restyled native `<progress>` that is indeterminate without a `value`. `Spinner` is a `status` with a translatable hidden label, or `decorative` next to text that already says what is happening; it fades instead of turning when reduced motion is asked for.

### Patch Changes

- d0a3532: Fix `Menu` with every item disabled: focus moves to the menu, so Esc and Tab still close it.
- @ohseungik/maru-tokens@0.4.0

## 0.3.0

### Minor Changes

- c98853e: Add `Accordion` and `AccordionItem`: sections that open and close, built on the native `<details>` element. `type="single"` keeps one section open through the browser's own `name` grouping, and an `AccordionItem` also works alone as a disclosure.
- e8ec690: Add `Breadcrumb`, `BreadcrumbItem` and `Pagination`. Breadcrumb is a `<nav>` with an ordered list that marks the current page with `aria-current`. Pagination is a `<nav>` of buttons whose row keeps one length wherever the current page is; its previous and next buttons stay focusable at the ends.
- 3d1bc18: Add `Combobox`: a searchable single choice that follows the ARIA 1.2 combobox pattern, with typing to narrow the list, arrow keys, Enter and Esc, a polite results announcement, `Field` integration, form submission through `name`, and a list drawn in the top layer. `Field` labels now carry an id so a list can be named after them.
- 787d8a9: Add `Menu`, `MenuItem` and `MenuSeparator`: a list of actions that opens from a button, following the ARIA menu button pattern (arrow keys, Home and End, typing a letter, Enter or Space to choose, Esc to close and return focus), drawn in the top layer and flipping at the edge of the viewport.

### Patch Changes

- @ohseungik/maru-tokens@0.3.0

## 0.2.0

### Minor Changes

- 82b1f9c: Add `Badge` (a short status label) and `Alert` (an inline message). Both have `neutral`, `info`, `success` and `danger` tones that reuse the existing text tokens. `Alert` is plain content unless `live` is set, then it announces itself (`role="alert"` for errors, `role="status"` otherwise), and it can be dismissed with `onDismiss`.
- 3c72dd5: Add `Radio` and `RadioGroup`: native radio buttons in a `<fieldset>` with a `<legend>`, with a shared `name`, controlled or uncontrolled `value`, `orientation`, `size`, `required`, `disabled`, and a description and error that are read with the group.
- 4fc6467: Add `Textarea`: a native multi-line field that follows `Field` (label, description, error, required, disabled), with `size`, `invalid`, and an opt-in `autoGrow` / `maxRows`.
- 3228a25: Add `success` and `info` tones to `Toast`, with new `text.success` and `text.info` tokens (contrast-checked in both themes). Every tone but `neutral` shows an icon besides its color. Closing a toast that has focus now gives focus back to where it came from.

### Patch Changes

- Updated dependencies [3228a25]
  - @ohseungik/maru-tokens@0.2.0

## 0.1.2

### Patch Changes

- d5611ad: Add `ToastProvider` and the `useToast` hook: short messages in a corner of the screen. They are announced through live regions that are already in the page (`role="status"`, and `role="alert"` for `danger`), close by themselves, pause while the pointer or focus is on them, close with Esc, and a toast with an action stays until it is dismissed.
  - @ohseungik/maru-tokens@0.1.2

## 0.1.1

### Patch Changes

- 6999917: Add `Popover`: a non-modal panel of interactive content anchored to a button. Focus moves into it when it opens, Esc or a click outside closes it, and it is drawn in the top layer and flips when there is no room. Placement logic is now shared with `Tooltip`.
- 2f0cde4: Add `Skeleton`: a decorative loading placeholder in `text`, `rect` and `circle` shapes, with multi-line text. It is hidden from assistive technology, stops its sweep for users who prefer reduced motion, and is drawn as an outline in forced-colors mode.
- 24511ee: Add `Table` (with `TableHead`, `TableBody`, `TableRow`, `TableHeader` and `TableCell`): a data table on native table elements, with a caption, sortable column headings (`aria-sort`), numeric alignment, a compact size and striped rows. It scrolls sideways when it is too wide, and the scroll area is a focusable named region only while it overflows.
  - @ohseungik/maru-tokens@0.1.1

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

### Patch Changes

- Updated dependencies [f2f8270]
  - @ohseungik/maru-tokens@0.1.0
