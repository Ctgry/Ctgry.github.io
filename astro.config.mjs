import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import katex from 'katex';

function renderMath(node, ctx) {
  const value = katex.renderToString(node.value, { displayMode: node.type === 'math' });
  ctx.replaceNode(node, { type: 'html', value });
}

export default defineConfig({
  site: 'https://ctgry.github.io',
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
    }),
  },
});
