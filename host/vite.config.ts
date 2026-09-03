import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'host',
      remotes: {
        catalog: 'http://localhost:5001/assets/remoteEntry.js',
        cart: 'http://localhost:5002/assets/remoteEntry.js'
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
    port: 5000,
    strictPort: true,
    cors: true
  },
  preview: {
    port: 5000,
    strictPort: true,
    cors: true
  }
});
