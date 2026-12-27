export type Role = 'user' | 'assistant';
export type MessageStatus = 'streaming' | 'done' | 'stopped';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  status: MessageStatus;
}

export type ChatAction =
  /** The user's message, and the empty reply that is about to be filled in. */
  | { type: 'send'; userId: string; content: string; assistantId: string }
  /** One more piece of the reply. */
  | { type: 'chunk'; id: string; text: string }
  | { type: 'finish'; id: string }
  | { type: 'stop'; id: string }
  /** Replace the last reply with a new, empty one. */
  | { type: 'regenerate'; assistantId: string }
  | { type: 'clear' };

function update(
  messages: ChatMessage[],
  id: string,
  change: (message: ChatMessage) => ChatMessage,
): ChatMessage[] {
  return messages.map((message) => (message.id === id ? change(message) : message));
}

export function chatReducer(messages: ChatMessage[], action: ChatAction): ChatMessage[] {
  switch (action.type) {
    case 'send':
      return [
        ...messages,
        { id: action.userId, role: 'user', content: action.content, status: 'done' },
        { id: action.assistantId, role: 'assistant', content: '', status: 'streaming' },
      ];

    case 'chunk':
      return update(messages, action.id, (message) =>
        message.status === 'streaming'
          ? { ...message, content: message.content + action.text }
          : message,
      );

    case 'finish':
      return update(messages, action.id, (message) =>
        message.status === 'streaming' ? { ...message, status: 'done' } : message,
      );

    case 'stop':
      return update(messages, action.id, (message) =>
        message.status === 'streaming' ? { ...message, status: 'stopped' } : message,
      );

    case 'regenerate': {
      const last = messages.at(-1);
      if (!last || last.role !== 'assistant') return messages;
      return [
        ...messages.slice(0, -1),
        { id: action.assistantId, role: 'assistant', content: '', status: 'streaming' },
      ];
    }

    case 'clear':
      return [];
  }
}

/** The conversation as plain text, for copying. Empty replies are left out. */
export function transcript(messages: ChatMessage[]): string {
  return messages
    .filter((message) => message.content !== '')
    .map((message) => `${message.role === 'user' ? 'You' : 'Maru'}: ${message.content.trim()}`)
    .join('\n\n');
}

/** The last thing the user asked, which is what "regenerate" answers again. */
export function lastPrompt(messages: ChatMessage[]): string | undefined {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message?.role === 'user') return message.content;
  }
  return undefined;
}
