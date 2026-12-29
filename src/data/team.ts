export type AuthorKey = 'gautham' | 'sathyanand';

export interface Person { key: AuthorKey; name: string; role: string; photo: string; bio: string; linkedin?: string; x?: string; listed: boolean }

export const people: Person[] = [
  {
    key: 'gautham',
    listed: false, // not shown on /about/ or /about/team/ (owner, 2026-12-23)
    name: 'Gautham',
    role: 'Strategy & Sales Lead',
    photo: '/images/gautham-192.jpg',
    linkedin: 'https://www.linkedin.com/in/mindcharting/',
    x: 'mindcharting',
    bio: 'Gautham is who you talk to on WhatsApp and email. He explains each step, confirms the price and tells you when your case needs a CPA or EA instead of us.',
  },
  {
    key: 'sathyanand',
    listed: true,
    name: 'Sathyanand S',
    role: 'Marketing & Content Lead',
    photo: '/images/sathyanand-192.jpg',
    linkedin: 'https://www.linkedin.com/in/sathyanands/',
    x: 'SathyaHQ',
    bio: 'Sathyanand leads marketing and content: the guides, the free tools and the words on this site. Every claim in them points to an official source.',
  },
];

/** People shown on the About and Team pages. */
export const listedPeople = people.filter((p) => p.listed);
/** Profile link for a person, or null when they have no card on the Team page. */
export const profileHref = (p: Person) => (p.listed ? `/about/team/#${p.key}` : null);
export const byKey = (k: AuthorKey) => people.find((p) => p.key === k)!;
