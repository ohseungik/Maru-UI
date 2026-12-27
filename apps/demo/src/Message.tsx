import { Avatar, Button, Skeleton, Spinner, Text } from '@ohseungik/maru-ui';
import styles from './App.module.css';
import type { ChatMessage } from './chat/state';

interface MessageProps {
  message: ChatMessage;
  /** Only the last reply can be asked again. */
  canRegenerate: boolean;
  onCopy: (text: string) => void;
  onRegenerate: () => void;
}

export function Message({ message, canRegenerate, onCopy, onRegenerate }: MessageProps) {
  const isUser = message.role === 'user';
  const isStreaming = message.status === 'streaming';

  return (
    // While a reply is arriving the item is marked busy. What is announced is the status line in
    // App, not every word.
    <li className={styles.message} data-role={message.role} aria-busy={isStreaming || undefined}>
      <div className={styles.who}>
        {/* The name is written beside it, so the avatar and spinner add nothing to hear. */}
        <Avatar name={isUser ? 'You' : 'Maru'} size="sm" decorative />
        <Text as="strong" size="sm" weight="semibold">
          {isUser ? 'You' : 'Maru'}
        </Text>
        {isStreaming ? <Spinner size="sm" decorative /> : null}
      </div>
      <div className={styles.bubble}>
        {isStreaming && message.content === '' ? (
          <Skeleton lines={2} />
        ) : (
          <Text className={styles.content}>{message.content}</Text>
        )}
        {message.status === 'stopped' ? (
          <Text size="sm" tone="muted">
            Stopped
          </Text>
        ) : null}
      </div>
      {!isUser && !isStreaming ? (
        <div className={styles.actions}>
          <Button size="sm" variant="ghost" onClick={() => onCopy(message.content)}>
            Copy
          </Button>
          {canRegenerate ? (
            <Button size="sm" variant="ghost" onClick={onRegenerate}>
              Regenerate
            </Button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
