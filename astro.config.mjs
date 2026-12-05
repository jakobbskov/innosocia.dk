import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Temporary public release: keep the previous workspace source intact,
// but do not build or copy its routes and public modules.
export default defineConfig({
  site: 'https://innosocia.dk',
  srcDir: './landing/src',
  publicDir: './landing/public',
  integrations: [sitemap()]
});
