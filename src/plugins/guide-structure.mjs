// Build-time hast plugin for the guides (src/content/resources/*.md only).
// Design review 2026-12-19 (research/design-review-2026-12-19.md), items D-06, D-38, D-40, D-41, D-42.
// It changes structure and classes only. It never changes wording.
//
// - D-41: the first paragraph (the short answer) is wrapped in <div class="answer">.
// - D-41: a bold-only paragraph right above a table becomes that table's <caption>.
// - D-41: the italic "We are not affiliated..." paragraph is taken out and handed to the
//   page template (frontmatter `disclaimerHtml`), which shows it as a plain small notice.
// - D-40: the "Sources and dates" section is taken out and handed to the template
//   (frontmatter `sourceNotesHtml`), which merges it into the one sources block.
//   Links whose text is the raw URL get the domain as text instead (same href).
// - D-06: the closing "ask us" section is taken out and handed to the template
//   (frontmatter `closingHtml`), which shows it as a CTA block with a WhatsApp button.
// - D-42: money-only columns get class "num"; bold "total" rows get class "total";
//   "Who files it" cells get class "who-we" or "who-you".
// - D-38: "Questions 1 to 7" in the FAQ guide's table link to those questions.

import Slugger from 'github-slugger';

const CLOSING = /^(want a second pair of eyes|want a person to look|want us to fill it in|ask us$|talk to us$|next step$|now ask us$|not sure which one is yours|our scope$)/i;
const SOURCES = /^sources and dates$/i;

const isEl = (n, tag) => n && n.type === 'element' && (!tag || n.tagName === tag);
const isBlank = (n) => n && n.type === 'text' && !n.value.trim();
const rawText = (n) => (n.type === 'text' ? n.value : (n.children || []).map(rawText).join(''));
const text = (n) => rawText(n).replace(/\s+/g, ' ').trim();
const elKids = (n) => (n.children || []).filter((c) => c.type === 'element');

function clone(n) {
  const out = { ...n };
  if (n.properties) out.properties = { ...n.properties, ...(n.properties.className && { className: [...n.properties.className] }) };
  if (n.children) out.children = n.children.map(clone);
  return out;
}
const addClass = (n, c) => { n.properties = { ...(n.properties || {}), className: [...(n.properties?.className || []), c] }; };
const el = (tagName, className, children) => ({ type: 'element', tagName, properties: className ? { className: [className] } : {}, children });

// Small hast serializer for the extracted parts (elements, text, raw).
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (k) => (k === 'className' ? 'class' : k === 'htmlFor' ? 'for' : k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()));
const VOID = new Set(['br', 'hr', 'img', 'input', 'wbr']);
function html(n) {
  if (Array.isArray(n)) return n.map(html).join('');
  if (n.type === 'text') return esc(n.value);
  if (n.type === 'raw') return n.value;
  if (n.type !== 'element') return '';
  const props = Object.entries(n.properties || {})
    .filter(([, v]) => v !== false && v != null)
    .map(([k, v]) => (v === true ? ` ${attr(k)}` : ` ${attr(k)}="${esc(Array.isArray(v) ? v.join(' ') : v).replace(/"/g, '&quot;')}"`))
    .join('');
  return `<${n.tagName}${props}>${VOID.has(n.tagName) ? '' : html(n.children || [])}${VOID.has(n.tagName) ? '' : `</${n.tagName}>`}`;
}

// Raw-URL link text becomes the domain (the href stays).
function shortenRawLinks(n) {
  if (isEl(n, 'a')) {
    const href = String(n.properties?.href || '');
    if (/^https?:\/\//.test(href) && text(n) === href) {
      n.children = [{ type: 'text', value: new URL(href).hostname.replace(/^www\./, '') }];
      addClass(n, 'src-chip');
    }
    return;
  }
  (n.children || []).forEach(shortenRawLinks);
}

const MONEY = /^(US)?\$[\d,]+(\.\d+)?( each)?$/;
function styleTable(t) {
  const groups = elKids(t).filter((c) => ['thead', 'tbody'].includes(c.tagName));
  const head = groups.find((g) => g.tagName === 'thead');
  const body = groups.find((g) => g.tagName === 'tbody');
  if (!head || !body) return;
  const headCells = elKids(elKids(head)[0] || {});
  const rows = elKids(body).filter((r) => isEl(r, 'tr'));
  headCells.forEach((h, i) => {
    const cells = rows.map((r) => elKids(r)[i]).filter(Boolean);
    if (cells.length && cells.every((c) => MONEY.test(text(c)))) {
      addClass(h, 'num');
      cells.forEach((c) => addClass(c, 'num'));
    }
    if (/^who files it$/i.test(text(h))) {
      for (const c of cells) {
        const s = text(c);
        if (/^We file it/.test(s)) addClass(c, 'who-we');
        else if (/We do not/.test(s)) addClass(c, 'who-you');
      }
    }
  });
  for (const r of rows) {
    const first = elKids(r)[0];
    const only = first && elKids(first);
    if (only?.length === 1 && isEl(only[0], 'strong') && /total/i.test(text(first))) addClass(r, 'total');
  }
}

