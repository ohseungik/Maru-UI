import { Badge, Stack } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: 'Beta', tone: 'neutral', size: 'md' },
  argTypes: {
    tone: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    children: { control: 'text' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A short status label such as "Beta", "Paid" or "Failed". It is plain inline text: it is not announced when it changes and it cannot be operated, so use `Alert` or `Toast` to tell people something happened. The words carry the meaning and the tone only adds to it, so write "Failed" rather than leaving a colored dot to say it. Text and background are token pairs that the token tests check for AA contrast.',
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Tones: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack direction="horizontal" gap={2}>
      <Badge>Draft</Badge>
      <Badge tone="info">Beta</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="danger">Failed</Badge>
    </Stack>
  ),
};

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack direction="horizontal" gap={2}>
      <Badge size="sm" tone="info">
        Small
      </Badge>
      <Badge size="md" tone="info">
        Medium
      </Badge>
    </Stack>
  ),
};
