export type AuthorKey = 'gautham' | 'sushma' | 'sathyanand';

export interface Person { key: AuthorKey; name: string; role: string; photo: string; bio: string; linkedin?: string; x?: string }

export const people: Person[] = [
  {
    key: 'gautham',
    name: 'Gautham',
    role: 'Strategy & Sales Lead',
    photo: '/images/gautham-512.jpg',
    linkedin: 'https://www.linkedin.com/in/mindcharting/',
    x: 'mindcharting',
    bio: 'Gautham is who you talk to on WhatsApp and email. He explains each step, quotes the price and tells you when your case needs a CPA or EA instead of us.',
  },
  {
    key: 'sushma',
    name: 'Sushma Teja',
    role: 'Operations & Delivery Lead',
    photo: '/images/sushma-512.jpg',
    bio: 'Sushma runs delivery. She prepares the forms from your documents and statements. She works from India. Every filing goes back to you for review before anything is sent.',
  },
  {
    key: 'sathyanand',
    name: 'Sathyanand S',
    role: 'Marketing & Content Lead',
    photo: '/images/sathyanand-512.jpg',
    linkedin: 'https://www.linkedin.com/in/sathyanands/',
    x: 'SathyaHQ',
    bio: 'Sathyanand leads marketing and content: the guides, the free tools and the words on this site. Every claim in them points to an official source.',
  },
];

export const byKey = (k: AuthorKey) => people.find((p) => p.key === k)!;
