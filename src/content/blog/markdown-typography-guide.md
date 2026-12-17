---
title: '博客文章排版与富文本语法参考'
description: '记录这座博客支持的 Markdown 扩展写法：KaTeX 数学公式、Mermaid 图表、提示框、代码块行号与长文排版规范。'
pubDate: '2026-04-12'
tags: ['写作', '排版', 'Astro']
featured: false
---

> 一篇耐读的技术文章，不仅取决于内容密度，也取决于公式、图表、代码与留白之间是否各自安分。
> <cite>—— 排版笔记</cite>

这篇文章既是站点长文样式的展示样本，也是日后写新文章时可直接套用的语法清单。站内全套组件保持<mark>零彩色、低干扰的暖纸黑白层次</mark>，默认在构建期完成渲染[^1]。

## 提示框与文本细节

用常见的 GitHub Alerts 语法即可写出五种语义分明的单色提示框，按边框权重区分轻重：

> [!NOTE]
> 默认「备注」用于补充上下文。里面可以正常混排 `行内代码`、**重点强调** 与公式 $E = mc^2$。

> [!TIP] 写作建议
> 把超过十行的配置放进带行号的代码块，顺便用 <kbd>Ctrl</kbd> + <kbd>K</kbd> 跳转本页任意章节。

> [!IMPORTANT]
> 文章里的二级标题会自动生成两位等宽序号，悬停左侧 `#` 可复制当前小节锚点链接。

> [!WARNING]
> 尽量避免在表格单元格里塞入过长的不换行 URL，虽然支持横向滚动，但仍会影响桌面端扫读。

> [!CAUTION]
> <del>直接手改 `dist/` 构建产物</del> 并不能持久生效，所有页面都应在 `src/` 下修改后重新构建。

行内常用标记还包括术语缩写 <abbr title="Static Site Generation">SSG</abbr>、键盘按键 <kbd>Z</kbd>（切换专注阅读）以及上标与下标，例如分子式 $\text{H}_2\text{O}$ 或幂次 $2^{10} = 1024$[^2]。

---

## 数学公式（KaTeX）

通过 `remark-math` 与 `rehype-katex` 在构建时静态生成纯 HTML 与本地数学字体，无需任何客户端运行时开销。例如快速排序的时间复杂度为 $O(n \log n)$，电磁学中高斯定理的微分形式可写为 $\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}$。

块级公式支持多行对齐与中文注释：

$$
\int_{-\infty}^{+\infty} e^{-x^2}\,\mathrm{d}x = \sqrt{\pi}, \qquad
P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}
$$

涉及状态转移矩阵或约束条件时，也可直接排布清晰的分段与矩阵公式：

$$
\mathbf{T} = \begin{bmatrix}
\cos\theta & -\sin\theta \\
\sin\theta & \cos\theta
\end{bmatrix}, \qquad
f(x) = \begin{cases}
1, & x \text{ 为已发布文章} \\
0, & x \text{ 为草稿}
\end{cases}
$$

## 图表与流程（Mermaid）

使用 ` ```mermaid ` 代码块即可绘制流程图、时序图与统计柱状图，且可通过 `caption="..."` 附带居中图注；点击右上角放大图标还能在灯箱里全屏检视。页面切换浅色/深色模式时，图表会随之重绘为对应的单色纸墨配色。

```mermaid caption="文章从 Markdown 到静态页面的构建链路"
flowchart LR
    A["Markdown 源码"] --> B["remark-math / callout / mermaid"]
    B --> C["Astro + Shiki 静态生成"]
    C --> D["KaTeX HTML + 代码高亮"]
    C --> E["客户端按需渲染 Mermaid SVG"]
    E --> F["监听 data-theme 切换重绘"]
```

交互链路与主题同步流程可用时序图表达：

```mermaid caption="主题切换与图表同步重绘流程"
sequenceDiagram
    participant U as 读者
    participant P as 页面脚本
    participant M as Mermaid 运行时
    U->>P: 按 D 键切换浅/深色
    P->>P: 更新 html[data-theme]
    P->>M: 读取最新单色 themeVariables
    M-->>P: 返回重绘后的 SVG 节点
