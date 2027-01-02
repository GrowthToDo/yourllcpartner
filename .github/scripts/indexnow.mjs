// After a push to main goes live, send the changed pages to IndexNow (Bing and others).
// Run by .github/workflows/indexnow.yml. Only URLs in the live sitemap are sent, so a guide that is
// not released yet, or a deleted page, is never submitted. Scheduled releases ping in release.mjs.
import { execFileSync } from 'node:child_process';
import { posts } from '../../src/data/release.mjs';

const SITE = 'https://yourllcpartner.com';
const KEY = 'ffb2703caae2c6f34f00750a12e84ce2'; // public/<KEY>.txt
const { BEFORE, SHA } = process.env;

const get = async (url) => {
  try {
    const r = await fetch(url, { headers: { 'cache-control': 'no-cache' } });
    return { status: r.status, text: await r.text() };
  } catch {
    return { status: 0, text: '' };
  }
};
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

const zero = !BEFORE || /^0+$/.test(BEFORE);
const files = git('diff', '--name-only', zero ? `${SHA}~1` : BEFORE, SHA).split('\n').filter(Boolean);

// Wait for Netlify to publish this commit, or a later one that contains it (two quick merges).
const contains = (live) => {
  if (live === SHA) return true;
  if (!/^[0-9a-f]{7,40}$/.test(live)) return false;
  try {
    git('fetch', '-q', 'origin', 'main');
    execFileSync('git', ['merge-base', '--is-ancestor', SHA, live]);
    return true;
  } catch {
    return false;
  }
};
let built = false;
for (let i = 0; i < 40 && !built; i++) {
  await new Promise((r) => setTimeout(r, 30_000));
  built = contains((await get(`${SITE}/build.txt?${Date.now()}`)).text.trim());
}
if (!built) {
  // A later push replaces this build; that push sends its own URLs.
  console.log(`build ${SHA} not live after 20 minutes; nothing sent`);
  process.exit(0);
}

const index = (await get(`${SITE}/sitemap-0.xml`)).text;
const live = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const toPath = (f) => {
  let m;
  if ((m = f.match(/^src\/content\/resources\/(.+)\.md$/))) return posts().find((p) => p.slug === m[1])?.path ?? null;
  if ((m = f.match(/^src\/pages\/(.+)\.astro$/)) && !m[1].includes('[')) {
    const p = m[1].replace(/(^|\/)index$/, '');
    return p ? `/${p}/` : '/';
  }
  return null; // layouts, components, data: shared by many pages
};
const shared = files.some((f) => /^src\/(layouts|components|data|styles)\//.test(f));
const urls = shared
  ? live
  : [...new Set(files.map(toPath).filter(Boolean).map((p) => SITE + p))].filter((u) => live.includes(u));

console.log(`changed files: ${files.length}, URLs to send: ${urls.length}`);
urls.forEach((u) => console.log(`  ${u}`));
if (!urls.length) process.exit(0);
const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, urlList: urls }),
});
console.log(`IndexNow ${r.status}`);
if (!r.ok) process.exitCode = 1;
