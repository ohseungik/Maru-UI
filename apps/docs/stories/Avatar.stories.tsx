import { Avatar } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

// Drawn here so the stories, and their screenshots, do not depend on the network.
const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#1e7a5a"/><circle cx="40" cy="32" r="14" fill="#fff"/><path d="M14 80c4-40 48-40 52 0z" fill="#fff"/></svg>',
)}`;

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: { name: 'Grace Hopper', src: picture },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  parameters: {
    docs: {
      description: {
        component:
          'A person’s picture, falling back to initials when there is no `src` or it does not load. `name` is required: it is the accessible name. Use `decorative` when the name is written next to it, so it is not read twice. The initials come from the first and last word; a name written as one word, as Korean names usually are, shows its first character.',
      },
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Initials: Story = { args: { src: undefined } };

export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <Avatar name="Grace Hopper" size="sm" />
      <Avatar name="Ada Lovelace" />
      <Avatar name="오승익" size="lg" />
    </div>
  ),
};

export const WithName: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <Avatar name="Grace Hopper" size="sm" decorative />
      Grace Hopper
    </p>
  ),
};
