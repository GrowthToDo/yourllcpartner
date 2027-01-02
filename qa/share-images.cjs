// Draws the 1200x630 share images in public/images/share/. Run again after a wording change:
//   node qa/share-images.cjs <playwright-path>
// No prices or dates here: an image stays in WhatsApp and LinkedIn caches after an offer ends.
const { chromium } = require(process.argv[2]);
const { readFileSync } = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const font = (f) => `data:font/woff2;base64,${readFileSync(path.join(root, 'node_modules/@fontsource-variable', f)).toString('base64')}`;
const SERIF = font('source-serif-4/files/source-serif-4-latin-wght-normal.woff2');
const SANS = font('manrope/files/manrope-latin-wght-normal.woff2');
const IMAGES = {
  default: ['US LLC tax filing for non-resident founders', 'Form 5472, Form 1065 and extensions'],
  'form-5472': ['Form 5472 filing for non-US LLC owners', 'We prepare it. You approve it. We fax it.'],
  'form-1065': ['Form 1065 for US LLCs with non-US partners', 'Partnership return and K-1s for simple cases'],
  pricing: ['Form 5472 and Form 1065 filing prices', 'Clear prices before you pay'],
  tools: ['Free tools for non-US owners of US LLCs', 'No sign-up. What you enter stays in your browser.'],
  guides: ['Plain guides to US LLC tax filing', 'With the official source for every rule'],
  india: ['Own a US LLC and live in India?', 'What to file with the IRS, and when'],
  canada: ['Own a US LLC and live in Canada?', 'What to file with the IRS, and when'],
  uk: ['Own a US LLC and live in the UK?', 'What to file with the IRS, and when'],
  spain: ['Own a US LLC and live in Spain?', 'What to file with the IRS, and when'],
  uae: ['Own a US LLC and live in the UAE?', 'What to file with the IRS, and when'],
};
const page = ([h, s]) => `<style>
@font-face{font-family:S;src:url(${SERIF});font-weight:200 900}@font-face{font-family:M;src:url(${SANS});font-weight:200 800}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#0a1930;color:#fff;padding:72px 80px;display:flex;flex-direction:column;border-bottom:14px solid #e8b04b}
.l{display:flex;align-items:center;gap:20px;font:700 38px S}.l i{font-style:normal;color:#e8b04b}
h1{font:600 78px/1.1 S;letter-spacing:-.01em;margin-top:auto;max-width:1000px;text-wrap:balance}p{font:600 32px/1.4 M;color:#b9c5da;margin:26px 0 auto}
.u{font:700 26px M;color:#e8b04b;margin:0}</style>
<div class="l"><svg viewBox="0 0 32 32" width="60" height="60"><rect width="32" height="32" rx="7" fill="#1e3a5f"/><path d="M8 17l5 5 11-12" fill="none" stroke="#e8b04b" stroke-width="4"/></svg><span>Your LLC Partner<i>.</i></span></div>
<h1>${h}</h1><p>${s}</p><div class="u">yourllcpartner.com</div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [k, v] of Object.entries(IMAGES)) {
    await p.setContent(page(v));
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(root, `public/images/share/${k}.png`) });
  }
  await b.close();
})();
