# Maru Chat (demo)

A single chat screen built only with Maru UI, to see the components used together: `Heading`, `Text`, `Button`, `Textarea`, `Select`, `Switch`, `Skeleton`, `Popover`, `Dialog`, `Toast`, `Menu`, `Card`, `Accordion`, `Avatar` and `Spinner`.

There is no model behind it. Replies are scripted and streamed word by word, so it needs no key and sends nothing anywhere.

```bash
pnpm --filter @ohseungik/maru-demo dev      # http://localhost:5173
pnpm --filter @ohseungik/maru-demo build    # apps/demo/dist
```

Live: <https://ohseungik.github.io/Maru-UI/demo/>

## What it shows

- **Streaming without noise.** While a reply arrives, the message is `aria-busy` and a separate status line says "Maru is replying." and "Maru replied.". A screen reader does not read every word.
- **One button, two jobs.** Send becomes Stop while a reply streams, so keyboard focus stays on it.
- **Focus kept where the user is.** After Regenerate, Clear conversation or a suggestion, focus returns to the message field instead of falling to the page.
- **The scroll area is reachable.** The conversation takes focus, so it can be scrolled with the keyboard. It follows new text only while the reader is at the bottom.
- **Both themes, the system setting, reduced motion and forced colors**, because the components handle them.
