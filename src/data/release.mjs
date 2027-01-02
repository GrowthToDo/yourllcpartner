// Scheduled publishing. A guide whose `published` date is after today (UTC) is left out of the
// production build. Deploy previews and local dev show it. See .github/workflows/release.yml.
import { readdirSync, readFileSync } from 'node:fs';

export const today = () => new Date().toISOString().slice(0, 10);

/** `date` is a Date or a YYYY-MM-DD string. `context` is Netlify's CONTEXT. */
export const isReleased = (date, context = process.env.CONTEXT) =>
  context !== 'production' || new Date(date).toISOString().slice(0, 10) <= today();

/** Address of a guide. The file stays in src/content/resources/; `section` in the frontmatter sets the folder. */
export const guidePath = (slug, section = 'resources') => `/${section}/${slug}/`;

/** Every guide with its publish date and address, read from the frontmatter. Run from the repo root. */
export function posts(dir = './src/content/resources') {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const text = readFileSync(`${dir}/${f}`, 'utf8');
      // The browser title is `metaTitle` when a guide sets one, else `title`.
      const field = (k) => text.match(new RegExp(`^${k}:\\s*["']?(.*?)["']?\\s*$`, 'm'))?.[1];
      const title = field('metaTitle') ?? field('title');
      const date = text.match(/^published:\s*["']?(\d{4}-\d{2}-\d{2})/m)?.[1];
      if (!date) throw new Error(`${f}: no "published: YYYY-MM-DD" line`);
      const slug = f.slice(0, -3);
      return { slug, date, title, updated: field('updated'), path: guidePath(slug, field('section')) };
    });
}

/** Paths that must not be linked in this build. Empty outside production. */
export const hiddenPaths = () =>
  posts().filter((p) => !isReleased(p.date)).map((p) => p.path);

export const pointsAt = (href, paths) =>
  paths.includes(String(href).replace(/^https:\/\/yourllcpartner\.com/, '').split(/[?#]/)[0]);
