import { Breadcrumb, BreadcrumbItem } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Breadcrumb',
  component: Breadcrumb,
  tags: ['autodocs'],
  args: {
    children: [
      <BreadcrumbItem key="home" href="#">
        Home
      </BreadcrumbItem>,
      <BreadcrumbItem key="docs" href="#">
        Docs
      </BreadcrumbItem>,
      <BreadcrumbItem key="current" current>
        Breadcrumb
      </BreadcrumbItem>,
    ],
  },
  parameters: {
    docs: {
      description: {
        component:
          'The trail from the top of the site to the current page. It is a `<nav>` landmark with an ordered list, so a screen reader announces its name and the number of steps. The current page is plain text marked `aria-current="page"`. The slashes between steps are drawn with CSS, so they are not read aloud or copied. Props other than `current` go to the link, so a router can be used through them. Give the trail a `label` in the language of the page.',
      },
    },
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Long: Story = {
  args: {
    style: { maxWidth: '20rem' },
    children: [
      <BreadcrumbItem key="1" href="#">
        Home
      </BreadcrumbItem>,
      <BreadcrumbItem key="2" href="#">
        Components
      </BreadcrumbItem>,
      <BreadcrumbItem key="3" href="#">
        Navigation
      </BreadcrumbItem>,
      <BreadcrumbItem key="4" href="#">
        Breadcrumb and friends
      </BreadcrumbItem>,
      <BreadcrumbItem key="5" current>
        Accessibility notes
      </BreadcrumbItem>,
    ],
  },
};
