export const SITE_TITLE = 'meovvoof';
export const SITE_DESCRIPTION = '软件工程、系统实践与生活随拍。';
export const SITE_URL = 'https://meovvoof.github.io';
export const GITHUB_USERNAME = 'meovvoof';
export const GITHUB_URL = 'https://github.com/meovvoof';

export const AUTHOR = {
	name: 'meovvoof',
	tags: ['工程', '工具链', '随拍'],
	catStatuses: [
		'// 窗边晒太阳中...',
		'// meow.exe running',
		'// 0 warnings, 1 cat',
		'// purring on port 8080',
	],
	bioLine1: '平时在代码和系统之间折腾，比起花哨的抽象，更在意半年后还改得动。',
	bioLine2BeforeNow: '这里记排障、部署，以及和 AI 写代码的笔记；最近在忙什么写在',
	bioNowLabel: '近况',
	bioLine2AfterNow: '里。',
};

export interface NowToolItem {
	label: string;
	detail: string;
}

export interface NowToolGroup {
	groupTitle: string;
	items: NowToolItem[];
}

export const NOW_DATA = {
	updated: '2026.12',
	subtitle: '最近在忙什么、平时用些什么工具，顺便写几句关于这个站的事。',
	nowItems: [
		'把日常开发里踩过的坑和工程笔记整理成纯文本 Markdown，留一份可长期检索的记录。',
		'写代码已经离不开 AI 辅助，但现在更习惯让它帮我做减法，少写点用不上的抽象层。',
		'刚把个人博客重新做了一遍，后续慢慢把零碎笔记和开源小工具补发上来。',
		'周末天气好的话还是会出门转转，带相机随便拍几张。',
	],
	toolGroups: [
		{
			groupTitle: '开发栈',
			items: [
				{ label: 'TypeScript / Node', detail: '平时写前端界面、脚手架和自动化脚本用得最多。' },
				{ label: 'Astro / Static Web', detail: '内容型网站首选，零运行时负担，构建产物干净。' },
				{ label: 'Docker / Linux / WSL2', detail: '本地开发环境和部署里重复两次以上的活，一般都会顺手写成脚本。' },
			],
		},
		{
			groupTitle: '平时怎么写',
			items: [
				{ label: 'AI 辅助编程', detail: '写代码前拿来对思路，写完让它挑过度设计的毛病，比自己闷头想快不少。' },
				{ label: 'Markdown + 静态构建', detail: '所有文章都是纯文本文件，放进 Git 里心里踏实，换什么框架都能直接带走。' },
			],
		},
		{
			groupTitle: '字体',
			items: [
				{
					label: 'IBM Plex Mono',
					detail: '代码、日期和编号使用风格接近 TX-02 的等宽字（本机装有 TX-02 时优先启用），并开启数字对齐。',
				},
				{
					label: 'Charter / 系统衬线',
					detail: '英文与数字优先使用系统衬线（macOS Charter、Windows Georgia，缺失时回退自托管 Charis SIL），中文配系统宋体与浅米色底。',
				},
			],
		},
	] as NowToolGroup[],
	aboutSiteRows: [
		{ label: '构建', value: 'Astro 静态生成，原生 CSS 变量配合少量轻量交互脚本。' },
		{ label: '搜索', value: '构建时生成静态 JSON 索引，按 Ctrl K 即可全站检索，不依赖外部服务。' },
		{ label: '配色', value: '浅色 #faf9f6，深色 #141414，干脆没加彩色主题色，靠字号和留白拉开层次。' },
		{ label: '隐私', value: '没加统计脚本和广告。文章读到哪一页、哪些看过了，只记在你自己的浏览器里。' },
	],
};
