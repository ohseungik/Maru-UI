import { Button, Menu, MenuItem, MenuSeparator } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
  title: 'Components/Menu',
  component: Menu,
  tags: ['autodocs'],
  args: {
    trigger: <Button variant="secondary">Actions</Button>,
    children: [
      <MenuItem key="rename">Rename</MenuItem>,
      <MenuItem key="duplicate">Duplicate</MenuItem>,
      <MenuItem key="archive" disabled>
        Archive
      </MenuItem>,
      <MenuSeparator key="separator" />,
      <MenuItem key="delete" tone="danger">
        Delete
      </MenuItem>,
    ],
  },
  argTypes: {
    placement: { control: 'inline-radio', options: ['bottom', 'top'] },
    disabled: { control: 'boolean' },
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: '14rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A list of actions that opens from a button, following the ARIA menu button pattern. Use it for commands ("Rename", "Delete"); use `Select` to choose a value and links for navigation. Enter, Space or ArrowDown on the button opens it on the first item and ArrowUp on the last. Inside, the arrow keys move and wrap, Home and End jump, and typing a letter jumps to the next item that starts with it. Enter or Space chooses and returns focus to the button; Esc closes. Disabled items are announced but skipped. Checkable items, submenus and groups with headings are not included.',
      },
    },
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FlipsAtTheEdge: Story = {
  parameters: { controls: { disable: true } },
  decorators: [
    (Story) => (
      <div style={{ minHeight: '14rem', display: 'flex', alignItems: 'flex-end' }}>
        <Story />
      </div>
    ),
  ],
};

function ChoiceExample() {
  const [last, setLast] = useState('nothing yet');
  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
      <Menu trigger={<Button>File</Button>}>
        <MenuItem onSelect={() => setLast('New')}>New</MenuItem>
        <MenuItem onSelect={() => setLast('Open')}>Open</MenuItem>
        <MenuItem onSelect={() => setLast('Save')}>Save</MenuItem>
      </Menu>
      <p style={{ margin: 0, fontSize: '0.875rem' }}>You chose: {last}</p>
    </div>
  );
}

export const Choosing: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ChoiceExample />,
};
