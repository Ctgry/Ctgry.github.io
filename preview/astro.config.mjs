import { defineConfig } from 'astro/config';
import blog from '../astro.config.mjs';

// 使用独立的项目根目录，隔离两个开发服务器的 .astro 数据和 Vite 缓存。
export default defineConfig({
  ...blog,
  srcDir: '../src',
  publicDir: '../public',
  server: { ...blog.server, port: 4322 },
  vite: { server: { strictPort: true } },
});
