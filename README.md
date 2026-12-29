# Ctgry 的个人博客

这是一个用 Astro 生成的中文静态博客。源码、模板和文章均在当前项目里维护。

## 本地预览

在项目根目录打开终端。首次从仓库下载，或要按锁文件重装依赖时，运行 `npm ci`。日常预览只需运行以下命令。

```powershell
npm run dev
```

浏览器打开终端显示的地址，通常为 <http://127.0.0.1:4321/>。保持终端运行，按 Ctrl+C 停止。

## 写随笔

在 `src/content/posts/` 里新建 `walk.md`。文件名用于生成网址，如 `/posts/walk.html`。建议用小写英文、数字和短横线，发布后保持文件名不变。

```md
---
title: "散步时想到的事"
date: "2026-12-29"
---

今天在路上想到一个问题。

## 一点想法

这里写正文。
```

标题和日期必填，另外可以在两行 `---` 之间添加以下字段。

- `time: "14:30"` 用于同一天的文章排序，默认是零点。
- `description: "一句话摘要"` 可代替自动提取的首段摘要。
- `draft: true` 隐藏草稿，不生成文章页面。它不会让 Markdown 源文件在公开的 Git 仓库中保密。

首页按日期和时间倒序显示最近三篇，随笔页按年份展示全部文章。修改 Markdown 后，运行中的开发服务器会重新读取内容。

## 网站结构

- 首页在 `src/pages/index.astro`，归档在 `src/pages/notes.astro`，关于我在 `src/pages/about.astro`。
- 文章页面模板在 `src/pages/posts/[slug].astro`，文章字段在 `src/content.config.ts`。
- 全站布局在 `src/layouts/Layout.astro`，样式在 `src/styles/blog.css`。

## 生成静态网站

在根目录运行 `npm run build`。生成的 `dist/` 目录可通过 `npx astro preview` 本地检查，不要直接编辑里面的文件。

## 发布随笔

写好文章后，在仓库根目录提交并推送。将命令里的文件名换成你的文章名。

```powershell
git add -- src/content/posts/walk.md
git commit -m "发布新随笔"
git push origin main
```

图片可以放在 `public/images/`，正文用 `![说明](/images/photo.jpg)` 引用。新增图片也要一起提交。
只想保存在本机的草稿请放到根目录的 `_drafts/`，该目录已被 Git 忽略。

每次推送到 `main` 都会触发 [发布 Astro 博客](https://github.com/Ctgry/Ctgry.github.io/actions/workflows/pages.yml)。工作流按锁文件安装依赖、构建并检查页面，然后将 `dist/` 发布到 [个人博客](https://ctgry.github.io/)。无需提交构建产物。仓库的 Pages 发布源应保持为 GitHub Actions。
