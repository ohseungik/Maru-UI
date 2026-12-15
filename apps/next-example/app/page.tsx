// This is a Server Component: no "use client", no hooks, no event handlers. Every component below
// is imported straight from the package. Its "use client" banner turns each one into a client
// component that is rendered to HTML on the server and then hydrated in the browser.
import {
  Alert,
  Badge,
  Button,
  Combobox,
  Field,
  Heading,
  Input,
  RadioGroup,
  Radio,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Text,
  Textarea,
} from '@ohseungik/maru-ui';
import { ClientDemo } from './client-demo';

const cities = [
  { value: 'seoul', label: 'Seoul' },
  { value: 'busan', label: 'Busan' },
  { value: 'daegu', label: 'Daegu', disabled: true },
  { value: 'daejeon', label: 'Daejeon' },
  { value: 'jeju', label: 'Jeju' },
];

export default function Page() {
  return (
    <main className="page">
      <Stack gap={6}>
        <Stack gap={2}>
          <Heading level={1}>
            Maru UI in Next.js <Badge tone="info">App Router</Badge>
          </Heading>
          <Text tone="muted">
            This page is a Server Component. Everything here is in the HTML before any JavaScript
            runs.
          </Text>
        </Stack>

        <Alert tone="info" title="Rendered on the server">
          Open the page with JavaScript turned off: the form, the table and the list of cities are
          all there.
        </Alert>

        <form id="profile" aria-label="Profile">
          <Stack gap={4}>
            <Field label="Name" description="How we greet you." required>
              <Input name="name" autoComplete="name" />
            </Field>
            <Field label="City" description="Type to search.">
              <Combobox name="city" options={cities} placeholder="Search a city" />
            </Field>
            <RadioGroup label="Plan" name="plan" defaultValue="free" orientation="horizontal">
              <Radio value="free">Free</Radio>
              <Radio value="pro">Pro</Radio>
            </RadioGroup>
            <Field label="About you" error="Tell us a little more.">
              <Textarea name="about" />
            </Field>
            <div>
              <Button type="submit">Save</Button>
            </div>
          </Stack>
        </form>

        <Table caption="Release history">
          <TableHead>
            <TableRow>
              <TableHeader>Version</TableHeader>
              <TableHeader>Adds</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>0.2.0</TableCell>
              <TableCell>Textarea, Radio, Badge, Alert</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>0.3.0</TableCell>
              <TableCell>Combobox</TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <ClientDemo />
      </Stack>
    </main>
  );
}
