import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Accordion,
  AccordionItem,
  Alert,
  Avatar,
  Breadcrumb,
  BreadcrumbItem,
  Card,
  Badge,
  Button,
  Checkbox,
  Combobox,
  Dialog,
  Field,
  Heading,
  Input,
  Menu,
  Pagination,
  Progress,
  Spinner,
  MenuItem,
  Popover,
  Radio,
  RadioGroup,
  Select,
  Skeleton,
  Stack,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  Text,
  Textarea,
  ToastProvider,
  Tooltip,
} from './index';

describe('server rendering', () => {
  it('renders every component to a string', () => {
    const html = renderToString(
      <Stack as="section" aria-label="Demo">
        <Heading level={1}>Title</Heading>
        <Text>Body</Text>
        <Button>Action</Button>
        <Button loading>Saving</Button>
      </Stack>,
    );

    expect(html).toContain('<section');
    expect(html).toContain('<h1');
    expect(html).toContain('data-variant="primary"');
    expect(html).toContain('aria-busy="true"');
  });

  it('gives a Field the same ids in label, control and description', () => {
    const html = renderToString(
      <Field label="Email" description="We never share it." error="Required">
        <Input />
      </Field>,
    );

    const labelFor = /<label[^>]* for="([^"]+)"/.exec(html)?.[1];
    const inputId = /<input[^>]* id="([^"]+)"/.exec(html)?.[1];
    expect(labelFor).toBeTruthy();
    expect(inputId).toBe(labelFor);

    const describedBy = /aria-describedby="([^"]+)"/.exec(html)?.[1] ?? '';
    for (const id of describedBy.split(' ')) {
      expect(html).toContain(`id="${id}"`);
    }
    expect(html).toContain('aria-invalid="true"');
  });

  it('gives a Field the same ids in label and textarea', () => {
    const html = renderToString(
      <Field label="Bio" error="Too short">
        <Textarea />
      </Field>,
    );

    const labelFor = /<label[^>]* for="([^"]+)"/.exec(html)?.[1];
    const id = /<textarea[^>]* id="([^"]+)"/.exec(html)?.[1];
    expect(labelFor).toBeTruthy();
    expect(id).toBe(labelFor);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('rows="3"');
  });

  it('renders a RadioGroup as a named group with one shared name', () => {
    const html = renderToString(
      <RadioGroup label="Plan" defaultValue="pro" error="Pick one">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>,
    );

    expect(html).toContain('<fieldset');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('<legend');
    const names = [...html.matchAll(/<input[^>]* name="([^"]+)"/g)].map((m) => m[1]);
    expect(names).toHaveLength(2);
    expect(names[0]).toBe(names[1]);
    expect(html).toContain('checked=""');
    const describedBy = /aria-describedby="([^"]+)"/.exec(html)?.[1] ?? '';
    expect(html).toContain(`id="${describedBy}"`);
  });

  it('renders Badge and Alert on the server with their tone and role', () => {
    const badge = renderToString(<Badge tone="success">Paid</Badge>);
    expect(badge).toContain('data-tone="success"');
    expect(badge).toContain('Paid');

    const live = renderToString(
      <Alert live tone="danger" title="Could not save" onDismiss={() => undefined}>
        Try again.
      </Alert>,
    );
    expect(live).toContain('role="alert"');
    expect(live).toContain('aria-label="Dismiss"');

    const plain = renderToString(<Alert tone="info">Note</Alert>);
    expect(plain).not.toContain('role=');
  });

  it('renders a closed Combobox with the right roles and ids', () => {
    const html = renderToString(
      <Field label="City" error="Pick one">
        <Combobox options={[{ value: 'a', label: 'Alpha' }]} defaultValue="a" name="city" />
      </Field>,
    );

    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('value="Alpha"');
    expect(html).toContain('name="city"');
    expect(html).not.toContain('aria-controls');
    const labelFor = /<label[^>]* for="([^"]+)"/.exec(html)?.[1];
    expect(html).toContain(`id="${labelFor}"`);
  });

  it('renders a Menu as only its trigger, with the menu button attributes', () => {
    const html = renderToString(
      <Menu trigger={<button type="button">Actions</button>}>
        <MenuItem>Rename</MenuItem>
      </Menu>,
    );

    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('role="menu"');
    expect(html).not.toContain('aria-controls');
  });

  it('renders an Accordion as native details, open only where asked', () => {
    const html = renderToString(
      <Accordion type="single">
        <AccordionItem title="One" defaultOpen>
          a
        </AccordionItem>
        <AccordionItem title="Two">b</AccordionItem>
      </Accordion>,
    );

    expect(html.match(/<details/g)).toHaveLength(2);
    expect(html.match(/<details[^>]* open=""/g)).toHaveLength(1);
    expect(html.match(/<details[^>]* name="([^"]+)"/g)).toHaveLength(2);
    expect(html).toContain('<summary');
  });

  it('renders Breadcrumb and Pagination on the server with their landmarks', () => {
    const html = renderToString(
      <>
        <Breadcrumb>
          <BreadcrumbItem href="/">Home</BreadcrumbItem>
          <BreadcrumbItem current>Here</BreadcrumbItem>
        </Breadcrumb>
        <Pagination pageCount={5} defaultPage={2} />
      </>,
    );

    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('aria-label="Pagination"');
    expect(html.match(/aria-current="page"/g)).toHaveLength(2);
  });

  it('renders Progress and Spinner on the server', () => {
    const html = renderToString(
      <>
        <Progress label="Uploading" />
        <Spinner />
      </>,
    );

    expect(html).toContain('<progress');
    expect(html).not.toContain('value=');
    expect(html).toContain('role="status"');
  });

  it('renders Card and Avatar on the server', () => {
    const html = renderToString(
      <Card as="article">
        <Avatar name="Grace Hopper" />
      </Card>,
    );

    expect(html).toContain('<article');
    expect(html).toContain('aria-label="Grace Hopper"');
    expect(html).toContain('GH');
  });

  it('renders Checkbox and Switch with their native state', () => {
    const html = renderToString(
      <Stack>
        <Checkbox defaultChecked>Accept</Checkbox>
        <Checkbox indeterminate>Select all</Checkbox>
        <Switch defaultChecked>Notifications</Switch>
      </Stack>,
    );

    expect(html).toContain('type="checkbox"');
    expect(html).toContain('role="switch"');
    expect(html).toContain('checked=""');
    // Indeterminate is a DOM property set after hydration, never part of the markup.
    expect(html).not.toContain('indeterminate');
  });

  it('renders Tabs with matching tab and panel ids', () => {
    const html = renderToString(
      <Tabs defaultValue="b">
        <TabList aria-label="Demo">
          <Tab value="a">A</Tab>
          <Tab value="b">B</Tab>
        </TabList>
        <TabPanel value="a">A content</TabPanel>
        <TabPanel value="b">B content</TabPanel>
      </Tabs>,
    );

    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-selected="true"');
    expect(html).toContain('B content');
    expect(html).not.toContain('A content');

    const controls = /aria-controls="([^"]+)"/.exec(html)?.[1];
    expect(controls).toBeTruthy();
    expect(html).toContain(`id="${controls}"`);
  });

  it('renders a closed Dialog as nothing and keepMounted as a closed element', () => {
    const closed = renderToString(
      <Dialog open={false} onClose={() => {}} title="Hidden">
        content
      </Dialog>,
    );
    expect(closed).toBe('');

    const kept = renderToString(
      <Dialog open={false} keepMounted onClose={() => {}} title="Kept" description="About">
        content
      </Dialog>,
    );
    expect(kept).toContain('<dialog');
    expect(kept).not.toContain(' open=');
    const labelledby = /aria-labelledby="([^"]+)"/.exec(kept)?.[1];
    expect(labelledby).toBeTruthy();
    expect(kept).toContain(`id="${labelledby}"`);
  });

  it('renders Select inside a Field with matching ids and the placeholder selected', () => {
    const html = renderToString(
      <Field label="City" error="Required">
        <Select placeholder="Choose">
          <option value="seoul">Seoul</option>
        </Select>
      </Field>,
    );
    const forId = /for="([^"]+)"/.exec(html)?.[1];
    expect(forId).toBeTruthy();
    expect(html).toContain(`id="${forId}"`);
    expect(html).toContain('<select');
    expect(html).toContain('aria-invalid="true"');
    // The placeholder option is the selected one on first render.
    expect(html).toMatch(/<option value="" disabled[^>]*selected|<option value=""[^>]*selected/);
  });

  it('renders a Tooltip closed, linked to its trigger', () => {
    const html = renderToString(
      <Tooltip content="Save changes">
        <button type="button">Save</button>
      </Tooltip>,
    );
    const describedBy = /aria-describedby="([^"]+)"/.exec(html)?.[1];
    expect(describedBy).toBeTruthy();
    expect(html).toContain(`id="${describedBy}"`);
    expect(html).toContain('role="tooltip"');
    expect(html).not.toContain('data-open');
  });

  it('renders a Popover closed, linked to its trigger', () => {
    const html = renderToString(
      <Popover title="Share" content={<button type="button">Copy</button>}>
        <button type="button">Share</button>
      </Popover>,
    );
    const controls = /aria-controls="([^"]+)"/.exec(html)?.[1];
    expect(controls).toBeTruthy();
    expect(html).toContain(`id="${controls}"`);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('role="dialog"');
    expect(html).toContain('Share');
    expect(html).not.toContain('data-open');
    // The body is not rendered until the popover opens.
    expect(html).not.toContain('Copy');
  });

  it('renders a Skeleton hidden from assistive technology', () => {
    const html = renderToString(<Skeleton lines={2} />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-lines="2"');
    expect(html.match(/<span/g)).toHaveLength(2);
  });

  it('renders a Table with its caption and scoped headings', () => {
    const html = renderToString(
      <Table caption="Team">
        <TableHead>
          <TableRow>
            <TableHeader sort="ascending" onSort={() => {}}>
              Name
            </TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>Ada</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    expect(html).toContain('<caption');
    expect(html).toContain('scope="col"');
    expect(html).toContain('aria-sort="ascending"');
    // The scroll wrapper is only a focusable region once the browser has measured an overflow.
    expect(html).not.toContain('role="region"');
    expect(html).not.toContain('tabindex');
  });

  it('renders a ToastProvider with its live regions, empty', () => {
    const html = renderToString(
      <ToastProvider>
        <p>App</p>
      </ToastProvider>,
    );
    expect(html).toContain('<p>App</p>');
    expect(html).toContain('role="status"');
    expect(html).toContain('role="alert"');
    expect(html).not.toContain('data-toast-id');
  });
});
