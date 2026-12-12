import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const resources = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/resources' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    published: z.coerce.date(),
    updated: z.coerce.date(),
    service: z.object({ name: z.string(), href: z.string() }),
    sources: z.array(z.tuple([z.string(), z.string()])).min(1),
  }),
});

export const collections = { resources };
