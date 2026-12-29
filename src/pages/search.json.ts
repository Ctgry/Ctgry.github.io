import { article, library } from '../lib/library';

export async function GET() {
  const { all } = await library();
  const index = all.map(entry => {
    // 仅提取公开正文中的文本，不把链接地址和 HTML 注释加入索引。
    const text = (entry.rendered?.html ?? '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    return { ...article(entry), text };
  });
  return Response.json(index);
}
