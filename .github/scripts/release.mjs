// Rebuild the site when a dated guide is due and not live. Run by .github/workflows/release.yml.
// A missed day repairs itself: every due guide is checked on every run.
import { execFileSync } from 'node:child_process';
import { posts, today } from '../../src/data/release.mjs';

const SITE = 'https://yourllcpartner.com';
const KEY = 'ffb2703caae2c6f34f00750a12e84ce2'; // public/<KEY>.txt
const force = process.env.FORCE === 'true';

const get = async (url) => {
  try {
    const r = await fetch(url, { headers: { 'cache-control': 'no-cache' } });
    return { status: r.status, text: await r.text() };
  } catch {
    return { status: 0, text: '' };
  }
};
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const down = async (urls) => {
  const out = [];
  for (const u of urls) if ((await get(u)).status !== 200) out.push(u);
  return out;
};

const due = posts().filter((p) => p.date <= today()).map((p) => `${SITE}/resources/${p.slug}/`);
const missing = await down(due);
console.log(`due: ${due.length}, not live: ${missing.length}${force ? ', forced' : ''}`);
missing.forEach((u) => console.log(`  ${u}`));
if (!missing.length && !force) process.exit(0);

git('-c', 'user.name=sathyahq', '-c', 'user.email=151454103+sathyahq@users.noreply.github.com',
  'commit', '--allow-empty', '-m', 'Rebuild for scheduled guides');
git('push', 'origin', 'HEAD:main');
const sha = git('rev-parse', 'HEAD');
console.log(`pushed ${sha}`);

let waiting = missing;
let built = false;
for (let i = 0; i < 40; i++) {
  await new Promise((r) => setTimeout(r, 30_000));
  built ||= (await get(`${SITE}/build.txt?${Date.now()}`)).text.trim() === sha;
  waiting = await down(waiting);
  // With nothing missing (forced run), the proof is the live build stamp.
  if (!waiting.length && (missing.length || built)) break;
}

const live = missing.filter((u) => !waiting.includes(u));
// A newly released guide must carry its own title and canonical address.
const unescape = (s) => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
for (const u of live) {
  const { text } = await get(u);
  const want = posts().find((p) => u.endsWith(`/${p.slug}/`)).title;
  const title = unescape(text.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const ok = title.startsWith(want) && text.includes(`<link rel="canonical" href="${u}">`);
  console.log(`${ok ? 'checked' : 'FAILED title or canonical'}: ${u}`);
  if (!ok) process.exitCode = 1;
}
if (live.length) {
  const r = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, urlList: live }),
  });
  console.log(`IndexNow ${r.status} for ${live.join(' ')}`);
  if (!r.ok) process.exitCode = 1;
}
if (waiting.length || (!missing.length && !built)) {
  console.error(`FAILED: the build of ${sha} is not live after 20 minutes. ${waiting.join(' ')}`);
  process.exitCode = 1;
} else console.log('live');
