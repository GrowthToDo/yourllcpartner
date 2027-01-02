import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tableLabels from './src/plugins/table-labels.mjs';
import guideStructure from './src/plugins/guide-structure.mjs';
import releaseGate from './src/plugins/release-gate.mjs';
import { readdirSync, readFileSync } from 'node:fs';

// lastmod for guides = the frontmatter `updated` date (the date official sources were last checked).
// Other pages: the date in `changed` below. Move a date only when the page's own content really changes.
const lastmod = new Map();
for (const f of readdirSync('./src/content/resources')) {
  if (!f.endsWith('.md')) continue;
  const m = readFileSync(`./src/content/resources/${f}`, 'utf8').match(/^updated:\s*"?(\d{4}-\d{2}-\d{2})/m);
  if (m) lastmod.set(`https://yourllcpartner.com/resources/${f.replace(/\.md$/, '')}/`, m[1]);
}
const changed = {
  '2026-12-12': ['security'],
  '2026-12-19': ['tools', 'tools/delaware-franchise-tax-calculator', 'us-llc-tax'],
  '2026-12-21': ['services'],
  '2026-12-23': ['about', 'how-we-review'],
  '2026-12-29': [
    '', 'resources', 'terms', 'us-llc-tax/canada', 'us-llc-tax/india', 'us-llc-tax/spain', 'us-llc-tax/uae', 'us-llc-tax/uk',
    'services/form-7004-extension', 'services/form-1065-filing', 'contact', 'pricing', 'about/team', 'privacy',
    'tools/do-i-need-to-file', 'tools/form-5472-reportable-transactions', 'tools/llc-tax-deadlines', 'tools/irs-exchange-rates',
  ],
  '2027-01-02': ['compare', 'alternatives', 'services/form-5472-filing'],
};
for (const [date, pages] of Object.entries(changed)) for (const page of pages) lastmod.set(`https://yourllcpartner.com/${page && `${page}/`}`, date);

export default defineConfig({
  site: 'https://yourllcpartner.com',
  trailingSlash: 'always',
  integrations: [
    releaseGate(),
    sitemap({
      serialize(item) {
        const d = lastmod.get(item.url);
        if (d) item.lastmod = new Date(d).toISOString();
        return item;
      },
    }),
  ],
  // Default Markdown processor (same defaults as Astro's), plus data-label on 3+ column tables
  // and the guide layout pass (src/plugins/guide-structure.mjs, guides only).
  markdown: { processor: satteri({ hastPlugins: [tableLabels, guideStructure] }) },
});
