import { useCallback, useEffect, useReducer, useRef } from 'react';
import { isAbortError, streamReply } from './mock';
import { chatReducer, lastPrompt } from './state';

/** Milliseconds between words. */
export const SPEEDS = { slow: 120, normal: 55, fast: 15 } as const;
export type Speed = keyof typeof SPEEDS;

export function useChat(speed: Speed) {
  const [messages, dispatch] = useReducer(chatReducer, []);
  const controller = useRef<AbortController | null>(null);
  const counter = useRef(0);
  const attempts = useRef(0);

  const isStreaming = messages.at(-1)?.status === 'streaming';

  const nextId = () => {
    counter.current += 1;
    return `message-${counter.current}`;
  };

  const run = useCallback(
    async (prompt: string, assistantId: string, attempt: number) => {
      const current = new AbortController();
      controller.current = current;
      try {
        for await (const text of streamReply(prompt, {
          delay: SPEEDS[speed],
          signal: current.signal,
          attempt,
        })) {
          dispatch({ type: 'chunk', id: assistantId, text });
        }
        dispatch({ type: 'finish', id: assistantId });
      } catch (error) {
        if (!isAbortError(error)) throw error;
        dispatch({ type: 'stop', id: assistantId });
      } finally {
        if (controller.current === current) controller.current = null;
      }
    },
    [speed],
  );

  // Leaving the page must not leave a reply streaming into nothing.
  useEffect(() => {
    const current = controller;
    return () => current.current?.abort();
  }, []);

  const send = (text: string): boolean => {
    const content = text.trim();
    if (!content || isStreaming) return false;
    attempts.current = 0;
    const assistantId = nextId();
    dispatch({ type: 'send', userId: nextId(), content, assistantId });
    void run(content, assistantId, 0);
    return true;
  };

  const stop = () => controller.current?.abort();

  const regenerate = () => {
    const prompt = lastPrompt(messages);
    if (!prompt || isStreaming || messages.at(-1)?.role !== 'assistant') return;
    attempts.current += 1;
    const assistantId = nextId();
    dispatch({ type: 'regenerate', assistantId });
    void run(prompt, assistantId, attempts.current);
  };

  const clear = () => {
    controller.current?.abort();
    dispatch({ type: 'clear' });
  };

  return { messages, isStreaming, send, stop, regenerate, clear };
}
