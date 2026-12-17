---
title: '零彩色主题下的极简排版笔记'
description: '不使用高饱和主题色，仅靠纸感底色、字号对比、留白与等宽数字构建阅读层次'
pubDate: '2025-04-10'
tags: ['前端', '设计', 'Astro']
featured: false
---

> 好的排版应当像一张干净的纸，把注意力让给文字本身，而不是抢戏的边框和霓虹高亮。

## 为什么克制使用彩色

很多博客模板喜欢在链接、按钮、标签和卡片上堆满亮色高亮，短看很抓眼球，长文读久了反而显得杂乱。去掉彩色主题色之后，页面只剩下中性灰阶的深浅变化：

- 浅色模式采用暖米白底 `#faf9f6`，比纯白 `#ffffff` 更接近纸张反光，久看没那么刺眼。
- 深色模式采用温和的炭黑 `#141414`，文字控制在 `#ededeb` 与 `#cfcfcb`，避免纯黑纯白带来的强烈眩晕。

## 三套字体的分工

同一页面里只让三种字体各司其职：

```css
:root {
  --font-serif: 'Charter', 'Georgia', 'Source Han Serif SC', 'Noto Serif SC', serif;
  --font-sans: system-ui, -apple-system, 'PingFang SC', 'Noto Sans SC', sans-serif;
  --font-mono: 'TX-02', 'JetBrains Mono', ui-monospace, monospace;
}
```

衬线体负责标题与引用，建立书卷感和停顿；无衬线体承担正文和说明，保证小字号屏幕阅读清晰；等宽字体则专门用于日期、`MM.DD`、目录编号和代码，再开启 `font-variant-numeric: tabular-nums`，整列时间轴对齐起来格外利落。

## 消除暗黑模式切换闪烁

很多静态网站在夜间刷新页面时，会先闪一下白底再变黑，这是因为脚本在 `<body>` 渲染之后才读取 `localStorage`。

解决方式很简单：在 `<head>` 顶部放一段极短的内联同步脚本，在样式首次绘制前就把 `data-theme` 挂到 `<html>` 上，就能做到零闪烁加载。
