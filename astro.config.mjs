import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tableLabels from './src/plugins/table-labels.mjs';
import guideStructure from './src/plugins/guide-structure.mjs';
import releaseGate from './src/plugins/release-gate.mjs';
import { isReleased, posts } from './src/data/release.mjs';

// lastmod for guides = the frontmatter `updated` date (the date official sources were last checked).
// Other pages: the date in `changed` below. Move a date only when the page's own content really changes.
const lastmod = new Map();
for (const p of posts()) if (p.updated) lastmod.set(`https://yourllcpartner.com${p.path}`, p.updated);
const changed = {
  '2026-12-19': ['tools', 'tools/delaware-franchise-tax-calculator'],
  '2026-12-29': [
    'terms',
    'services/form-7004-extension', 'about/team', 'privacy',
    'tools/do-i-need-to-file', 'tools/llc-tax-deadlines', 'tools/irs-exchange-rates',
  ],
  '2027-01-02': ['services', 'compare', 'alternatives', 'resources', 'us-llc-tax/canada', 'us-llc-tax/india', 'us-llc-tax/spain', 'us-llc-tax/uae', 'us-llc-tax/uk', 'tools/form-5472-reportable-transactions', 'us-llc-tax', '', 'about', 'contact', 'how-we-review', 'pricing', 'security', 'services/form-5472-filing', 'services/form-1065-filing'],
};
for (const [date, pages] of Object.entries(changed)) for (const page of pages) lastmod.set(`https://yourllcpartner.com/${page && `${page}/`}`, date);
// A section page changes on the day a guide in that section is released.
for (const s of ['best', 'compare', 'alternatives', 'blog']) {
  const url = `https://yourllcpartner.com/${s}/`;
  const dates = posts().filter((p) => p.path.startsWith(`/${s}/`) && isReleased(p.date)).map((p) => p.date);
  lastmod.set(url, [lastmod.get(url) ?? '2027-01-02', ...dates].sort().at(-1));
}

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
