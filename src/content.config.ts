import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const resources = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/resources' }),
  schema: z.object({
    title: z.string(),
    /** Shorter title for <title> only, when the H1 is too long for search results. */
    metaTitle: z.string().optional(),
    description: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    /** Date the sources were read, when it differs from `updated` (scheduled guides). */
    checked: z.coerce.date().optional(),
    /** Address section: /resources/slug/ by default, or a buying-guide section. */
    section: z.enum(['resources', 'best', 'compare', 'alternatives', 'blog']).default('resources'),
    /** WhatsApp text for this reader's case. Default: a line that names the guide. */
    ask: z.string().optional(),
    both: z.boolean().default(false), // help box shows the prices for one owner and for two or more
    service: z.object({ name: z.string(), href: z.string() }),
    /** Named author. Default: the organization. */
    author: z.enum(['gautham', 'sathyanand']).optional(),
    /** Share image, 1200x630, as a path under /public. */
    image: z.string().optional(),
    /** The post ends with its own call to action, so the template adds none. */
    ownEnding: z.boolean().default(false),
    sources: z.array(z.tuple([z.string(), z.string()])).min(1),
  }),
});

export const collections = { resources };
