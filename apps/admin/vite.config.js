import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  base: '/admin/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@bothra/api-contracts': path.resolve(import.meta.dirname, '../../packages/shared/api-contracts/index.js'),
    },
  },
  server: {
    port: 5174,
  },
});
