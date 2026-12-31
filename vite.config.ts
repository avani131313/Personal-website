import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* Link previews need the full address of the picture. Vercel provides the address when it builds. */
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '';

export default defineConfig({
  plugins: [react(), { name: 'link-preview', transformIndexHtml: (page) => page.replaceAll('SITE_ADDRESS', site) }],
});