// FAQ table: "Questions 1 to 7" -> each number links to its question (h3 "1. ...").
function linkQuestions(t, qIds) {
  const walk = (n) => {
    if (!n.children) return;
    n.children = n.children.flatMap((c) => {
      if (c.type !== 'text' || !/^Questions? \d/.test(c.value.trim())) { walk(c); return [c]; }
      const parts = [];
      let last = 0;
      for (const m of c.value.matchAll(/\d+/g)) {
        const id = qIds.get(m[0]);
        if (!id) continue;
        parts.push({ type: 'text', value: c.value.slice(last, m.index) });
        parts.push({ type: 'element', tagName: 'a', properties: { href: `#${id}` }, children: [{ type: 'text', value: m[0] }] });
        last = m.index + m[0].length;
      }
      if (!parts.length) return [c];
      parts.push({ type: 'text', value: c.value.slice(last) });
      return parts;
    });
  };
  elKids(t).forEach(walk);
}

export default {
  name: 'guide-structure',
  after(root, ctx) {
    const file = ctx.fileURL ? decodeURIComponent(ctx.fileURL.pathname) : '';
    if (!/\/src\/content\/resources\/[^/]+\.md$/.test(file)) return;
    const fm = ctx.data.astro?.frontmatter;
    if (!fm) return;

    let kids = root.children.map(clone);
    const out = [];
    const closing = [];
    const notes = [];

    // Question ids, matching the ids the heading-ids step gives them later.
    const slugger = new Slugger();
    const qIds = new Map();
    for (const n of kids) {
      if (!isEl(n) || !/^h[1-6]$/.test(n.tagName)) continue;
      const id = slugger.slug(text(n));
      const m = n.tagName === 'h3' && text(n).match(/^(\d+)\.\s/);
      if (m) qIds.set(m[1], id);
    }

    let seenH2 = false;
    let answered = false;
    let mode = 'body'; // body | closing | sources
    for (let i = 0; i < kids.length; i++) {
      const n = kids[i];
      if (isEl(n, 'h2')) {
        seenH2 = true;
        const t = text(n);
        if (SOURCES.test(t)) { mode = 'sources'; continue; }
        if (CLOSING.test(t)) {
          mode = 'closing';
          n.properties = { ...(n.properties || {}), id: t.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-') };
          closing.push(n);
          continue;
        }
        mode = 'body';
      }
      // Disclaimer: italic-only paragraph starting "We are not affiliated".
      if (isEl(n, 'p') && elKids(n).length === 1 && isEl(elKids(n)[0], 'em') && /^We are not affiliated/.test(text(n))
          && n.children.every((c) => c.type === 'element' || isBlank(c))) {
        fm.disclaimerHtml = html(elKids(n)[0].children);
        continue;
      }
      if (mode === 'sources') { if (!isBlank(n)) { shortenRawLinks(n); notes.push(n); } continue; }
      if (mode === 'closing') { if (!isBlank(n)) closing.push(n); continue; }

      // Short answer: first paragraph before any h2 (plus a list right after it).
      if (!seenH2 && !answered && isEl(n, 'p')) {
        answered = true;
        const box = el('div', 'answer', [n]);
        let j = i + 1;
        while (isBlank(kids[j])) j++;
        if (isEl(kids[j], 'ol') || isEl(kids[j], 'ul')) { box.children.push(kids[j]); i = j; }
        out.push(box);
        continue;
      }
      if (isEl(n)) answered = true;

      // Bold-only paragraph right above a table -> caption.
      if (isEl(n, 'p') && elKids(n).length === 1 && isEl(elKids(n)[0], 'strong') && n.children.every((c) => c.type === 'element' || isBlank(c))) {
        let j = i + 1;
        while (isBlank(kids[j])) j++;
        if (isEl(kids[j], 'table')) {
          kids[j].children.unshift(el('caption', null, elKids(n)[0].children));
          continue;
        }
      }
      if (isEl(n, 'table')) { styleTable(n); if (qIds.size) linkQuestions(n, qIds); }
      out.push(n);
    }

    if (closing.length) fm.closingHtml = html(closing);
    if (notes.length) fm.sourceNotesHtml = html(notes);
    ctx.replaceNode(root, { ...clone(root), children: out });
  },
};
