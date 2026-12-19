// Build-time hast plugin (Sätteri, Astro's Markdown processor) for Markdown tables.
// Tables with 3 or more columns get class "stack" and each body cell gets
// data-label="<its column header>", so CSS can show them as stacked rows on phones.
// Explicit ARIA roles keep table semantics when CSS changes the display type.
// Two-column tables are left untouched.

const MIN_COLS = 3;

const isEl = (n, tag) => n && n.type === 'element' && (!tag || n.tagName === tag);
const kids = (n, tag) => (n.children || []).filter((c) => isEl(c, tag));
const cellsOf = (tr) => (tr.children || []).filter((c) => isEl(c, 'th') || isEl(c, 'td'));
const rawText = (n) => (n.type === 'text' ? n.value : (n.children || []).map(rawText).join(''));
const text = (n) => rawText(n).replace(/\s+/g, ' ').trim();

// Plain, mutable copy of the visited subtree (the visitor hands us a read-only view).
function clone(n) {
  const out = { ...n };
  if (n.properties) out.properties = { ...n.properties, ...(n.properties.className && { className: [...n.properties.className] }) };
  if (n.children) out.children = n.children.map(clone);
  return out;
}

const setRole = (n, r) => { n.properties = { ...(n.properties || {}), role: r }; };

export function labelTable(source) {
  const head = kids(source, 'thead')[0];
  const headRow = head && kids(head, 'tr')[0];
  if (!headRow) return;
  const names = cellsOf(headRow).map(text);
  if (names.length < MIN_COLS) return;
  const table = clone(source);
  table.properties = { ...(table.properties || {}), className: [...(table.properties?.className || []), 'stack'] };
  setRole(table, 'table');
  for (const group of kids(table).filter((c) => ['thead', 'tbody', 'tfoot'].includes(c.tagName))) {
    setRole(group, 'rowgroup');
    for (const tr of kids(group, 'tr')) {
      setRole(tr, 'row');
      cellsOf(tr).forEach((cell, i) => {
        if (group.tagName === 'thead') return setRole(cell, 'columnheader');
        setRole(cell, cell.tagName === 'th' ? 'rowheader' : 'cell');
        if (names[i]) cell.properties.dataLabel = names[i];
      });
    }
  }
  return table;
}

export default {
  name: 'table-labels',
  element: { filter: ['table'], visit: (node) => labelTable(node) },
};
