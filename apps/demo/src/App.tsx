import {
  Accordion,
  AccordionItem,
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Dialog,
  Field,
  Heading,
  Menu,
  MenuItem,
  MenuSeparator,
  Popover,
  Select,
  Stack,
  Switch,
  Text,
  Textarea,
  useToast,
} from '@ohseungik/maru-ui';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import styles from './App.module.css';
import { transcript } from './chat/state';
import { SPEEDS, useChat, type Speed } from './chat/useChat';
import { Message } from './Message';
import { useTheme } from './theme';

const SUGGESTIONS = [
  'What makes Maru UI accessible?',
  'How do themes work?',
  'Why build on native elements?',
];

/** How close to the bottom counts as "reading the latest", in pixels. */
const STICK_DISTANCE = 80;

export function App() {
  const [speed, setSpeed] = useState<Speed>('normal');
  const [theme, setTheme] = useTheme();
  const { messages, isStreaming, send, stop, regenerate, clear } = useChat(speed);
  const { toast } = useToast();

  const [draft, setDraft] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const actionHadFocus = useRef(false);
  const logRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const refocusAfterClose = useRef(false);

  // Follow new text down the page, unless the reader has scrolled up to read something.
  useEffect(() => {
    const log = logRef.current;
    if (log && stickToBottom.current) log.scrollTop = log.scrollHeight;
  }, [messages]);

  const handleScroll = () => {
    const log = logRef.current;
    if (!log) return;
    stickToBottom.current = log.scrollHeight - log.scrollTop - log.clientHeight < STICK_DISTANCE;
  };

  // A modal dialog hands focus back to the button that opened it when it closes. After clearing,
  // the message field is the better place, so move there once that has happened.
  useEffect(() => {
    if (!confirmOpen && refocusAfterClose.current) {
      refocusAfterClose.current = false;
      inputRef.current?.focus();
    }
  }, [confirmOpen]);

  // When a reply ends, Stop turns into Send, which is disabled while the field is empty. A disabled
  // button cannot keep focus, so hand it to the field. Some browsers drop focus the moment the
  // button is disabled, so `document.activeElement` cannot tell whether it had it.
  useLayoutEffect(() => {
    if (!isStreaming && actionHadFocus.current && actionRef.current?.disabled) {
      actionHadFocus.current = false;
      inputRef.current?.focus();
    }
  }, [isStreaming]);

  const handleActionFocus = () => {
    actionHadFocus.current = true;
  };

  const handleActionBlur = (event: FocusEvent<HTMLButtonElement>) => {
    // Losing focus by being disabled is not the reader moving on.
    if (!event.currentTarget.disabled) actionHadFocus.current = false;
  };

  const ask = (text: string) => {
    stickToBottom.current = true;
    if (send(text)) setDraft('');
    inputRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    // Enter while a reply is arriving does nothing; Stop is the button for that.
    if (!isStreaming) ask(draft);
  };

  // Enter sends, Shift+Enter adds a line. While an IME (Korean, Japanese...) is composing, Enter
  // confirms the text instead, so it must not send.
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (!isStreaming) ask(draft);
  };

  const handleStop = (event: MouseEvent<HTMLButtonElement>) => {
    // React turns this same element into the submit button before the click is over, and the
    // browser would then send whatever is in the field.
    event.preventDefault();
    stop();
    inputRef.current?.focus();
  };

  const handleRegenerate = () => {
    stickToBottom.current = true;
    regenerate();
    // The button that was pressed goes away, so keep the keyboard where the user is typing.
    inputRef.current?.focus();
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'Copied to clipboard', tone: 'success', duration: 2500 });
    } catch {
      toast({
        title: 'Could not copy',
        description: 'Your browser blocked clipboard access.',
        tone: 'danger',
      });
    }
  };

  const handleClear = () => {
    clear();
    setConfirmOpen(false);
    toast({ title: 'Conversation cleared', duration: 2500 });
    refocusAfterClose.current = true;
  };

  // Said once when a reply starts and once when it ends, in a region that is always on the page.
  const last = messages.at(-1);
  const announcement =
    last?.role !== 'assistant'
      ? ''
      : last.status === 'streaming'
        ? 'Maru is replying.'
        : last.status === 'stopped'
          ? 'Reply stopped.'
          : 'Maru replied.';

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.title}>
          <Heading level={1} size="lg">
            Maru Chat
          </Heading>
          <Text size="sm" tone="muted">
            A demo built only with Maru UI. Replies are scripted and nothing leaves your browser.
          </Text>
        </div>
        <Stack direction="horizontal" gap={2}>
          <Popover
            title="Settings"
            placement="bottom"
            content={
              <Stack gap={4}>
                <Switch
                  checked={theme === 'dark'}
                  onChange={(event) => setTheme(event.target.checked ? 'dark' : 'light')}
                >
                  Dark mode
                </Switch>
                <Field label="Reply speed">
                  <Select value={speed} onChange={(event) => setSpeed(event.target.value as Speed)}>
                    {(Object.keys(SPEEDS) as Speed[]).map((option) => (
                      <option key={option} value={option}>
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </option>
                    ))}
                  </Select>
                </Field>
              </Stack>
            }
          >
            <Button variant="secondary" size="sm">
              Settings
            </Button>
          </Popover>
          <Menu
            disabled={messages.length === 0}
            trigger={
              <Button variant="secondary" size="sm" disabled={messages.length === 0}>
                Chat
              </Button>
            }
          >
            <MenuItem disabled={isStreaming} onSelect={() => handleCopy(transcript(messages))}>
              Copy conversation
            </MenuItem>
            <MenuSeparator />
            <MenuItem tone="danger" onSelect={() => setConfirmOpen(true)}>
              Clear conversation
            </MenuItem>
          </Menu>
        </Stack>
      </header>

      <main className={styles.main}>
        {/* The list scrolls, so it takes focus to be scrolled with the keyboard. */}
        <div
          ref={logRef}
          className={styles.log}
          role="region"
          aria-label="Conversation"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll area has to be focusable, or a keyboard cannot scroll it
          tabIndex={0}
          onScroll={handleScroll}
        >
          {messages.length === 0 ? (
            <div className={styles.empty}>
              <Card as="section" aria-labelledby="intro-title">
                <CardHeader>
                  <Heading id="intro-title" level={2} size="md">
                    Ask me about Maru UI
                  </Heading>
                </CardHeader>
                <CardBody>
                  <Text tone="muted">Pick a question, or type your own below.</Text>
                </CardBody>
                <CardFooter>
                  {SUGGESTIONS.map((suggestion) => (
                    <Button key={suggestion} variant="secondary" onClick={() => ask(suggestion)}>
                      {suggestion}
                    </Button>
                  ))}
                </CardFooter>
              </Card>
              <Accordion>
                <AccordionItem title="How this demo works">
                  Replies are scripted and streamed word by word. There is no model or server behind
                  it, and nothing you type leaves your browser.
                </AccordionItem>
              </Accordion>
            </div>
          ) : (
            <ol className={styles.list}>
              {messages.map((message, index) => (
                <Message
                  key={message.id}
                  message={message}
                  canRegenerate={index === messages.length - 1}
                  onCopy={handleCopy}
                  onRegenerate={handleRegenerate}
                />
              ))}
            </ol>
          )}
        </div>
        <p className={styles.visuallyHidden} role="status">
          {announcement}
        </p>
      </main>

      <form className={styles.composer} onSubmit={handleSubmit}>
        <span id="composer-hint" className={styles.visuallyHidden}>
          Enter sends. Shift and Enter add a new line.
        </span>
        <Textarea
          ref={inputRef}
          className={styles.input}
          aria-label="Message"
          aria-describedby="composer-hint"
          placeholder="Ask about Maru UI"
          autoComplete="off"
          rows={1}
          autoGrow
          maxRows={6}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        {/* One element does both jobs, so the layout does not jump when a reply starts or ends. */}
        {isStreaming ? (
          <Button
            ref={actionRef}
            type="button"
            variant="secondary"
            onClick={handleStop}
            onFocus={handleActionFocus}
            onBlur={handleActionBlur}
          >
            Stop
          </Button>
        ) : (
          <Button
            ref={actionRef}
            type="submit"
            disabled={draft.trim() === ''}
            onFocus={handleActionFocus}
            onBlur={handleActionBlur}
          >
            Send
          </Button>
        )}
      </form>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Clear the conversation?"
        description="This removes every message on this page."
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleClear}>
              Clear
            </Button>
          </>
        }
      />
    </div>
  );
}
