import { Progress } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Progress',
  component: Progress,
  tags: ['autodocs'],
  args: { label: 'Uploading photos', value: 40, showValue: true, style: { maxWidth: '20rem' } },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '24rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'How far a task has got, on the native `<progress>` element. `label` names the bar and is required. Leave `value` out when the amount of work is unknown: the bar is then indeterminate, and it stays still for people who ask for less motion. The percentage from `showValue` is rounded down, so it does not say 100% before the work is done. The bar does not announce each change by itself; if finishing matters, say so in a live region or with a toast.',
      },
    },
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: 'sm', value: 75, showValue: false } };

export const Indeterminate: Story = {
  args: { label: 'Preparing the export', value: undefined },
};
