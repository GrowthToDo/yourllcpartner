// Delaware figures and arithmetic, checked 12 December 2026.
// LLC: 6 Del. C. §18-1107. Corporations: 8 Del. C. §503 and https://corp.delaware.gov/frtaxcalc/

export const LLC_TAX = 400;
export const SERIES_TAX = 100;
export const REPORT_FEE = 50;
export const MAX_TAX = 200000;
export const ASM_MIN = 175;
export const APVC_MIN = 400;

// shares: authorised shares in the class. par: par value in US dollars, '0' for no-par stock.
export interface ShareClass { shares: number; par: string }

// Exact decimal arithmetic: every amount is held in units of 0.0000000001 (10 decimal places).
const UNIT = 10n ** 10n;
const MILLION = 1000000n * UNIT;

export const toUnits = (s: string): bigint => {
  const [int, dec = ''] = s.split('.');
  return BigInt(int || '0') * UNIT + BigInt(dec.padEnd(10, '0').slice(0, 10));
};
const divRound = (a: bigint, b: bigint) => (a * 2n + b) / (b * 2n);
const divUp = (a: bigint, b: bigint) => (a + b - 1n) / b;
const toDollars = (units: bigint) => Number(units / (UNIT / 100n)) / 100;

// $175 up to 5,000 shares, $250 up to 10,000, then $85 for each further 10,000 or part. No cap applied here.
const shareSchedule = (shares: number) =>
  shares <= 5000 ? 175 : shares <= 10000 ? 250 : 250 + 85 * Math.ceil((shares - 10000) / 10000);

export const authorizedSharesTax = (shares: number) => Math.min(shareSchedule(shares), MAX_TAX);

export function assumedParTax(classes: ShareClass[], issued: number, assets: string) {
  // Step 1: total gross assets / total issued shares, to 6 decimal places.
  const quotient = divRound(toUnits(assets) * 1000000n, BigInt(issued) * UNIT); // millionths of a dollar
  const assumedPar = quotient * (UNIT / 1000000n);
  let capital = 0n;
  let noPar = 0;
  const lines: { n: number; shares: number; value: number; usedPar: boolean; amount: number }[] = [];
  classes.forEach((c, i) => {
    const par = toUnits(c.par);
    if (par === 0n) { noPar += c.shares; return; }
    const value = par > assumedPar ? par : assumedPar;
    capital += BigInt(c.shares) * value;
    lines.push({ n: i + 1, shares: c.shares, value: Number(value) / Number(UNIT), usedPar: par > assumedPar, amount: toDollars(BigInt(c.shares) * value) });
  });
  // $400 per $1,000,000. Over $1,000,000 round up to the next million, under it take the proportion.
  let parTax = 0;
  if (capital >= MILLION) parTax = Number(divUp(capital, MILLION)) * 400;
  else parTax = Number(divRound(capital * 40000n, MILLION)) / 100;
  // No-par stock: valued at $100 a share and taxed on the statute's own scale (§503(a)(2)).
  // That scale steps at the same share counts as the authorized shares method.
  const noParTax = noPar ? shareSchedule(noPar) : 0;
  const tax = Math.min(Math.max(parTax + noParTax, APVC_MIN), MAX_TAX);
  return { tax, assumedPar: Number(quotient) / 1e6, capital: toDollars(capital), noPar, lines, parTax, noParTax };
}

export function franchiseTax(classes: ShareClass[], issued?: number, assets?: string) {
  const authorized = classes.reduce((n, c) => n + c.shares, 0);
  const asm = authorizedSharesTax(authorized);
  const apvc = issued && assets !== undefined ? assumedParTax(classes, issued, assets) : null;
  const tax = apvc ? Math.min(asm, apvc.tax) : asm;
  return { authorized, asm, apvc, tax, total: tax + REPORT_FEE };
}

export const llcTax = (series: number) => LLC_TAX + SERIES_TAX * series;

const num = (n: number, dp = 10) => n.toLocaleString('en-US', { maximumFractionDigits: dp });
export const usd = (n: number, dp = Number.isInteger(n) ? 0 : 2) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: Math.max(dp, 2) });

// The working for the authorized shares method, one line per step.
export function authorizedWorking(shares: number): string[] {
  const steps = [`Total authorized shares, all classes: ${num(shares)}.`];
  if (shares <= 5000) steps.push('5,000 shares or fewer: $175.');
  else if (shares <= 10000) steps.push('5,001 to 10,000 shares: $250.');
  else {
    const blocks = Math.ceil((shares - 10000) / 10000);
    steps.push('First 10,000 shares: $250.');
    steps.push(`Remaining ${num(shares - 10000)} shares: ${num(blocks)} block(s) of 10,000 or part, at $85 each = ${usd(85 * blocks)}.`);
    steps.push(`$250 + ${usd(85 * blocks)} = ${usd(250 + 85 * blocks)}.`);
  }
  if (shareSchedule(shares) > MAX_TAX) steps.push('Above the maximum, so the tax is $200,000.');
  return steps;
}

// The working for the assumed par value capital method.
export function assumedParWorking(r: ReturnType<typeof assumedParTax>, issued: number, assets: string): string[] {
  const par = usd(r.assumedPar, 6);
  const steps = [`Assumed par: ${usd(Number(assets))} gross assets / ${num(issued)} issued shares = ${par}.`];
  for (const l of r.lines) {
    steps.push(`Class ${l.n}: ${num(l.shares)} authorized shares x $${num(l.value)} (${l.usedPar ? 'its par value, which is higher than the assumed par' : 'the assumed par'}) = ${usd(l.amount)}.`);
  }
  if (r.lines.length) {
    steps.push(`Assumed par value capital: ${usd(r.capital)}.`);
    steps.push(r.capital >= 1000000
      ? `Round up to ${num(Math.ceil(r.parTax / 400))} million x $400 = ${usd(r.parTax)}.`
      : `Under $1,000,000, so take the proportion: ${usd(r.capital)} / $1,000,000 x $400 = ${usd(r.parTax)}.`);
  }
  if (r.noPar) steps.push(`No-par stock: ${num(r.noPar)} shares x $100 = ${usd(r.noPar * 100)} assumed no-par capital, taxed on its own scale = ${usd(r.noParTax)}.`);
  const sum = r.parTax + r.noParTax;
  if (sum < APVC_MIN) steps.push('Below the minimum for this method, so the tax is $400.');
  else if (sum > MAX_TAX) steps.push('Above the maximum, so the tax is $200,000.');
  else if (r.noParTax && r.lines.length) steps.push(`${usd(r.parTax)} + ${usd(r.noParTax)} = ${usd(sum)}.`);
  return steps;
}
