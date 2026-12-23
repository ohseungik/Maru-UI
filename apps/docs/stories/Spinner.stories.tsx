import { Spinner } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  tags: ['autodocs'],
  args: { label: 'Loading' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  parameters: {
    docs: {
      description: {
        component:
          'A small sign that something is loading, drawn in the color of the text around it. It is a `status` with hidden text, so give it a `label` in the language of the page. Use `decorative` when visible text already says what is happening. Screen readers are more reliable about announcing changes inside a status that is already on the page, so for an announcement you depend on, keep a live region mounted and put the text in it. A button has its own `loading` prop.',
      },
    },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" />
    </div>
  ),
};

export const WithText: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <Spinner size="sm" decorative />
      Saving your changes
    </p>
  ),
};
