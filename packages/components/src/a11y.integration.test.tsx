import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  Button,
  Checkbox,
  Field,
  Heading,
  Input,
  Popover,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ToastProvider,
  Tooltip,
} from './index';
import { expectNoA11yViolations } from './test/a11y';

// The components are tested one by one elsewhere. This renders them together, the way an app
// does, to catch what only shows up in combination: duplicate ids, broken labelling across
// components, or a Tab order that skips something or lands on something hidden.
function Page() {
  return (
    <ToastProvider>
      <main>
        <Heading level={1}>Account</Heading>

        <form aria-label="Profile">
          <Field label="Name" description="As shown to others.">
            <Input />
          </Field>
          <Field label="City" error="Pick one.">
            <Select placeholder="Choose a city">
              <option value="seoul">Seoul</option>
              <option value="busan">Busan</option>
            </Select>
          </Field>
          <Checkbox>Remember me</Checkbox>
          <Switch>Notifications</Switch>

          <Tooltip content="Why we ask">
            <Button type="button" variant="ghost">
              Help
            </Button>
          </Tooltip>
          <Popover title="Share profile" content={<Button type="button">Copy link</Button>}>
            <Button type="button" variant="secondary">
              Share
            </Button>
          </Popover>
          <Button type="submit">Save</Button>
        </form>

        <Table caption="Recent activity">
          <TableHead>
            <TableRow>
              <TableHeader>Event</TableHeader>
              <TableHeader numeric>Count</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableHeader scope="row">Sign-ins</TableHeader>
              <TableCell numeric>12</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </main>
    </ToastProvider>
  );
}

describe('components together', () => {
  it('have no accessibility violations on one page', async () => {
    const { container } = render(<Page />);

    await expectNoA11yViolations(container);
  });

  it('keep every id unique', () => {
    const { container } = render(<Page />);

    const ids = [...container.querySelectorAll('[id]')].map((element) => element.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('are visited by Tab in reading order, with nothing hidden in between', async () => {
    const user = userEvent.setup();
    render(<Page />);

    // The closed popover, the tooltip and the empty toast regions must add no stops.
    const inOrder = [
      screen.getByRole('textbox', { name: 'Name' }),
      screen.getByRole('combobox', { name: 'City' }),
      screen.getByRole('checkbox', { name: 'Remember me' }),
      screen.getByRole('switch', { name: 'Notifications' }),
      screen.getByRole('button', { name: 'Help' }),
      screen.getByRole('button', { name: 'Share' }),
      screen.getByRole('button', { name: 'Save' }),
    ];

    for (const element of inOrder) {
      await user.tab();
      expect(element).toHaveFocus();
    }
  });
});
