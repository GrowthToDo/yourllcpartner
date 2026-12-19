// Usage: node design-check.cjs <playwright-path> <url> [outdir]
// Reports layout defects a quick screenshot misses. Exit 1 if any found.
const { chromium } = require(process.argv[2]);
const arg = process.argv[3];
const URLS = arg.startsWith('@') ? require('fs').readFileSync(arg.slice(1), 'utf8').split(/\r?\n/).filter(Boolean) : [arg];
const MULTI = URLS.length > 1;
const out = process.argv[4] || '.';
const WIDTHS = [1440, 1024, 768, 390, 320];
(async () => {
  const b = await chromium.launch();
  let total = 0;
  for (const url of URLS) for (const w of WIDTHS) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.goto(url); await p.waitForLoadState('networkidle');
    await p.addStyleTag({ content: '.cookie,#cookie,[class*=cookie],[class*=chat]{display:none!important}' });
    const issues = await p.evaluate((w) => {
      const r = [];
      const vis = (e) => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0; };
      const name = (e) => (e.closest('header,footer,.cta,.site-foot,.site-head,[class*=consent],[class*=banner]') ? '[site-wide] ' : '') + (e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : '') + ' "' + (e.textContent || '').trim().slice(0, 30) + '"');
      const de = document.documentElement;
      if (de.scrollWidth > de.clientWidth) r.push(`page scrolls sideways (${de.scrollWidth}>${de.clientWidth})`);
      document.querySelectorAll('main *, body > *:not(script):not(style)').forEach((e) => {
        if (!vis(e) || e.matches('a.skip,input.hp') || e.closest('[aria-hidden=true]')) return;
        let sc = false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll') { sc = true; break; } }
        if (sc) return;
        const b = e.getBoundingClientRect();
        if (b.left < -500) return; // screen-reader-only content
        if (b.right > de.clientWidth + 1 || b.left < -1) r.push('off-screen: ' + name(e));
        const par = e.parentElement; if (par && par !== document.body && vis(par) && getComputedStyle(par).display !== 'contents') {
          const pb = par.getBoundingClientRect(); if (b.right > pb.right + 1 && getComputedStyle(par).overflowX === 'visible' && b.width < pb.width + 400) r.push('spills out of parent: ' + name(e));
        }
        const s = getComputedStyle(e);
        if ((s.overflowX === 'hidden') && e.scrollWidth > e.clientWidth + 1 && e.children.length) r.push('clipped content: ' + name(e));
      });
      // links broken across lines
      document.querySelectorAll('main a').forEach((a) => { if (!vis(a)) return; const t = a.textContent.trim(); if (t.split(/\s+/).length > 1 && a.getClientRects().length > 1 && !a.closest('p,li,dd,td') && (a.parentElement.textContent.trim() === t || a.classList.length)) r.push('link wraps onto 2 lines: ' + name(a)); else if (!/^https?:/.test(t) && !a.closest('p,li,dd,td') && t.split(/\s+/).length <= 2 && a.getClientRects().length > 1) r.push('short link split across lines: ' + name(a)); });
      // widows: last line of a paragraph is one short word
      document.querySelectorAll('main p, main li, main dd, main h1, main h2, main h3').forEach((e) => {
        if (!vis(e)) return; const rg = document.createRange(); rg.selectNodeContents(e); const rs = [...rg.getClientRects()].filter((x) => x.width > 2);
        if (!rs.length) return; const tops = [...new Set(rs.map((x) => Math.round(x.top / 4)))]; if (tops.length < 2) return;
        const last = rs.filter((x) => Math.round(x.top / 4) === tops[tops.length - 1]); const lw = last.reduce((a, x) => a + x.width, 0), bw = e.getBoundingClientRect().width;
        const la = e.querySelector('a:last-of-type'); if (la && /^https?:/.test(la.textContent.trim())) return;
        if (lw < Math.min(45, bw * 0.1)) r.push('widow (one short word on last line): ' + name(e));
      });
      // tap targets on touch widths
      if (w <= 768) document.querySelectorAll('a,button').forEach((a) => { if (!vis(a) || a.matches('a.skip') || a.closest('p,li,dd,td') && a.tagName === 'A' && !a.classList.length && a.parentElement.textContent.trim() !== a.textContent.trim()) return; const b = a.getBoundingClientRect(); const btn = a.matches('button,.btn'); if (btn ? (b.height < 40 || b.width < 40) : (b.height < 24 || b.width < 24)) r.push(`tap target ${Math.round(b.width)}x${Math.round(b.height)}: ` + name(a)); });
      // images
      document.querySelectorAll('img').forEach((i) => { if (!vis(i)) return; if (!i.hasAttribute('alt')) r.push('img missing alt: ' + i.src.slice(-30)); if (i.complete && i.naturalWidth && i.naturalWidth < i.getBoundingClientRect().width * 0.9) r.push(`img blurry (${i.naturalWidth}px shown at ${Math.round(i.getBoundingClientRect().width)}): ` + i.src.slice(-30)); });
      // heading order
      let prev = 0; document.querySelectorAll('main h1,main h2,main h3,main h4').forEach((h) => { const l = +h.tagName[1]; if (prev && l > prev + 1) r.push(`heading skips h${prev}→h${l}: ` + name(h)); prev = l; });
      // contrast
      const lum = (c) => { const [R, G, B] = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * R + .7152 * G + .0722 * B; };
      const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
      const bgOf = (e) => { for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > .9)) return c; } return [255, 255, 255]; };
      document.querySelectorAll('main p,main li,main dt,main dd,main h1,main h2,main h3,main a,main span,main em,main strong').forEach((e) => { if (!vis(e) || !e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; const fg = rgb(getComputedStyle(e).color), bg = bgOf(e); const L1 = lum(fg), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); const fs = parseFloat(getComputedStyle(e).fontSize), big = fs >= 24 || (fs >= 18.66 && +getComputedStyle(e).fontWeight >= 700); if (cr < (big ? 3 : 4.5)) r.push(`low contrast ${cr.toFixed(1)}: ` + name(e)); });
      return [...new Set(r)];
    }, w);
    if (!MULTI) await p.screenshot({ path: `${out}/check-${w}.png`, fullPage: true });
    const pageIssues = MULTI ? issues.filter((i) => !i.startsWith('[site-wide]')) : issues;
    if (MULTI) { if (pageIssues.length) { console.log(`${url} @${w}px`); pageIssues.forEach((i) => console.log('  - ' + i)); } total += pageIssues.length; await p.close(); continue; }
    console.log(`\n== ${w}px: ${issues.length ? issues.length + ' issue(s)' : 'clean'}`); issues.forEach((i) => console.log('  - ' + i)); total += issues.length;
    await p.close();
  }
  await b.close(); process.exit(total ? 1 : 0);
})();
