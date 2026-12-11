import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      external: [
        '@smartspectra/node-sdk',
        '@smartspectra/node-sdk/main',
        '@smartspectra/node-sdk/preload',
        'koffi',
      ],
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});