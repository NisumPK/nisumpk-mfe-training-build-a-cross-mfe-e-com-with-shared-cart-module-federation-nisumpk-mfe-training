import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'cart',
      filename: 'remoteEntry.js',
      exposes: {
        './Cart': './src/components/Cart.tsx',
        './CartBadge': './src/components/CartBadge.tsx'
      },
      shared: ['react', 'react-dom', 'react-redux', '@reduxjs/toolkit']
    })
  ],
  resolve: {
    alias: {
      '@mfe/shared': path.resolve(__dirname, '../shared/src')
    }
  },
  build: {
    modulePreload: false,
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  },
  server: {
    port: 5002,
    strictPort: true,
    cors: true
  },
  preview: {
    port: 5002,
    strictPort: true,
    cors: true
  }
});
