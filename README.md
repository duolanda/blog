# 飞's Space 写作与预览

在仓库根目录运行 Hugo Extended 0.173.1。用 `hugo version` 核对本机版本。Hugo 不需要 Node 或 VuePress 依赖。

- `hugo server -D` 启动本地预览，包含草稿。浏览器打开 <http://localhost:1313/>。
- `hugo --panicOnWarning` 构建正式站点。发布内容是 `public/` 里的静态文件，包括 CNAME 和 .nojekyll。
- 切换开发和正式构建时，可以给正式构建指定单独的空输出目录，例如 `hugo --panicOnWarning --destination ../blog-release`。仅发布这次构建的输出，避免把旧预览文件带上。

## 写文章

例如，在 `content/posts/2026/2026-11-01-膨胀，膨胀，再膨胀.md` 中使用下面的开头。

```yaml
---
title: 膨胀，膨胀，再膨胀
date: 2026-11-01
slug: software-bloat
categories:
  - 文章
---
```

- 每篇文章设置一个全站唯一的英文短名。地址是 `/posts/software-bloat/`，改标题和分类时保持 slug 不变。
- 分类可以填写多个。首页先按 hugo.toml 中的 categoryOrder 排列，新增的分类会排在末尾。
- 正文从二级标题开始。首页最近三篇取首段作摘录，较长时截取首句。需要指定摘录时在开头增加 description。
- 需要暂时隐藏的文章加上 `draft: true`。

## 字体

标题和正文使用本机字体。中文依次选用苹方、Noto Sans SC（含 Noto Sans CJK SC）和微软雅黑，英文优先使用 Segoe UI。

只有站名的「飞」使用站内字体 `assets/fonts/fei.woff2`，取自 [Noto Serif SC](https://github.com/notofonts/noto-cjk/tree/985fa52c81c1d6692ccdd82bc3656e8fb932fd89/google-fonts)，许可见 `static/fonts/OFL.txt`。写文章和构建时均无需生成字体。

## 图片和注释

图片放到文章旁边的同名 .assets 文件夹，使用相对链接。路径中的空格可写成 %20。无图时无需创建文件夹。

```markdown
![设置页](./2026-11-01-膨胀，膨胀，再膨胀.assets/codex.jpg "可选图注")

> [!TIP]
> 这里写提示内容。

正文里的注释[^1]。

[^1]: 这里写注释内容，支持链接。
```

同一段内两张图片用空格隔开可并排显示。提示框支持 NOTE、TIP、IMPORTANT、WARNING、CAUTION。正文使用 Markdown，原始 HTML 默认关闭。

开发预览直接使用原图。正式构建为正文中的本地 PNG 和 JPEG 生成 AVIF 预览，等比限制在 1480 × 4000 像素以内，小图不放大。质量为 Q75，使用 `text` 提示保留 4:4:4 色度采样。点击图片或浏览器不支持 AVIF 时使用原图。首次构建耗时较长，后续复用 Hugo 缓存。

## Cloudflare Pages

项目名为 blog。生产和预览环境的 `HUGO_VERSION` 均设为 `0.173.1`。启用 Build cache，构建命令使用 `hugo --cacheDir=$PWD/.cache`，输出目录使用 `public`。正式站点地址在 hugo.toml 中配置为 https://blog.duolanda.tech/。
