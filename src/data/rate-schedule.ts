// Pure logic for the exchange rate converter and the schedule builder. No DOM.

/** Plain digits or grouped digits (1,000,000 or 1,00,000). A decimal comma is rejected, not guessed. */
export function parseAmount(raw: string): number {
  const s = raw.trim();
  if (!/^((\d+|\d{1,3}(,\d{2,3})*,\d{3})(\.\d*)?|\.\d+)$/.test(s)) return NaN;
  return Number(s.replace(/,/g, ''));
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
