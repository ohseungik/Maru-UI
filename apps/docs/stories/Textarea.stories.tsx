import { Field, Stack, Textarea } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Message',
    placeholder: 'Write a message',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    rows: { control: 'number' },
    invalid: { control: 'boolean' },
    disabled: { control: 'boolean' },
    autoGrow: { control: 'boolean' },
    maxRows: { control: 'number' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A native `<textarea>`. Use it inside a `Field` and it takes its label, description, error, required and disabled state from the field. On its own it needs an `aria-label` or an external `<label>`. Enter inserts a new line; sending on Enter is up to the app and should keep Shift+Enter for a new line. `autoGrow` uses CSS `field-sizing`, so browsers without it keep the fixed height and scroll.',
      },
    },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Invalid: Story = { args: { invalid: true, defaultValue: 'Too short' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Read only for now' } };

export const AutoGrow: Story = {
  args: {
    autoGrow: true,
    rows: 1,
    maxRows: 5,
    defaultValue: 'Line one\nLine two\nLine three',
  },
};

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <Stack gap={3}>
      <Textarea {...args} size="sm" aria-label="Small" placeholder="Small" />
      <Textarea {...args} size="md" aria-label="Medium" placeholder="Medium" />
      <Textarea {...args} size="lg" aria-label="Large" placeholder="Large" />
    </Stack>
  ),
};

export const InField: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Field label="Bio" description="A few words about you." error="Write at least 10 characters.">
      <Textarea defaultValue="Hi" />
    </Field>
  ),
};
