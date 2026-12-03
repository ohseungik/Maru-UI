// There is no model behind this demo. Replies are scripted, so the page costs nothing to host,
// needs no key, and sends nothing anywhere. Streaming is simulated word by word.

const REPLIES = [
  'Maru UI starts from the native elements. A button is a <button>, a field is an <input>, a dialog is a <dialog>. The browser already handles keyboard use, focus and form behavior for those, so the library adds style and wiring instead of rebuilding them.\n\nOnly where no native element exists, such as tabs, tooltips and popovers, does it implement the pattern itself.',
  'Colors, spacing and type come from design tokens, which are CSS variables in three layers: palette, scale and semantic. A theme only changes the semantic layer, so no component needs to know whether it is light or dark.\n\nTo pin a theme, set data-theme on any element. Without it the page follows the system setting.',
  'Every component has tests that press real keys with user-event and run axe-core for violations. Color contrast is checked on the tokens themselves, in both themes. Screenshots catch clipped focus rings and broken high contrast layouts.\n\nAutomated checks find only part of the problems, so the docs say plainly what has not been tested with a screen reader yet.',
  'This page is built only from Maru UI: Heading, Text, Button, Input, Select, Switch, Skeleton, Popover, Dialog and Toast. While a reply streams, the list is marked busy and a separate status line announces the start and the end, so a screen reader does not read every word as it arrives.\n\nPress Stop to cut a reply short, or Regenerate for another answer.',
] as const;

/** The same question gets the same reply; `attempt` moves on to the next one when regenerating. */
export function pickReply(prompt: string, attempt = 0): string {
  let hash = 0;
  for (const character of prompt) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return REPLIES[(hash + attempt) % REPLIES.length] ?? REPLIES[0];
}

/** Splits a reply into words, keeping the spaces and line breaks that follow each one. */
export function toChunks(reply: string): string[] {
  return reply.match(/\S+\s*/g) ?? [reply];
}

function abortError(): DOMException {
  return new DOMException('The reply was stopped.', 'AbortError');
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export interface StreamOptions {
  /** Milliseconds between words. */
  delay: number;
  /** Milliseconds before the first word, while the reply is "thinking". */
  thinkDelay?: number;
  signal?: AbortSignal;
  attempt?: number;
}

/** Yields the reply word by word. Rejects with an AbortError as soon as `signal` aborts. */
export async function* streamReply(
  prompt: string,
  { delay, thinkDelay = delay * 8, signal, attempt = 0 }: StreamOptions,
): AsyncGenerator<string> {
  await sleep(thinkDelay, signal);
  for (const chunk of toChunks(pickReply(prompt, attempt))) {
    yield chunk;
    await sleep(delay, signal);
  }
}
