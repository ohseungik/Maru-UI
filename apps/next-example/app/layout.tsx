// Both stylesheets are imported once, here. Maru UI injects no styles from JavaScript.
import '@ohseungik/maru-tokens/css';
import '@ohseungik/maru-ui/styles.css';
import './globals.css';

import { ToastProvider } from '@ohseungik/maru-ui';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Maru UI in Next.js',
  description: 'Maru UI used from Server Components in the Next.js App Router.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Theme: follows the system by default. Put data-theme="light" or "dark" here to pin it.
    <html lang="en">
      <body>
        {/* A Server Component (this layout) renders a client component that wraps its children. */}
        <ToastProvider placement="top-end">{children}</ToastProvider>
      </body>
    </html>
  );
}
