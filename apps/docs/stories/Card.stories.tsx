import { Button, Card, CardBody, CardFooter, CardHeader, Heading, Text } from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Card',
  component: Card,
  tags: ['autodocs'],
  args: {
    as: 'article',
    children: [
      <CardHeader key="header">
        <Heading level={2} size="md">
          Maru UI
        </Heading>
      </CardHeader>,
      <CardBody key="body">
        <Text>A small design system with a focus on accessibility and testing.</Text>
      </CardBody>,
      <CardFooter key="footer">
        <Button size="sm">Read the docs</Button>
      </CardFooter>,
    ],
  },
  argTypes: {
    as: { control: 'inline-radio', options: ['div', 'article', 'section', 'li'] },
    variant: { control: 'inline-radio', options: ['outlined', 'subtle'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '22rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'A box that groups related content, with optional `CardHeader`, `CardBody` and `CardFooter`. It draws the box only. Choose the element with `as`: `article` for something that stands on its own, `section` with a name for a region, `li` inside a list of cards. Pick the heading level to fit the page. A card is not clickable as a whole, which would nest controls inside a control; put a link or a button in it.',
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Subtle: Story = { args: { variant: 'subtle' } };
