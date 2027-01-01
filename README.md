# Ctgry 的个人博客

这是一个用 Astro 生成的个人博客。日常编辑主要在 `src/data/` 和 `src/content/` 中完成。保存后可在本地预览，推送到 `main` 后才会触发部署。

## 修改网站内容

用 VS Code 打开项目根目录，按下表选择文件。修改之前先启动[本地预览](#本地预览)，保存后在浏览器检查效果。两个预览共用以下文件。

| 想改什么 | 编辑位置 | 怎么改 |
| --- | --- | --- |
| 站名、个人简介、头像、联系方式、建站日期 | [site.json](src/data/site.json) | 修改对应字段的值，见下表 |
| 侧栏公告 | [announcement.md](src/data/announcement.md) | 直接写正文，清空并保存即可隐藏公告卡片 |
| 元旦限定装饰与祝福 | [new-year.json](src/data/new-year.json) | `year` 指定年份，`days` 指定从北京时间 1 月 1 日起的天数，`greeting` 为临时公告。将 `enabled` 设为 `false` 可关闭 |
| About 正文 | [about.md](src/data/about.md) | 用空行分段。页面自动添加 About 标题和底部 GitHub 链接 |
| Research Daily 栏目简介 | [daily-intro.md](src/data/daily-intro.md) | 正文显示在筛选栏上方，也用作页面摘要。清空即可隐藏简介 |
| 随笔 | [src/content/posts/](src/content/posts/) | 每篇一个 Markdown 文件，参考[写随笔](#写随笔) |
| 科研日报 | [src/content/daily/](src/content/daily/) | 每天一个 `YYYY-MM-DD.md`，参考[科研日报](#科研日报) |
| 标签名称、同义词和分组 | [tags.json](src/data/tags.json) | 参考[分类与标签](#分类与标签) |

公告、About 和栏目简介都支持 Markdown，不需要填写文章头部。比如写 `[科研日报](/daily.html)` 就能链接到站内日报列表。隐藏公告或简介时保留空文件，删除文件会导致构建失败。

元旦活动期间只显示临时祝福，原公告文件保持不变。页面根据浏览器时间判断活动是否生效，到期后自动恢复，无需定时发布。浅色模式使用朱红与珊瑚色，深色模式使用暖金色。全站背景光点随鼠标轻移，点击留白可放烟花。文章内页仅响应背景点击，其他页面还可以点击顶栏年份，宽屏时两侧偶尔会自动放烟花。每朵烟花的大小和造型均随机选择。

### 修改个人资料

打开 [site.json](src/data/site.json)，只改冒号右侧双引号里的内容。保留字段名和行间逗号，最后一项后面不加逗号。配置中只填写可以公开的信息。

| 字段 | 用途 |
| --- | --- |
| `name` | 站名和署名，影响顶栏、侧栏、页脚、页面标题和 RSS。About 正文中手写的名字需另行修改 |
| `bio` | 头像下的一行纯文字简介，填 `""` 可隐藏 |
| `avatar` | 头像路径，例如 `/images/avatar.jpg`，省略开头的 `public` |
| `github` | 完整的 HTTPS 个人主页地址，侧栏和 About 共用 |
| `email` | 侧栏按钮复制的公开邮箱，直接填地址，省略 `mailto:` |
| `launchDate` | 建站日期，格式为 `YYYY-MM-DD`。Days Online 按北京时间计算，建站当天为第 1 天 |

**换头像**时，可以直接用新的 JPG 图片覆盖 [avatar.jpg](public/images/avatar.jpg)。如果换成 PNG，把新图放在 `public/images/me.png`，再将 `avatar` 改成 `"/images/me.png"`。建议使用正方形图片，浏览器会显示为圆形。

改完后运行 `npm run build` 检查配置和页面生成结果。预览时也要确认头像能显示、链接能打开。文章列表、归档、目录和统计由程序生成，无需手工维护。

## 本地预览

在项目根目录打开终端。首次从仓库下载，或要按锁文件重装依赖时，运行 `npm ci`。日常预览只需运行以下命令。

```powershell
npm run dev
```

浏览器打开终端显示的地址，通常为 <http://127.0.0.1:4321/>。保持终端运行，按 Ctrl+C 停止。

### 同时预览多篇样稿

在另一个终端从项目根目录运行 `npm run dev:demo`，打开 <http://127.0.0.1:4322/>。样稿标签页标题带有 `[Preview]` 标记。两个服务共用 `src/` 和 `public/`，修改布局、样式和交互后都会自动更新。分别在各自终端按 Ctrl+C 停止。

样稿预览同时读取正式文章和以下两个专用目录，沿用下文的 Markdown 格式。

- 示例随笔放在 `_drafts/demo/posts/<slug>.md`。
- 示例日报放在 `_drafts/demo/daily/YYYY-MM-DD.md`。

同名时优先采用正式目录的文件，标记为 `draft: true` 的内容不显示。示例目录只放可供本机演示的文章，私人草稿另存于 `_drafts/` 的其他目录。示例文件不随仓库同步，新克隆的项目需要自行添加示例才会看到额外文章。正常的 `npm run dev` 和 `npm run build` 均不读取示例。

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
- `updated: "2026-12-31"` 记录最近一次修订日期，详见[修订文章与最后更新](#修订文章与最后更新)。
- `draft: true` 隐藏草稿，不生成文章页面。它不会让 Markdown 源文件在公开的 Git 仓库中保密。

首页按日期和时间倒序显示最近三篇，随笔页按年份展示全部文章。修改 Markdown 后，运行中的开发服务器会重新读取内容。

## 科研日报

日报与随笔分开管理。每天最多一篇，用北京时间的日期命名，例如 `src/content/daily/2026-12-28.md`。日期决定链接和排序，首页列出最近三期，[科研日报](https://ctgry.github.io/daily.html) 按日期倒序排列，每页 8 期，可按关键词、日期、分类和标签筛选。全部文章可在 `/archive.html` 按月浏览。

```md
---
title: "ICA 去除眼动伪迹时，会误删脑电信号吗？"
description: "怎样用眼动记录判断脑电清理得是否恰当？"
categories: ["方法回顾"]
tags: ["脑电", "眼动", "ICA"]
---

> 先说明最重要的结论和适用条件。

## 研究问题

## 方法与原理

$$
S = WX
$$

## 证据与局限

## 参考文献

Olaf Dimigen，2020，NeuroImage，同行评审。[原论文](https://doi.org/10.1016/j.neuroimage.2019.116117)
```

一期可以收录多篇论文。用二级标题（`##`）划分「最新研究进展」「经典与方法回顾」「本期思考」，三级标题（`###`）标出各篇论文或工具。目录会按这两级标题生成链接，桌面端在侧栏显示，窄屏可用悬浮按钮展开。没有新论文时可以只写回顾。公式用双美元符号包裹，行间公式的两组符号各占一行。写明发表日期、同行评审状态以及可核实的原文链接。

### 分类与标签

分类说明本期包含哪些内容，标签标明具体知识点。混合选题可以写成下面这样。

```yaml
categories: ["前沿研究", "方法回顾", "工具介绍"]
tags: ["运动想象", "CSP", "跨被试", "MNE-Python"]
```

- `categories` 至少选一项。旧稿的 `category: "方法回顾"` 仍有效，两者并存时优先读取 `categories`。按其中任一分类筛选都能找到这期文章。
- 单篇通常选 3–5 个标签，多篇选 4–8 个。先查 [标准标签库](src/data/tags.json)。`name` 为显示名，`aliases` 为同义词，`group` 为下拉列表中的分组。只显示已发布文章用过的标签。
- 同一概念的不同写法会合并。例如 `EEG`、`脑电图` 都显示为「脑电」，搜索这些词或访问 `/daily.html?tag=EEG` 均可找到相应日报。英文大小写、空格和连字符不影响标签匹配。
- 新术语暂列「其他」。确认含义后可在标签库补充标准名称或别名，无需逐篇修改历史文章。不要为不同概念登记同一个缩写，别名冲突会使构建停止。定时任务只读标签库。

云端任务只新增经过公开资料核对的 Markdown，同日已有文件时跳过。推送到 `main` 后由 GitHub Actions 构建并部署。若云端已发布新一期，本地开始编辑前先在工作区干净时执行 `git pull --ff-only`。发布失败时先检查仓库中是否已有当天文件和对应的 Actions 记录，避免重复提交。

**仓库是公开的，提交时源码就已公开。** 构建会检查日期、来源链接和部分内部引用，但不能替代提交前的内容审查。未公开草稿放在本地 `_drafts/`，不要上传。需要暂时隐藏已公开的文章时可以添加 `draft: true`。

## 修订文章与最后更新

直接编辑原来的 Markdown 文件，保留原文件名和发布日期。在文件顶部两行 `---` 之间添加或替换这一行，日期换成实际修订日。

```yaml
updated: "2026-12-31"
```

- 随笔用 `date` 和可选的 `time`（如 `"14:30"`）记录发布时间。日报从文件名读取发布日期，无需另写 `date`，目前不读取具体发布时刻。
- 两类文章的 `updated` 都只接受日期。晚于发布日期才显示 Updated，同日修订不会单独显示。修订不改变文章网址或排序。
- Website Info 中的 Last Updated 显示距当前版本构建时过去了多久。即使只改样式或重新构建，部署后也会刷新这项统计。浏览和刷新页面不会重置计时，文章的 Created 和 Updated 仍由文章日期决定。
- 本地开发预览没有完整的静态构建，用服务器加载站点配置模块的时间模拟。正式站以 GitHub Actions 构建页面时写入的时间为准。

## 插入图片、视频、音频和附件

把文件放在项目根目录的 `public/` 下。写文章时，路径从 `/` 开始，省略 `public`，使用正斜杠。文件名的大小写要与实际文件一致。

| 资源 | 放置位置 | 用途 |
| --- | --- | --- |
| 公共图片 | `public/images/` | 头像、标志等多处共用的图片 |
| 随笔媒体 | `public/media/文章名/` | 每篇文章自己的图片、视频和音频 |
| 附件 | `public/files/` | PDF、压缩包等可下载文件 |

例如，`my-first-blog.md` 的配图放在 `public/media/my-first-blog/`，`travel.md` 的照片放在 `public/media/travel/`。写 `walk.md` 时可以新建 `public/media/walk/`。目录中的 `.gitkeep` 只是为了让 Git 保留空目录。

以下文件名都是示例。先放入自己的文件，再把对应代码复制到 Markdown 正文中。音视频标签前后各留一个空行。

### 图片

将照片放在 `public/media/my-first-blog/photo.jpg`，方括号里写图片内容的简短描述。

```md
![傍晚的湖面和远山](/media/my-first-blog/photo.jpg)
```

引用公共图片时，例如 `public/images/avatar.png`，可以写 `![Ctgry 的头像](/images/avatar.png)`。

### 视频

将视频放在 `public/media/my-first-blog/demo.mp4`。播放器显示控制按钮，宽度随正文调整。

```html
<video controls playsinline preload="metadata" style="width: 100%">
  <source src="/media/my-first-blog/demo.mp4" type="video/mp4">
  <a href="/media/my-first-blog/demo.mp4">下载视频</a>
</video>
```

### 音频

将音频放在 `public/media/my-first-blog/music.mp3`。

```html
<audio controls preload="metadata" style="width: 100%">
  <source src="/media/my-first-blog/music.mp3" type="audio/mpeg">
  <a href="/media/my-first-blog/music.mp3">下载音频</a>
</audio>
```

### 附件

将 PDF 放在 `public/files/document.pdf`。普通链接可在浏览器中打开，添加 `download` 属性可提示浏览器下载。

```md
[查看 PDF](/files/document.pdf)

<a href="/files/document.pdf" download>下载 PDF</a>
```

### 预览和发布前检查

运行 `npm run dev` 后，可以直接访问资源地址，例如 `http://127.0.0.1:4321/media/my-first-blog/photo.jpg`。如果返回 404，先核对路径、扩展名和大小写。

**提交到仓库的 `public/` 文件会随网站一起公开，即使关联文章标记为草稿。** 私人资料和未公开的素材请放在本地的 `_drafts/` 中。

## 网站结构

- 首页在 `src/pages/index.astro`，随笔在 `src/pages/notes.astro`，全站归档在 `src/pages/archive.astro`，关于我在 `src/pages/about.astro`。
- 文章页面模板在 `src/pages/posts/[slug].astro`，文章字段在 `src/content.config.ts`。
- 全站布局在 `src/layouts/Layout.astro`，正文布局在 `src/layouts/Reader.astro`，样式在 `src/styles/blog.css`。
- 顶栏搜索（快捷键 `/`）按需加载 `/search.json`，可查公开随笔与日报正文。日报页内搜索只匹配日期、标题、摘要、分类与标签。
- `/archive.html` 按年月展示时间轴。`#categories` 和 `#tags` 分别打开日报分类和标签索引，选择具体项目后可分享带筛选条件的链接。
- 分类、标签频率与文章数量只统计已发布内容。字数按渲染后正文中的汉字、拉丁字母和数字词组估算。
- 仅正式域名的生产构建加载[不蒜子](https://busuanzi.ibruce.info/)获取全站访客数、访问量及文章阅读量。浏览器会向该服务发送请求。打开带有搜索参数 `q` 的链接时跳过统计。本地预览及服务不可用时显示「—」。
- `/rss.xml` 提供最近 30 篇公开文章的摘要订阅。检索和订阅都使用 `src/lib/library.ts` 汇总的公开文章清单。

## 生成静态网站

在根目录运行 `npm run build`。生成的 `dist/` 目录可通过 `npx astro preview` 本地检查，不要直接编辑里面的文件。

## 发布随笔

写好文章后，在仓库根目录提交并推送。将命令里的文件名换成你的文章名。

```powershell
git add -- src/content/posts/walk.md
git commit -m "发布新随笔"
git push origin main
```

带媒体或附件的文章，需要在 `git commit` 前把对应资源一起加入暂存区。例如发布上面的 `my-first-blog.md` 及配套文件时，可使用以下命令，只保留实际存在且准备公开的路径。

```powershell
git add -- src/content/posts/my-first-blog.md public/media/my-first-blog/ public/files/document.pdf
git status --short
git commit -m "发布随笔和配套资源"
git push origin main
```

只想保存在本机的草稿请放到根目录的 `_drafts/`，该目录已被 Git 忽略。

每次推送到 `main` 都会触发 [发布 Astro 博客](https://github.com/Ctgry/Ctgry.github.io/actions/workflows/pages.yml)。工作流按锁文件安装依赖、构建并检查页面，然后将 `dist/` 发布到 [个人博客](https://ctgry.github.io/)。无需提交构建产物。仓库的 Pages 发布源应保持为 GitHub Actions。
