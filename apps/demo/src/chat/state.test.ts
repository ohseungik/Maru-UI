import { describe, expect, it } from 'vitest';
import { chatReducer, lastPrompt, transcript, type ChatMessage } from './state';

const sent = chatReducer([], { type: 'send', userId: 'u1', content: 'Hi', assistantId: 'a1' });

describe('chatReducer', () => {
  it('adds the question and an empty reply that is streaming', () => {
    expect(sent).toEqual([
      { id: 'u1', role: 'user', content: 'Hi', status: 'done' },
      { id: 'a1', role: 'assistant', content: '', status: 'streaming' },
    ]);
  });

  it('appends chunks to the streaming reply only', () => {
    const state = chatReducer(chatReducer(sent, { type: 'chunk', id: 'a1', text: 'Hel' }), {
      type: 'chunk',
      id: 'a1',
      text: 'lo',
    });

    expect(state[1]?.content).toBe('Hello');
    expect(state[0]?.content).toBe('Hi');
  });

  it('ignores chunks that arrive after the reply was stopped', () => {
    const stopped = chatReducer(sent, { type: 'stop', id: 'a1' });
    const late = chatReducer(stopped, { type: 'chunk', id: 'a1', text: 'late' });

    expect(late[1]?.status).toBe('stopped');
    expect(late[1]?.content).toBe('');
  });

  it('finishes and stops only a streaming reply', () => {
    const done = chatReducer(sent, { type: 'finish', id: 'a1' });
    expect(done[1]?.status).toBe('done');
    expect(chatReducer(done, { type: 'stop', id: 'a1' })[1]?.status).toBe('done');
  });

  it('replaces the last reply when regenerating', () => {
    const done = chatReducer(sent, { type: 'finish', id: 'a1' });
    const state = chatReducer(done, { type: 'regenerate', assistantId: 'a2' });

    expect(state).toHaveLength(2);
    expect(state[1]).toEqual({ id: 'a2', role: 'assistant', content: '', status: 'streaming' });
  });

  it('does not regenerate when the last message is not a reply', () => {
    const onlyQuestion: ChatMessage[] = [{ id: 'u1', role: 'user', content: 'Hi', status: 'done' }];

    expect(chatReducer(onlyQuestion, { type: 'regenerate', assistantId: 'a2' })).toBe(onlyQuestion);
  });

  it('clears everything', () => {
    expect(chatReducer(sent, { type: 'clear' })).toEqual([]);
  });
});

describe('lastPrompt', () => {
  it('is the latest question', () => {
    const state = chatReducer(chatReducer(sent, { type: 'finish', id: 'a1' }), {
      type: 'send',
      userId: 'u2',
      content: 'Again',
      assistantId: 'a2',
    });

    expect(lastPrompt(state)).toBe('Again');
    expect(lastPrompt([])).toBeUndefined();
  });
});

describe('transcript', () => {
  it('names each speaker and leaves out a reply that has no text yet', () => {
    expect(transcript(sent)).toBe('You: Hi');

    const answered = chatReducer(sent, { type: 'chunk', id: 'a1', text: 'Hello. ' });
    expect(transcript(answered)).toBe('You: Hi\n\nMaru: Hello.');
  });

  it('is empty for an empty conversation', () => {
    expect(transcript([])).toBe('');
  });
});
