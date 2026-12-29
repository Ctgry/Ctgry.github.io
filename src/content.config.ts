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

const category = z.enum(['前沿研究', '方法回顾', '工具介绍']);
const daily = defineCollection({
  loader: glob({ base: './src/content/daily', pattern: '*.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    category: category.optional(),
    categories: z.array(category).min(1).optional(),
    tags: z.array(z.string().trim().min(1)).default([]),
    draft: z.boolean().default(false),
  }).transform(({ category, categories, ...data }) => ({
    ...data,
    categories: [...new Set(categories ?? (category ? [category] : []))],
  })).refine(data => data.categories.length > 0, '请为日报填写至少一个分类'),
});

export const collections = { posts, daily };
