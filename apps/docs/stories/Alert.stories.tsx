import { Alert, Button, Stack } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
  title: 'Components/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    tone: 'info',
    title: 'Your trial ends in 3 days',
    children: 'Add a payment method to keep your projects.',
  },
  argTypes: {
    tone: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'danger'] },
    live: { control: 'boolean' },
    title: { control: 'text' },
    children: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div style={{ width: '28rem', maxWidth: '100%' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A message shown inline, next to what it is about: a form-level error, a notice at the top of a section. Unlike a `Toast` it stays until it is removed. By default it is plain content. Set `live` to announce it: an error is read right away (`role="alert"`), the other tones politely (`role="status"`). A live region only announces what appears after the page has loaded, so for a message that comes and goes, keep the alert mounted and fill it. Every tone but `neutral` has an icon, so color is never the only cue.',
      },
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack gap={3}>
      <Alert title="Note">Changes apply to new projects only.</Alert>
      <Alert tone="info" title="Update available">
        Reload the page to get the latest version.
      </Alert>
      <Alert tone="success" title="Changes saved">
        Your profile is up to date.
      </Alert>
      <Alert tone="danger" title="Could not save">
        Check your connection and try again.
      </Alert>
    </Stack>
  ),
};

export const TitleOnly: Story = { args: { children: undefined, title: 'Saved' } };

export const MessageOnly: Story = { args: { title: undefined } };

function DismissibleExample() {
  const [open, setOpen] = useState(true);
  return open ? (
    <Alert tone="info" title="Welcome back" onDismiss={() => setOpen(false)}>
      You have 2 unread messages.
    </Alert>
  ) : (
    <Button variant="secondary" onClick={() => setOpen(true)}>
      Show again
    </Button>
  );
}

export const Dismissible: Story = {
  parameters: { controls: { disable: true } },
  render: () => <DismissibleExample />,
};
