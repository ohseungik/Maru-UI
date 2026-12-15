'use client';

// A Client Component of the app itself, for what needs state or handlers: it opens a Dialog and
// shows a toast. The library's components work the same in both kinds of file.
import { Button, Dialog, Stack, Tooltip, useToast } from '@ohseungik/maru-ui';
import { useState } from 'react';

export function ClientDemo() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  return (
    <Stack direction="horizontal" gap={3} wrap>
      <Button onClick={() => toast({ title: 'Saved', tone: 'success' })}>Show toast</Button>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open dialog
      </Button>
      <Tooltip content="Opens in the top layer">
        <Button variant="ghost">Hover or focus me</Button>
      </Tooltip>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Hello from a dialog"
        description="It is a native dialog, so Esc and focus trapping come from the browser."
        actions={<Button onClick={() => setOpen(false)}>Close</Button>}
      >
        <p>Nothing here needed a wrapper.</p>
      </Dialog>
    </Stack>
  );
}
