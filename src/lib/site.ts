import { z } from 'astro/zod';
import config from '../data/site.json';

const result = z.object({
  name: z.string().trim().min(1),
  bio: z.string().trim(),
  avatar: z.string().regex(/^\/[^/]/, '请填写站内路径，例如 /images/avatar.jpg'),
  github: z.url({ protocol: /^https$/ }),
  email: z.email(),
  launchDate: z.iso.date(),
}).strict().safeParse(config);

if (!result.success) {
  throw new Error('请检查 src/data/site.json\n' + z.prettifyError(result.error));
}
export const site = result.data;

// 在服务端模块加载时记录一次，同次静态构建的所有页面共用。
export const builtAt = new Date().toISOString();
