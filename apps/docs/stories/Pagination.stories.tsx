import { Pagination } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: { pageCount: 10, defaultPage: 5 },
  argTypes: {
    siblingCount: { control: { type: 'number', min: 0, max: 3 } },
    boundaryCount: { control: { type: 'number', min: 0, max: 3 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Moves between pages of a list. It is a `<nav>` landmark with a list of buttons, and the current page is marked `aria-current="page"`. The row keeps the same length wherever you are, so it does not jump as the page changes. Previous and next stay focusable at the ends so focus is not lost; they just do nothing. It does not change the address: use `onPageChange` to load the page or to navigate. Translate `label`, `previousLabel`, `nextLabel` and `getPageLabel` for your users.',
      },
    },
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FewPages: Story = { args: { pageCount: 4, defaultPage: 1 } };

export const ManyPages: Story = { args: { pageCount: 200, defaultPage: 100, siblingCount: 2 } };

function ControlledExample() {
  const [page, setPage] = useState(1);
  return (
    <div style={{ display: 'grid', gap: '0.75rem', justifyItems: 'start' }}>
      <Pagination pageCount={8} page={page} onPageChange={setPage} />
      <p style={{ margin: 0, fontSize: '0.875rem' }}>Showing page {page} of 8</p>
    </div>
  );
}

export const Controlled: Story = {
  parameters: { controls: { disable: true } },
  render: () => <ControlledExample />,
};
