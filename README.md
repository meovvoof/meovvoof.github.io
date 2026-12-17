# meovvoof.github.io

基于 Astro 静态生成的极简个人博客，主打零彩色暖纸 / 墨黑阅读体验，支持全站离线搜索、键盘导航与富文本技术文章排版。

## 目录结构

```text
├── public/                 # 站点图标等静态资源
├── src/
│   ├── assets/             # 头像与相册摄影原图
│   ├── components/         # 页头、页脚、全站检索与快捷键弹窗
│   ├── content/blog/       # Markdown / MDX 博客文章
│   ├── data/               # 项目与相册数据配置
│   ├── layouts/            # 基础布局与文章页布局
│   ├── pages/              # 首页、归档、项目、相册、近况、RSS 与搜索索引
│   ├── plugins/            # 自定义 Remark 插件（Mermaid 图表、GitHub 风格提示框）
│   ├── scripts/            # 模块化客户端交互（文章目录、Mermaid 重绘、本地阅读记录）
│   ├── styles/             # 全局 Token 样式（global.css）与长文排版样式（prose.css）
│   ├── types/              # 全局 Window 控制器类型声明
│   └── utils/              # 文章处理、阅读时长估算与构建信息辅助函数
└── astro.config.mjs
```

## 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动本地开发服务器 |
| `npm run build` | 构建静态站点到 `./dist/` |
| `npm run preview` | 本地预览 `./dist/` 构建产物（默认 `127.0.0.1:4321`） |

## 文章扩展语法

- **数学公式**：支持 KaTeX 行内 `$...$` 与块级 `$$...$$`（构建期静态编译，无需外部 CDN）。
- **Mermaid 图表**：使用 ` ```mermaid ` 代码块（支持 `caption="图注"`），随浅色/深色主题自动重绘并支持灯箱放大。
- **提示框（Callouts）**：支持 `> [!NOTE]`、`> [!TIP]`、`> [!IMPORTANT]`、`> [!WARNING]`、`> [!CAUTION]`。
- **代码块行号**：代码行数 `>= 8` 行自动显示右对齐行号，点击或按住 `Shift` 点击可高亮指定行/区间。
