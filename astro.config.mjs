import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import db from '@astrojs/db';
import netlify from '@astrojs/netlify';

export default defineConfig({
  site: 'https://manthanank.dev',
  output: 'server',
  integrations: [
    sitemap({
      customPages: ['https://manthanank.dev/series/mastering-angular/'],
      filter: (page) => !page.endsWith('/admin/') && !page.endsWith('/admin'),
    }),
    db(),
  ],
  vite: {
    build: {
      // Keep component module scripts as external /_astro/*.js files so ClientRouter
      // does not append data:application/javascript, stubs blocked by strict script-src CSP.
      assetsInlineLimit: (filePath) =>
        filePath.endsWith('.js') || filePath.endsWith('.mjs') ? false : undefined,
    },
  },
  adapter: netlify(),
});
