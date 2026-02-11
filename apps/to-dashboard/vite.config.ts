import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { dashboardApiPlugin } from './server/vite-plugin.js';

export default defineConfig({
  plugins: [react(), dashboardApiPlugin()],
  server: {
    port: 5175,
    open: false,
  },
});
