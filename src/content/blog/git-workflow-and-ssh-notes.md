---
title: '用 GitHub Actions 自动化部署静态博客'
description: '从 SSH 免密推送到 GitHub Pages 的 Actions 工作流配置与常见踩坑记录'
pubDate: '2025-09-18'
tags: ['Git', '部署', 'Linux']
featured: true
---

> 把重复的构建、上传和发布步骤交给流水线，本地只保留干净的源码和纯粹的提交记录。

## 为什么不再手动维护分支

早年部署静态博客，经常要在本地编译出 `dist/`，再切到 `gh-pages` 分支强推一遍。这样既污染仓库历史，换一台电脑还得重新折腾脚本。

现在 GitHub Pages 原生支持以 **GitHub Actions** 作为发布源，仓库里只保留源代码和 `.github/workflows/deploy.yml` 即可。

## 工作流核心配置

一份标准的 Astro 发布配置分为 `build` 和 `deploy` 两个阶段：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci && npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
```

配置完成后，别忘了在仓库 `Settings → Pages → Source` 中选择 **GitHub Actions**，否则即使工作流跑通也不会生成线上站点。

## 改用 SSH 进行日常推送

GitHub 已不再支持在终端里输入账号密码执行 `git push`。在开发机上生成一对 `ed25519` 密钥并绑定到 GitHub 后，后续推送完全免密：

```bash
# 测试 SSH 连通性
ssh -T git@github.com

# 若原本绑定的是 HTTPS 远程地址，一键切换为 SSH
git remote set-url origin git@github.com:meovvoof/meovvoof.github.io.git
```

## 常见排查清单

如果推送后页面没有如期更新，可以顺着这三步快速定位：

1. 检查本地分支名是否为 `main`，因为 workflow 只监听 `main` 分支。
2. 点开仓库顶部的 **Actions** 标签页，查看失败步骤日志（常见原因是相对路径大小写不一致，Linux 区分大小写而 Windows 不区分）。
3. 确认 `astro.config.mjs` 里的 `site` 填写准确，且如果是项目子仓库（非 `<user>.github.io`）需要补上 `base` 配置。
