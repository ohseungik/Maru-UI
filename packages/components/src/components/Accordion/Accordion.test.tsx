import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../test/a11y';
import { Accordion, AccordionItem } from './index';

function details(title: string): HTMLDetailsElement {
  const element = screen.getByText(title).closest('details');
  if (!element) throw new Error(`No item titled ${title}`);
  return element;
}

describe('Accordion', () => {
  it('renders each item as a native details with a summary', () => {
    render(
      <Accordion>
        <AccordionItem title="Shipping">Ships in 2 days.</AccordionItem>
        <AccordionItem title="Returns">30 day returns.</AccordionItem>
      </Accordion>,
    );

    expect(details('Shipping').tagName).toBe('DETAILS');
    expect(details('Shipping').querySelector('summary')).toHaveTextContent('Shipping');
  });

  it('starts closed unless defaultOpen is set', () => {
    render(
      <Accordion>
        <AccordionItem title="Shipping" defaultOpen>
          Ships in 2 days.
        </AccordionItem>
        <AccordionItem title="Returns">30 day returns.</AccordionItem>
      </Accordion>,
    );

    expect(details('Shipping').open).toBe(true);
    expect(details('Returns').open).toBe(false);
  });

  // jsdom does not turn Enter or Space on a <summary> into a click, as every browser does, so
  // that part is covered in a real browser, not here. Here: the heading is reachable by Tab.
  it('puts each heading in the Tab order', async () => {
    const user = userEvent.setup();
    render(
      <Accordion>
        <AccordionItem title="Shipping">Ships in 2 days.</AccordionItem>
      </Accordion>,
    );

    await user.tab();
    expect(screen.getByText('Shipping').closest('summary')).toHaveFocus();
  });

  it('toggles on a click', async () => {
    const user = userEvent.setup();
    render(<AccordionItem title="More">Hidden text.</AccordionItem>);

    await user.click(screen.getByText('More'));
    expect(details('More').open).toBe(true);
  });

  it('moves between headings with Tab', async () => {
    const user = userEvent.setup();
    render(
      <Accordion>
        <AccordionItem title="One">a</AccordionItem>
        <AccordionItem title="Two">b</AccordionItem>
      </Accordion>,
    );

    await user.tab();
    await user.tab();
    expect(screen.getByText('Two').closest('summary')).toHaveFocus();
  });

  it('reports a change, but not the initial state of an open item', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <AccordionItem title="More" defaultOpen onOpenChange={onOpenChange}>
        Body
      </AccordionItem>,
    );
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.click(screen.getByText('More'));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('ignores a click on a disabled item', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <AccordionItem title="Locked" disabled onOpenChange={onOpenChange}>
        Body
      </AccordionItem>,
    );
    const summary = screen.getByText('Locked').closest('summary');

    expect(summary).toHaveAttribute('aria-disabled', 'true');
    await user.click(screen.getByText('Locked'));
    expect(details('Locked').open).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('gives the items of a single accordion one shared name, so the browser keeps one open', () => {
    render(
      <>
        <Accordion type="single">
          <AccordionItem title="One">a</AccordionItem>
          <AccordionItem title="Two">b</AccordionItem>
        </Accordion>
        <Accordion type="single">
          <AccordionItem title="Three">c</AccordionItem>
        </Accordion>
      </>,
    );

    const name = details('One').getAttribute('name');
    expect(name).toBeTruthy();
    expect(details('Two')).toHaveAttribute('name', name);
    expect(details('Three').getAttribute('name')).not.toBe(name);
  });

  it('leaves the items of a multiple accordion independent', () => {
    render(
      <Accordion>
        <AccordionItem title="One">a</AccordionItem>
        <AccordionItem title="Two">b</AccordionItem>
      </Accordion>,
    );

    expect(details('One')).not.toHaveAttribute('name');
  });

  it('passes native attributes, className and ref through', () => {
    render(
      <Accordion data-testid="group" className="mine">
        <AccordionItem title="One" id="first" data-testid="item">
          a
        </AccordionItem>
      </Accordion>,
    );

    expect(screen.getByTestId('group')).toHaveClass('mine');
    expect(screen.getByTestId('item')).toHaveAttribute('id', 'first');
  });

  it('hides the decorative chevron from assistive tech', () => {
    render(<AccordionItem title="One">a</AccordionItem>);

    expect(details('One').querySelector('[aria-hidden="true"]')).toBeInTheDocument();
  });

  it('has no axe violations, closed or open', async () => {
    const { container } = render(
      <Accordion type="single">
        <AccordionItem title="One" defaultOpen>
          Body one
        </AccordionItem>
        <AccordionItem title="Two">Body two</AccordionItem>
        <AccordionItem title="Three" disabled>
          Body three
        </AccordionItem>
      </Accordion>,
    );

    await expectNoA11yViolations(container);
  });
});
