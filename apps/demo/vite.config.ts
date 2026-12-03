import { defineConfig } from 'vite';

// A relative base lets the same build run at any address: the site root in development and
// /Maru-UI/demo/ on GitHub Pages.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
