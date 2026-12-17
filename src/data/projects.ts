export interface Project {
	index: string;
	name: string;
	summary: string;
	detail: string;
	category: 'app' | 'tool';
	repo: string;
	url: string;
	stack: string[];
	icon: 'terminal' | 'gamepad' | 'layers' | 'layout' | 'palette' | 'box';
	featured?: boolean;
	postSlug?: string;
}

// Replace these starter items with your own repositories as you build them.
export const PROJECTS: Project[] = [
	{
		index: '01',
		name: 'Minimal Blog',
		summary: '当前你正在看的静态个人博客模板，克制、轻快、无需数据库',
		detail:
			'基于 Astro 静态构建，使用纯 CSS 自定义属性实现浅色纸感与深色阅读模式，内置离线 Ctrl K 检索、目录追踪与本地阅读进度记忆。',
		category: 'app',
		repo: 'meovvoof/meovvoof.github.io',
		url: 'https://github.com/meovvoof/meovvoof.github.io',
		stack: ['Astro', 'TypeScript', 'GitHub Actions'],
		icon: 'layout',
		featured: true,
		postSlug: 'blog-writing-workflow',
	},
	{
		index: '02',
		name: 'Dotfiles & WSL',
		summary: '跨机器一键初始化 WSL2、Shell 与开发工具链的配置合集',
		detail:
			'把日常顺手的 zsh、git 别名、SSH 代理与 Node 版本管理收拢在一起，换新环境十分钟就能进入写作和开发状态。',
		category: 'app',
		repo: 'meovvoof/dotfiles',
		url: 'https://github.com/meovvoof',
		stack: ['Shell', 'WSL2', 'Git'],
		icon: 'terminal',
		featured: true,
		postSlug: 'wsl2-dev-environment',
	},
	{
		index: '03',
		name: 'Paper Palette',
		summary: '一套面向长文阅读的零彩色中性灰阶 CSS Token 规范',
		detail:
			'分别调校暖纸白（#faf9f6）与墨黑（#141414）两套对比度，把层级留给字重、边框和间距，而不是高亮颜色。',
		category: 'tool',
		repo: 'paper-palette',
		url: 'https://github.com/meovvoof',
		stack: ['CSS Variables', 'Typography'],
		icon: 'palette',
		featured: true,
		postSlug: 'css-monochrome-typography',
	},
	{
		index: '04',
		name: 'Prompt Review Checklist',
		summary: '让 AI 先质疑过度设计的结构化自检清单',
		detail:
			'整理了重构、删减抽象层和边界检查的常用提示词，在写代码前后用来对齐复杂度，避免生成一堆用不上的包装类。',
		category: 'tool',
		repo: 'prompt-checklist',
		url: 'https://github.com/meovvoof',
		stack: ['AI Coding', 'Markdown'],
		icon: 'layers',
		featured: true,
		postSlug: 'ai-coding-simplicity',
	},
	{
		index: '05',
		name: 'Pages Deploy Action',
		summary: '开箱即用的 GitHub Pages 静态站点自动构建工作流',
		detail:
			'监听 main 分支推送，自动缓存依赖、编译产物并发布到 github-pages 环境，无需手动维护 gh-pages 分支。',
		category: 'tool',
		repo: 'pages-workflow',
		url: 'https://github.com/meovvoof',
		stack: ['GitHub Actions', 'YAML'],
		icon: 'box',
		featured: false,
		postSlug: 'git-workflow-and-ssh-notes',
	},
	{
		index: '06',
		name: 'Local Search Indexer',
		summary: '零依赖的构建期静态搜索索引生成器',
		detail:
			'在 Astro 构建阶段提取文章正文、标签和项目元数据生成轻量 JSON，浏览器端支持即时模糊匹配与键盘导航。',
		category: 'tool',
		repo: 'local-search-index',
		url: 'https://github.com/meovvoof',
		stack: ['Astro Endpoint', 'Vanilla JS'],
		icon: 'gamepad',
		featured: false,
	},
];
