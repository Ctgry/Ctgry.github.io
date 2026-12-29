import { issueUrl, publishedIssues, type Issue } from './daily';
import { postUrl, publishedPosts, summary, type Post } from './posts';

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
  const counts = new Map<string, number>();
  for (const issue of issues) {
    for (const tag of issue.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  const tags = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!);
  const categories = [...new Set(issues.flatMap(issue => issue.data.categories))];
  return { all, issues, posts, tags, categories };
}

export function filterUrl(field: 'category' | 'tag', name: string) {
  return '/daily.html?' + field + '=' + encodeURIComponent(name);
}