```

下面这张柱状图用于验证多序列数据在单色主题下的可读性：

```mermaid caption="各页面构建后核心资源体积对比 (KB)"
xychart-beta
    title "典型页面体积分布"
    x-axis ["首页", "文章列表", "项目", "长文页"]
    y-axis "体积 (KB)" 0 --> 120
    bar [24, 31, 22, 86]
    line [18, 22, 16, 48]
```

## 代码块与条件行号

为了既保留短命令的轻量观感，又方便对照阅读较长片段，站点约定：**少于 8 行保持无行号极简模式，达到或超过 8 行自动展示右对齐等宽行号**；点击任意代码行（配合 `Shift` 可多选区间）即可高亮标注。

短片段不显示行号，仅在右上角保留淡雅的语言标识与悬停复制按钮：

```bash
npm run build
npx astro preview --port 4321 --host 127.0.0.1
```

较长的 TypeScript 工具函数会自动带出左侧行号，即便横滚长行，整行高亮背景也会完整延伸：

```typescript
export interface ReadingProgress {
	slug: string;
	percent: number;
	completed: boolean;
	updatedAt: number;
}

export function clampReadingPercent(scrollY: number, start: number, end: number): number {
	const span = Math.max(1, end - start);
	const raw = Math.round(((scrollY - start) / span) * 100);
	return Math.max(0, Math.min(100, raw));
}

export function isSectionVisible(heading: HTMLElement, thresholdPx = 130): boolean {
	const rect = heading.getBoundingClientRect();
	return rect.top <= thresholdPx;
}

export function formatLineRangeSummary(lines: number[]): string {
	return lines.length > 1 ? `L${lines[0]}-L${lines[lines.length - 1]}` : `L${lines[0] ?? 1}`;
}
```

## 表格、清单与折叠面板

表格外层会自动包一层横向滚动容器，支持对齐控制、等宽数字（`tabular-nums`）与柔和悬停高亮：

| 元素类型 | 写法前缀 | 处理时机 | 特性说明 |
| :--- | :--- | :---: | :--- |
| 行内/块级公式 | `$...$` / `$$...$$` | 构建期 | 本地 KaTeX 字体，无网亦可渲染 |
| 架构与统计图表 | ```` ```mermaid ```` | 浏览器按需 | 支持图注、放大灯箱与暗色重绘 |
| 多行代码块 | ```` ```lang ```` | 构建期 + 交互 | >= 8 行显行号，支持 `Shift` 连选高亮 |
| 语义提示框 | `> [!NOTE]` 等 | 构建期 | 五档单色边框层级，兼容内部公式 |

写作发布前的核对任务清单：

- [x] 正文段落、标题与目录锚点自检通过
- [x] 数学公式与 Mermaid 图注在浅色/深色模式下均清晰可读
  - [x] 检查流程图文字换行与箭头对比度
  - [ ] 归档旧草稿并提交最终版本

<details>
<summary>展开查看：常用 Frontmatter 模板示例</summary>

新建文章时直接复制到 `.md` 文件顶部即可，其中 `featured` 控制是否进入首页精选，`draft` 为 `true` 时仅本地可见、不会公开索引：

```yaml
---
title: '你的文章标题'
description: '一句概括文章核心问题的导语'
pubDate: '2026-04-12'
tags: ['工程实践', 'Notes']
featured: false
draft: false
---
```

</details>

## 配图与脚注规范

独立成段的 Markdown 图片会自动升格为 `<figure>` 并以 `alt` 文本作为下方图注，点击图片可在模糊遮罩灯箱中放大查看（按 `Esc` 关闭）：

![晨光与树影，静态资源经 Astro 构建压缩并以居中图注呈现](../../assets/photos/photo-01.jpg)

[^1]: 构建期的 KaTeX 与 Shiki 代码高亮均为静态 HTML 输出，即使读者禁用客户端脚本也能正常阅读正文、公式与表格。
[^2]: 脚注区默认不会出现在右侧章节目录及 <kbd>Ctrl</kbd>+<kbd>K</kbd> 的 `#` 跳转列表中，避免干扰正文大纲浏览。
