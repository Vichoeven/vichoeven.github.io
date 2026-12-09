import { defineConfig } from 'astro/config';
import site from './src/data/site.json';

const filled = (v) => !String(v).startsWith('[');
const open = Object.entries(site).filter(([, v]) => !filled(v)).map(([k]) => k);
if (open.length) console.warn(`\n⚠ Still to fill in (src/data/site.json): ${open.join(', ')}\n`);
if (site.showPhotoPlaceholders) console.warn('⚠ Empty photo slots are visible (showPhotoPlaceholders in src/data/site.json)\n');

export default defineConfig({
  // Falls back to the URL env var (set in scripts/deploy.sh) until the domain is filled in.
  site: filled(site.domain) ? `https://${site.domain}` : process.env.URL || 'https://example.com',
  trailingSlash: 'always',
  compressHTML: true,
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
