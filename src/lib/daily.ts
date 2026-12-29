import { getCollection, type CollectionEntry } from 'astro:content';
import { z } from 'astro/zod';

export type Issue = CollectionEntry<'daily'>;

// 每天一篇，以 YYYY-MM-DD.md 的文件名同时决定日期与链接。
export async function publishedIssues() {
  const issues = await getCollection('daily', ({ data }) => !data.draft);
  for (const { id, body, data } of issues) {
    if (!z.iso.date().safeParse(id).success) {
      throw new Error(`科研日报需要以有效日期命名（YYYY-MM-DD.md），请检查 ${id}.md`);
    }
    if (!body || !/\[[^\]]+\]\(https:\/\/[^\s)]+\)/i.test(body)) {
      throw new Error(`科研日报 ${id} 缺少公开来源，请添加原文的 HTTPS 链接。`);
    }
    const text = [data.title, data.description, data.category, ...data.tags, body].join('\n');
    if (/\uE200|\uE201|\b(?:thread|file|sandbox):|chatgpt\.com\/(?:space|c)\/|(?:^|\s)[A-Za-z]:\\|<script\b/i.test(text)) {
      throw new Error(`科研日报 ${id} 含内部引用、本地路径或脚本，请检查。`);
    }
  }
  return issues.sort((a, b) => b.id.localeCompare(a.id));
}

export function issueUrl(issue: Issue) {
  return `/daily/${issue.id}.html`;
}

export function weekday(date: string) {
  return new Date(date).toLocaleDateString('zh-CN', { weekday: 'short', timeZone: 'UTC' });
}
