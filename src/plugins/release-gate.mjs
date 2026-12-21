// After the build: turn links to not-yet-released guides into plain text, in every page and script
// (Markdown, Astro pages, strings built in client scripts). Also write /build.txt with the deployed
// commit, so the release workflow and a person can see which commit is live.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hiddenPaths, pointsAt } from '../data/release.mjs';

const ANCHOR = /<a\b[^>]*?\shref=(\\?["'])([^"'\\]*)\1[^>]*>([\s\S]*?)<\/a>/g;

// A sentence that only points to a guide is wrapped in <span data-needs="/resources/slug/">.
// Until that guide is released, drop the whole sentence (and its paragraph, if nothing else is in it).
const NEEDS = /<p>\s*<span data-needs="([^"]*)">(?:(?!<\/span>)[\s\S])*<\/span>\s*<\/p>|[ \t]*<span data-needs="([^"]*)">(?:(?!<\/span>)[\s\S])*<\/span>/g;

export const drop = (text, paths) =>
  text.replace(NEEDS, (all, alone, inline) => (paths.includes(alone ?? inline) ? '' : all));

export const unlink = (text, paths) =>
  text.replace(ANCHOR, (all, _quote, href, inner) => (pointsAt(href, paths) ? inner : all));

export default function releaseGate() {
  return {
    name: 'release-gate',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        writeFileSync(join(out, 'build.txt'), `${process.env.COMMIT_REF ?? 'local'}\n`);
        const paths = hiddenPaths();
        if (!paths.length) return;
        for (const file of readdirSync(out, { recursive: true })) {
          if (!/\.(html|js)$/.test(file)) continue;
          const before = readFileSync(join(out, file), 'utf8');
          const after = unlink(drop(before, paths), paths);
          if (after !== before) writeFileSync(join(out, file), after);
        }
        logger.info(`not released yet: ${paths.join(' ')}`);
      },
    },
  };
}
