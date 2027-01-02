// Feed of released guides. Same filter as src/pages/resources/[slug].astro, so a scheduled guide
// enters the feed on the build that releases it, never earlier. Submit /rss.xml as a sitemap.
import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import { guidePath, isReleased } from '../data/release.mjs';
import { BRAND } from '../config';

export async function GET(context) {
  const posts = (await getCollection('resources', (p) => isReleased(p.data.published)))
    .sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
  return rss({
    title: `${BRAND} guides`,
    description: 'US tax filing guides for founders who own a US LLC from outside the United States.',
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.published,
      link: guidePath(p.id, p.data.section),
    })),
  });
}
