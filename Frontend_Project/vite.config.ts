// eslint-disable-next-line @typescript-eslint/triple-slash-reference

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5165', // use HTTP endpoint matching backend launch profile
        changeOrigin: true,
        secure: false,
        ws: true
      }
    }
  }
});
