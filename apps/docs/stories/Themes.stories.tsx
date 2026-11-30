import {
  Button,
  Checkbox,
  Field,
  Heading,
  Input,
  Skeleton,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
} from '@ohseungik/maru-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Foundations/Themes',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The light and the dark theme side by side, whatever the toolbar says. A theme is a set of CSS variables on an element with `data-theme="light"` or `data-theme="dark"`; any element can carry one, and everything inside it follows. With no `data-theme` at all, the page follows the system setting (`prefers-color-scheme`). The toolbar here offers System, Light and Dark.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

function Panel({ theme }: { theme: 'light' | 'dark' }) {
  return (
    <section
      data-theme={theme}
      aria-label={`${theme} theme`}
      style={{
        flex: '1 1 20rem',
        padding: 24,
        border: '1px solid var(--maru-color-border-default)',
        borderRadius: 12,
        background: 'var(--maru-color-bg-default)',
        color: 'var(--maru-color-text-default)',
        fontFamily: 'var(--maru-font-family-sans)',
      }}
    >
      <Stack gap={5}>
        <Stack gap={2}>
          <Heading level={3} size="md">
            {theme === 'light' ? 'Light' : 'Dark'}
          </Heading>
          <Text tone="muted">Same components, same markup. Only the variables differ.</Text>
        </Stack>

        <Stack direction="horizontal" gap={3} wrap>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
        </Stack>

        <Field label="Email" description="We only use it to sign you in.">
          <Input type="email" placeholder="you@example.com" />
        </Field>

        <Stack gap={3}>
          <Checkbox defaultChecked>Remember me</Checkbox>
          <Switch defaultChecked>Notifications</Switch>
        </Stack>

        <Table caption="Scores" size="sm" striped>
          <TableHead>
            <TableRow>
              <TableHeader>Name</TableHeader>
              <TableHeader numeric>Score</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>Ada</TableCell>
              <TableCell numeric>42</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Grace</TableCell>
              <TableCell numeric>99</TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <Skeleton lines={2} />
      </Stack>
    </section>
  );
}

export const SideBySide: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      <Panel theme="light" />
      <Panel theme="dark" />
    </div>
  ),
};
