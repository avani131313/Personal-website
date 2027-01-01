import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* Link previews need the full address of the picture. GitHub Pages and Vercel provide it when they build. */
const vercelAddress = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_ADDRESS || (vercelAddress ? 'https://' + vercelAddress : '');

/* GitHub Pages needs a real file for every address, such as clinicquick/index.html. */
const projectPages = readdirSync('src/content/projects')
  .filter((file) => file !== 'index.ts' && file !== '_template.ts')
  .map((file) => file.replace('.ts', ''));
const pages = ['quick', 'about', 'experience', 'projects', 'skills', 'certifications', ...projectPages];
let outputFolder = 'dist';

function makePages() {
  for (const page of pages) {
    mkdirSync(`${outputFolder}/${page}`, { recursive: true });
    copyFileSync(`${outputFolder}/index.html`, `${outputFolder}/${page}/index.html`);
  }
  copyFileSync(`${outputFolder}/index.html`, `${outputFolder}/404.html`);
}

export default defineConfig({
  plugins: [
    react(),
    { name: 'link-preview', transformIndexHtml: (page) => page.replaceAll('SITE_ADDRESS', site) },
    {
      name: 'page-for-every-address',
      apply: 'build',
      configResolved: (config) => { outputFolder = config.build.outDir; },
      closeBundle: makePages,
    },
  ],
});
