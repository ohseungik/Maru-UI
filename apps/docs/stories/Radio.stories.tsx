import { Radio, RadioGroup, Stack } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
  args: {
    label: 'Plan',
    description: 'You can change it later.',
    defaultValue: 'pro',
    children: [
      <Radio key="free" value="free">
        Free
      </Radio>,
      <Radio key="pro" value="pro">
        Pro
      </Radio>,
      <Radio key="team" value="team">
        Team
      </Radio>,
    ],
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A set of native radio buttons inside a `<fieldset>` with a `<legend>`, exposed as a radio group. The label is read once for the group, Tab enters it as a single stop, and the arrow keys move and choose. Pass `name` to submit the value with a form. Use it for a short list where every option should be visible; for a long one, use `Select`.',
      },
    },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Horizontal: Story = { args: { orientation: 'horizontal' } };

export const Required: Story = { args: { required: true, defaultValue: undefined } };

export const WithError: Story = {
  args: { required: true, defaultValue: undefined, error: 'Pick a plan to continue.' },
};

export const Disabled: Story = { args: { disabled: true } };

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Stack gap={4}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <RadioGroup key={size} label={`Size ${size}`} size={size} defaultValue="a">
          <Radio value="a">One</Radio>
          <Radio value="b">Two</Radio>
        </RadioGroup>
      ))}
    </Stack>
  ),
};

function ControlledExample() {
  const [value, setValue] = useState('free');
  return (
    <RadioGroup label="Plan" value={value} onValueChange={setValue} name="plan">
      <Radio value="free">Free</Radio>
      <Radio value="pro">Pro</Radio>
    </RadioGroup>
  );
}

export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ControlledExample />,
};
