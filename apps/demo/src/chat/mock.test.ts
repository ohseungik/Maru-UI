import { describe, expect, it } from 'vitest';
import { isAbortError, pickReply, streamReply, toChunks } from './mock';

async function collect(iterable: AsyncIterable<string>): Promise<string[]> {
  const chunks: string[] = [];
  for await (const chunk of iterable) chunks.push(chunk);
  return chunks;
}

describe('pickReply', () => {
  it('gives the same reply to the same question', () => {
    expect(pickReply('hello')).toBe(pickReply('hello'));
  });

  it('moves on to another reply when asked again', () => {
    expect(pickReply('hello', 1)).not.toBe(pickReply('hello', 0));
  });
});

describe('toChunks', () => {
  it('splits into words and loses nothing', () => {
    const reply = 'One two\n\nthree  four';
    expect(toChunks(reply).join('')).toBe(reply);
    expect(toChunks(reply)).toHaveLength(4);
  });
});

describe('streamReply', () => {
  it('yields the whole reply, word by word', async () => {
    const chunks = await collect(streamReply('hello', { delay: 0, thinkDelay: 0 }));

    expect(chunks.join('')).toBe(pickReply('hello'));
    expect(chunks.length).toBeGreaterThan(5);
  });

  it('stops with an abort error when the signal fires', async () => {
    const controller = new AbortController();
    const seen: string[] = [];
    let error: unknown;

    try {
      for await (const chunk of streamReply('hello', {
        delay: 5,
        thinkDelay: 0,
        signal: controller.signal,
      })) {
        seen.push(chunk);
        if (seen.length === 2) controller.abort();
      }
    } catch (caught) {
      error = caught;
    }

    expect(isAbortError(error)).toBe(true);
    expect(seen).toHaveLength(2);
  });

  it('does not start when the signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    let error: unknown;

    try {
      await collect(streamReply('hello', { delay: 0, thinkDelay: 0, signal: controller.signal }));
    } catch (caught) {
      error = caught;
    }

    expect(isAbortError(error)).toBe(true);
  });
});
