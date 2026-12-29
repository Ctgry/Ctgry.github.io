import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { isDemo } from './lib/preview';

function markdown(folder: string) {
  return glob({ base: new URL(folder, import.meta.url), pattern: '*.md' });
}

const posts = defineCollection({
  loader: markdown('./content/posts/'),
  schema: z.object({
    title: z.string().trim().min(1),
    date: z.iso.date(),
    updated: z.iso.date().optional(),
    time: z.iso.time({ precision: -1 }).default('00:00'),
    description: z.string().trim().optional(),
    draft: z.boolean().default(false),
  }),
});

const category = z.enum(['前沿研究', '方法回顾', '工具介绍']);
const daily = defineCollection({
  loader: markdown('./content/daily/'),
  schema: z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    category: category.optional(),
    updated: z.iso.date().optional(),
    categories: z.array(category).min(1).optional(),
    tags: z.array(z.string().trim().min(1)).default([]),
    draft: z.boolean().default(false),
  }).transform(({ category, categories, ...data }) => ({
    ...data,
    categories: [...new Set(categories ?? (category ? [category] : []))],
  })).refine(data => data.categories.length > 0, '请为日报填写至少一个分类'),
});

// 仅样稿开发服务器读取专用示例目录。正式预览和构建的两个示例集合始终为空。
const samplePosts = defineCollection({
  loader: isDemo ? markdown('../_drafts/demo/posts/') : async () => [],
  schema: posts.schema,
});
const sampleDaily = defineCollection({
  loader: isDemo ? markdown('../_drafts/demo/daily/') : async () => [],
  schema: daily.schema,
});

export const collections = { posts, daily, samplePosts, sampleDaily };
