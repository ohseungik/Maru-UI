import { Accordion, AccordionItem } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  args: {
    type: 'multiple',
    style: { maxWidth: '24rem' },
    children: [
      <AccordionItem key="shipping" title="Shipping" defaultOpen>
        Orders ship within two business days.
      </AccordionItem>,
      <AccordionItem key="returns" title="Returns">
        You can return an item within 30 days of delivery.
      </AccordionItem>,
      <AccordionItem key="warranty" title="Warranty">
        Every product has a one-year warranty.
      </AccordionItem>,
    ],
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['multiple', 'single'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'A stack of sections that open and close, built on the native `<details>` and `<summary>` elements. Enter or Space on a heading toggles it, Tab moves between headings, and the content of a closed section is hidden from everyone, including screen readers. `type="single"` keeps one section open by giving the items a shared `name`, which the browser enforces itself. An `AccordionItem` also works alone as a "Show more" disclosure. Headings inside a section are your own to add; the title is a button, not a heading, so it does not appear in the page outline. The open and close animation is limited to the chevron.',
      },
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OnlyOneOpen: Story = {
  args: { type: 'single' },
};

export const Disabled: Story = {
  args: {
    children: [
      <AccordionItem key="a" title="Available">
        This section can be opened.
      </AccordionItem>,
      <AccordionItem key="b" title="Not available" disabled>
        This section cannot be opened.
      </AccordionItem>,
    ],
  },
};

export const SingleDisclosure: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <AccordionItem title="Show the full terms" style={{ maxWidth: '24rem' }}>
      The terms are long, so they stay out of the way until someone asks for them.
    </AccordionItem>
  ),
};
