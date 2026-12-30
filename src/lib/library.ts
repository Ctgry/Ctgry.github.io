import { issueUrl, publishedIssues, type Issue } from './daily';
import { postUrl, publishedPosts, summary, type Post } from './posts';

// 正文和全站统计共用同一口径，排除链接地址及 KaTeX 重复的无障碍文本。
export function wordCount(entry: Issue | Post) {
  const text = (entry.rendered?.html ?? '').replace(/<!--[\s\S]*?-->|<math\b[\s\S]*?<\/math>/gi, '')
    .replace(/<[^>]*>|&(?:#\w+|\w+);/g, ' ').replace(/https?:\/\/\S+/gi, ' ');
  return text.match(/\p{Script=Han}|[\p{Script=Latin}\p{N}]+/gu)?.length ?? 0;
}

export function article(entry: Issue | Post) {
  const daily = entry.collection === 'daily';
  return {
    daily,
    title: entry.data.title,
    date: daily ? entry.id : entry.data.date,
    description: daily ? entry.data.description : summary(entry),
    href: daily ? issueUrl(entry) : postUrl(entry),
    categories: daily ? entry.data.categories : [],
    tags: daily ? entry.data.tags : [],
  };
}

export type Article = ReturnType<typeof article>;

// 静态构建中每页共用同一份公开文章清单，开发预览时随改随读。
let snapshot: ReturnType<typeof loadLibrary> | undefined;
export function library() {
  if (import.meta.env.DEV) return loadLibrary();
  return snapshot ??= loadLibrary();
}

async function loadLibrary() {
  const [issues, posts] = await Promise.all([publishedIssues(), publishedPosts()]);
  const date = (entry: Issue | Post) => entry.collection === 'daily' ? entry.id : entry.data.date;
  const all = [...posts, ...issues].sort((a, b) => date(b).localeCompare(date(a)));
  const tagCounts = new Map<string, number>();
  const categoryCounts = new Map<string, number>();
  for (const issue of issues) {
    for (const tag of issue.data.tags) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    for (const name of issue.data.categories) categoryCounts.set(name, (categoryCounts.get(name) ?? 0) + 1);
  }
  const byFrequency = (counts: Map<string, number>) =>
    [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!);
  const tags = byFrequency(tagCounts);
  const categories = byFrequency(categoryCounts);
  const years = new Map<string, Map<string, Article[]>>();
  let words = 0;
  let updated = '';
  for (const entry of all) {
    const item = article(entry);
    const year = item.date.slice(0, 4);
    const month = item.date.slice(0, 7);
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(item);
    if (item.date > updated) updated = item.date;
    if (entry.data.updated && entry.data.updated > updated) updated = entry.data.updated;
    words += wordCount(entry);
  }
  return { all, issues, posts, tags, categories, tagCounts, categoryCounts, years, words, updated };
}

export function filterUrl(field: 'category' | 'tag', name: string) {
  return '/daily.html?' + field + '=' + encodeURIComponent(name);
}
