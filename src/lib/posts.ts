import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

// 使用作者填写的当地日期和时间，避免转换时区造成归档日期变化。
export async function publishedPosts() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) =>
    b.data.date.localeCompare(a.data.date) ||
    b.data.time.localeCompare(a.data.time) ||
    a.id.localeCompare(b.id)
  );
}

export function postUrl(post: Post) {
  return '/posts/' + post.id + '.html';
}

export function summary(post: Post) {
  if (post.data.description) return post.data.description;
  const first = post.body?.trim().split(/\r?\n\s*\r?\n/).find(p => !/^(#|>|~~~|\x60\x60\x60|!\[)/.test(p));
  const text = (first ?? '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_\x60]/g, '').replace(/\s+/g, ' ');
  return text.length > 90 ? text.slice(0, 90) + '…' : text;
}
