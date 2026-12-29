import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import katex from 'katex';

const site = 'https://ctgry.github.io';

// 随笔、日报和公告共用同一条外链规则，静态页面无须等待脚本加载。
const externalLinks = {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      const href = node.properties?.href;
      if (!href || !URL.canParse(href, site)) return;
      const url = new URL(href, site);
      if (!['https:', 'http:'].includes(url.protocol) || url.origin === site) return;
      ctx.setProperty(node, 'target', '_blank');
      ctx.setProperty(node, 'rel', 'noopener');
    },
  },
};

function renderMath(node, ctx) {
  const value = katex.renderToString(node.value, { displayMode: node.type === 'math' });
  ctx.replaceNode(node, { type: 'html', value });
}

export default defineConfig({
  site,
  output: 'static',
  build: { format: 'file' },
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 4321 },
  markdown: {
    syntaxHighlight: false,
    processor: satteri({
      features: { math: { singleDollarTextMath: false } },
      mdastPlugins: [{ name: 'katex', math: renderMath, inlineMath: renderMath }],
      hastPlugins: [externalLinks],
    }),
  },
});
