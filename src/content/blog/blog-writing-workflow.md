---
title: '博客的写作与持续更新指南'
description: '记录这座博客的目录结构、写作工作流，以及如何通过 GitHub Actions 实现推送即发布'
pubDate: '2026-12-16'
tags: ['博客', 'Astro', '工程实践']
featured: true
---

> 一座真正能长期写下去的博客，重点不在于首页有多炫，而在于打开编辑器写完保存、敲一句 `git push`，一分钟后线上就已经更新好了。

## 为什么选择纯文本与静态构建

把文章保存为纯文本 Markdown 放在 Git 仓库里，最大的好处是**完全掌控数据**。不管过几年换了什么主题或框架，只要正文和图片还在，迁移成本几乎为零。

配合 Astro 的静态站点生成与 GitHub Actions 自动部署，整个写作闭环只剩下三件事：写文件、预览、推送。

## 新增一篇文章

所有文章都放在 `src/content/blog/` 目录下，文件名就是上线后的 URL 路径（例如 `my-new-note.md` 会生成 `/posts/my-new-note/`）。

每篇文章顶部只需要一段 YAML Frontmatter：

```yaml
---
title: '文章标题'
description: '一句话摘要，会显示在文章副标题和 SEO 描述里'
pubDate: '2026-12-18'
tags: ['随笔', '工具链']
featured: false # 设为 true 会展示在首页「精选文章」列表
---
```

文章里支持完整的 Markdown 语法：二级、三级标题会自动提取为右侧悬浮目录（TOC），代码块会自动适配浅色和深色双主题高亮，并在右上角提供一键复制按钮。

## 更新个人信息、项目与相册

博客把个人展示数据集中放在了几个干净的文件里，需要修改时不用翻组件代码：

| 内容模块 | 文件位置 | 说明 |
| :--- | :--- | :--- |
| 站点信息与近况 | `src/consts.ts` | 修改昵称、标签、自我介绍、`近况` 页文案 |
| 项目展示 | `src/data/projects.ts` | 增删应用与工具卡片，填写仓库路径和说明 |
| 摄影相册 | `src/data/photos.ts` | 把照片放到 `src/assets/photos/` 后登记标题与日期 |
| 头像文件 | `src/assets/avatar.png` | 替换为你自己的头像即可自动裁剪优化 |

## 本地预览与检查

每次写完长文或改动页面结构，建议先在本地构建并预览一遍，确认没有断链或排版问题：

```bash
# 本地热更新调试（默认 http://localhost:4321）
npm run dev

# 模拟线上全量静态构建
npm run build && npm run preview
```

## 推送到 GitHub 自动上线

配置好 `.github/workflows/deploy.yml` 之后，日常更新只需要三条命令：

```bash
git add .
git commit -m "post: 更新一篇新笔记"
git push
```

推送到 `main` 分支后，GitHub Actions 会自动拉取代码、安装依赖、构建静态文件并部署到 `https://meovvoof.github.io`，通常等待 1 到 2 分钟即可生效。

## 写在最后

工具搭好之后，最重要的事情只有一件：保持记录。哪怕只是一次排障的几行命令，或周末出门看到的一片云，写下来留在这里，半年后再翻开看都会很有意思。
