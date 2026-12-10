import { Combobox, Field } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const cities = [
  { value: 'seoul', label: 'Seoul' },
  { value: 'busan', label: 'Busan' },
  { value: 'daegu', label: 'Daegu', disabled: true },
  { value: 'daejeon', label: 'Daejeon' },
  { value: 'gwangju', label: 'Gwangju' },
  { value: 'incheon', label: 'Incheon' },
  { value: 'ulsan', label: 'Ulsan' },
  { value: 'suwon', label: 'Suwon' },
  { value: 'jeju', label: 'Jeju' },
];

const meta = {
  title: 'Components/Combobox',
  component: Combobox,
  tags: ['autodocs'],
  args: {
    'aria-label': 'City',
    placeholder: 'Search a city',
    options: cities,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    invalid: { control: 'boolean' },
    disabled: { control: 'boolean' },
    emptyLabel: { control: 'text' },
  },
  decorators: [
    (Story) => (
      <div style={{ width: '20rem', maxWidth: '100%', minHeight: '18rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A text field with a list of options, following the ARIA 1.2 combobox pattern: focus stays in the input and the highlighted option is named by `aria-activedescendant`. Typing narrows the list, ArrowDown and ArrowUp move through it, Enter chooses and Esc closes. Only an option can be chosen: leaving the field puts the chosen label back, and emptying the text clears the value. A polite status message says how many results there are. Use `Select` for a short list that needs no search; use Combobox when people know what they are looking for or the list is long. Inside a `Field` it takes the label, description, error and required state; on its own it needs `aria-label` or `aria-labelledby`.',
      },
    },
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithValue: Story = { args: { defaultValue: 'busan' } };

export const Invalid: Story = { args: { invalid: true, defaultValue: 'seoul' } };

export const Disabled: Story = { args: { disabled: true, defaultValue: 'seoul' } };

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <Combobox {...args} size="sm" aria-label="Small" placeholder="Small" />
      <Combobox {...args} size="md" aria-label="Medium" placeholder="Medium" />
      <Combobox {...args} size="lg" aria-label="Large" placeholder="Large" />
    </div>
  ),
};

export const InField: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <Field label="City" description="Where you live." error="Pick a city from the list.">
      <Combobox options={args.options} placeholder="Search a city" />
    </Field>
  ),
};

function ControlledExample() {
  const [value, setValue] = useState<string | null>('seoul');
  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <Field label="City">
        <Combobox options={cities} value={value} onValueChange={setValue} name="city" />
      </Field>
      <p style={{ margin: 0, fontSize: '0.875rem' }}>Value: {String(value)}</p>
    </div>
  );
}

export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ControlledExample />,
};
