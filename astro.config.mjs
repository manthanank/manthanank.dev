import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import db from '@astrojs/db';
import netlify from '@astrojs/netlify';

export default defineConfig({
  site: 'https://manthanank.dev',
  output: 'server',
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/admin/') && !page.endsWith('/admin'),
    }),
    db(),
  ],
  adapter: netlify(),
});
