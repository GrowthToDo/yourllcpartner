import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tableLabels from './src/plugins/table-labels.mjs';
import guideStructure from './src/plugins/guide-structure.mjs';
import releaseGate from './src/plugins/release-gate.mjs';
import { readdirSync, readFileSync } from 'node:fs';

// lastmod for guides = the frontmatter `updated` date (the date official sources were last checked).
// Other pages get no lastmod: no honest per-page date exists for them.
const lastmod = new Map();
for (const f of readdirSync('./src/content/resources')) {
  if (!f.endsWith('.md')) continue;
  const m = readFileSync(`./src/content/resources/${f}`, 'utf8').match(/^updated:\s*"?(\d{4}-\d{2}-\d{2})/m);
  if (m) lastmod.set(`https://yourllcpartner.com/resources/${f.replace(/\.md$/, '')}/`, m[1]);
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
