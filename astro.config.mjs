import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ctgry.github.io',
  output: 'static',
  build: { format: 'file' },
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  server: { host: '127.0.0.1', port: 4321 },
  markdown: { syntaxHighlight: false },
});
