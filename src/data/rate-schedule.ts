// Pure logic for the exchange rate converter and the schedule builder. No DOM.

/**
 * A typed amount as a plain decimal string ("1234.56"), or null.
 * Dot decimals first: 2500, 2,500.75, 1,00,000 (a comma group never starts with a lone 0).
 * Then comma decimals (D-66): 1234,56 and 1.234,56. "1,234" stays one thousand two hundred and thirty-four.
 */
export function normalizeAmount(raw: string): string | null {
  const s = raw.trim();
  if (/^((\d+|[1-9]\d{0,2}(,\d{2,3})*,\d{3})(\.\d*)?|\.\d+)$/.test(s)) {
    const t = s.replace(/,/g, '');
    return t.startsWith('.') ? '0' + t : t.replace(/\.$/, '');
  }
  if (/^(\d+|[1-9]\d{0,2}(\.\d{3})+),\d+$/.test(s)) return s.replace(/\./g, '').replace(',', '.');
  return null;
}

/** The typed amount as a number, NaN when it is not a number we accept (see normalizeAmount). */
export function parseAmount(raw: string): number {
  const t = normalizeAmount(raw);
  return t === null ? NaN : Number(t);
}

export interface Line { description: string; amount: number }

/** One item per line, amount last: "Capital contribution 250,000", or two spreadsheet cells. */
export function parseLines(text: string): { lines: Line[]; bad: number[] } {
  const lines: Line[] = [];
  const bad: number[] = [];
  text.split(/\r?\n/).forEach((row, i) => {
    if (!row.trim()) return;
    let description = '';
    let last = '';
    if (row.includes('\t')) {
      const cells = row.split('\t').map((c) => c.trim()).filter(Boolean);
      last = cells.pop() ?? '';
      description = cells.join(' ');
    } else {
      const m = /^(?:(.*)[\s;|])?([^\s;|]+)$/.exec(row.trim());
      description = m?.[1] ?? '';
      last = m?.[2] ?? '';
    }
    const amount = parseAmount(last);
    // "1, 000" would otherwise read as zero.
    if (Number.isNaN(amount) || /^0\d/.test(last)) bad.push(i + 1);
    else lines.push({ description: description.replace(/[\s,;:|-]+$/, ''), amount });
  });
  return { lines, bad };
}

/** Foreign currency per 1 U.S. dollar, so divide. Rounded to cents so that a total adds up. */
export const toUsd = (amount: number, rate: number) => Math.round((amount / rate + Number.EPSILON) * 100) / 100;

export const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
