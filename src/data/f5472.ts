// Line numbers as printed on Form 5472 (Rev. December 2026), checked 12 December 2026:
// https://www.irs.gov/pub/irs-pdf/f5472.pdf
// "Received" and "paid" are from the side of the reporting LLC.
export const F5472_PDF: [string, string] = ['IRS Form 5472 (Rev. December 2026)', 'https://www.irs.gov/pub/irs-pdf/f5472.pdf'];

export const PART_IV: [string, string, string][] = [
  ['Goods held for sale (inventory)', '9', '23'],
  ['Other physical property', '10', '24'],
  ['Platform contribution payments', '11', '25'],
  ['Cost sharing payments', '12', '26'],
  ['Rent', '13a', '27a'],
  ['Royalties', '13b', '27b'],
  ['Intellectual property (sale, lease, licence)', '14', '28'],
  ['Technical, managerial and similar services', '15', '29'],
  ['Commissions', '16', '30'],
  ['Loans (borrowed by the LLC / lent by the LLC)', '17', '31'],
  ['Interest', '18', '32'],
  ['Insurance and reinsurance premiums', '19', '33'],
  ['Loan guarantee fees', '20', '34'],
  ['Other amounts', '21', '35'],
  ['Total', '22', '36'],
];

export interface Row { label: string; where?: string; rule: string }

/** Plain-text list the user can hand to a preparer. */
export function preparerSummary(likely: Row[], ask: Row[]): string {
  const block = (title: string, rows: Row[]) =>
    rows.length
      ? ['', title, ...rows.flatMap((r, i) => [
          `${i + 1}. ${r.label}`,
          ...(r.where ? [`   On the form: ${r.where}`] : []),
          `   Rule: ${r.rule}`,
          '   Who with, dates, US dollar amount: ',
        ])]
      : [];
  return [
    'Form 5472 transaction list for my preparer',
    'First screen only, not tax advice. From yourllcpartner.com',
    'Tax year: ',
    'Line numbers: Form 5472 (Rev. December 2026). "Received" and "paid" mean by the LLC.',
    ...block('LIKELY REPORTABLE', likely),
    ...block('PLEASE CHECK', ask),
    '',
    'A separate Form 5472 is filed for each related party. An item I did not tick is not confirmed as absent.',
  ].join('\n');
}
