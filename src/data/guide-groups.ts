// Guides grouped by the job a founder has in mind. Every guide sits in one group.
// Read by the Resources index (cards) and by each guide (breadcrumb topic level).
export const GROUPS: [string, string[]][] = [
  ['Start here', ['first-year-us-llc-filing', 'foreign-owned-llc-tax-faq', 'single-vs-multi-member-llc', 'form-5472-foreign-owned-llc', 'us-llc-tax-documents', 'ein-foreign-owned-llc']],
  ['Choosing help', ['hire-us-llc-tax-preparer', 'do-you-need-a-cpa-to-file-form-5472', 'form-5472-filing-cost', 'form-5472-filing-options', 'single-member-llc-tax-filing-services', 'multi-member-llc-tax-filing-services', 'who-files-form-5472-stripe-atlas-firstbase-doola']],
  ['Form 5472 filing', ['form-5472-instructions', 'form-5472-no-income', 'form-5472-reportable-transactions', 'pro-forma-1120', 'form-5472-deadline-extension', 'form-5472-penalty', 'file-form-5472-yourself']],
  ['Two or more owners, and your own return', ['single-member-llc-added-partner', 'form-1065-foreign-partners', 'form-1065-2026-changes', 'form-1065-line-by-line-foreign-partners', 'forms-8804-8805', 'form-1040-nr-llc-owner']],
  ['Dates and state fees', ['us-llc-compliance-calendar', 'delaware-llc-annual-tax']],
];

/** Address sections and their names (breadcrumbs, hubs). Guides in /resources/ also sit in a group above. */
export const SECTIONS = { resources: 'Resources', best: 'Best services', compare: 'Compare', alternatives: 'Alternatives', blog: 'Blog' };

export const groupSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The group a guide sits in, or null (guide then shows the Resources crumb only). */
export const groupOf = (id: string): { name: string; href: string } | null => {
  const g = GROUPS.find(([, ids]) => ids.includes(id));
  return g ? { name: g[0], href: `/resources/#${groupSlug(g[0])}` } : null;
};
