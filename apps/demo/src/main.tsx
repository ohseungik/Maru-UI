import '@ohseungik/maru-tokens/css';
import '@ohseungik/maru-ui/styles.css';
import './global.css';

import { ToastProvider } from '@ohseungik/maru-ui';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element.');

createRoot(root).render(
  <StrictMode>
    {/* Top right, so a toast does not cover the message field and the Send button. */}
    <ToastProvider placement="top-end">
      <App />
    </ToastProvider>
  </StrictMode>,
);
