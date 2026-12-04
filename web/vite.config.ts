import { ismouFavicon } from '@ismou-workspace/ui/vite';
import { phosphorIcons } from '@ismou-workspace/ui/vite/phosphor-icons';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** The contact API in development; in production it serves this client itself. */
const CONTACT_API_URL = 'http://localhost:4100';

export default defineConfig({
  // Relative asset addresses: the server names the app's base path in `<base>`.
  base: './',
  plugins: [react(), tailwindcss(), ismouFavicon('contacts'), phosphorIcons()],
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': CONTACT_API_URL,
      '/.well-known': CONTACT_API_URL,
    },
  },
});
