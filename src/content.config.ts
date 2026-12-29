import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '*.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    date: z.iso.date(),
    time: z.iso.time({ precision: -1 }).default('00:00'),
    description: z.string().trim().optional(),
    draft: z.boolean().default(false),
  }),
});

const daily = defineCollection({
  loader: glob({ base: './src/content/daily', pattern: '*.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    category: z.string().trim().min(1),
    tags: z.array(z.string().trim().min(1)).default([]).transform(tags => [...new Set(tags)]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts, daily };
