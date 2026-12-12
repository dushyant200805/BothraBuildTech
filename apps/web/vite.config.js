import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      '@bothra/api-contracts': path.resolve(import.meta.dirname, '../../packages/shared/api-contracts/index.js'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/testSetup.js',
    include: ['src/**/*.test.{js,jsx}'],
    pool: 'threads',
  },
});
