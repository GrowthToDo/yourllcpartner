// One record per country page under /us-llc-tax/. Each page reads its <title> and meta description
// from here, and the /us-llc-tax/ index lists the same records, so the two never drift apart.
export type Country = { slug: string; name: string; crumb: string; title: string; description: string };

export const countries: Country[] = [
  {
    slug: 'india',
    name: 'India',
    crumb: 'US LLC filing from India',
    title: 'US LLC Annual Tax Filing for Owners Living in India',
    description: 'Own a US LLC and live in India? We prepare and fax your yearly IRS forms. See the price, the 15 April 2027 date, and what your bank and CA may ask.',
  },
  {
    slug: 'canada',
    name: 'Canada',
    crumb: 'US LLC filing from Canada',
    title: 'Canadian With a US LLC: Form 5472, T1134 and the CRA',
    description: 'Own a US LLC from Canada? Form 5472 is due 15 April 2027 for one-owner LLCs. See what the CRA may ask and five questions for your accountant.',
  },
  {
    slug: 'uk',
    name: 'United Kingdom',
    crumb: 'US LLC filing from the UK',
    title: 'US LLC Tax Filing for UK Residents: Form 5472 and HMRC',
    description: 'UK resident with a US LLC? Form 5472 is due 15 April 2027 for single-owner LLCs. See what HMRC says today, what is only announced, and our price.',
  },
  {
    slug: 'spain',
    name: 'Spain',
    crumb: 'US LLC filing from Spain',
    title: 'US LLC Owner in Spain: Form 5472 and Modelo 720 Dates',
    description: "Live in Spain and own a US LLC? Form 5472 is due 15 April 2027. Spain's Modelo 720 may be due 31 March. See both dates and what to ask your adviser.",
  },
  {
    slug: 'uae',
    name: 'UAE',
    crumb: 'US LLC filing from the UAE',
    title: 'US LLC Owner in the UAE: Form 5472 and Corporate Tax Dates',
    description: 'Live in the UAE and own a US LLC? Form 5472 is due 15 April 2027. See when UAE Corporate Tax may apply, what to ask an adviser, and our price.',
  },
];

export const COUNTRY_INDEX = { name: 'US LLC tax by country', href: '/us-llc-tax/' };

export function country(slug: string) {
  const c = countries.find((x) => x.slug === slug)!;
  const path = `/us-llc-tax/${c.slug}/`;
  return { ...c, path, crumbs: [COUNTRY_INDEX, { name: c.crumb, href: path }] };
}
