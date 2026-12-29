import type { APIContext } from 'astro';
import { library, article } from '../lib/library';

function escape(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export async function GET({ site }: APIContext) {
  const { all } = await library();
  const items = all.slice(0, 30).map(entry => {
    const { title, date, href, description } = article(entry);
    const url = escape(new URL(href, site).href);
    return `<item><title>${escape(title)}</title><link>${url}</link><guid>${url}</guid>
      <pubDate>${new Date(date).toUTCString()}</pubDate>
      <description>${escape(description)}</description></item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Ctgry</title><link>${site}</link>
<description>随笔与科研日报</description>${items.join('')}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
