import type { APIRoute } from 'astro';
import { PROJECTS } from '../data/projects';
import { formatYearMonth, getPublishedPosts, stripMarkdown } from '../utils/posts';

export const GET: APIRoute = async () => {
	const posts = await getPublishedPosts();

	const postItems = posts.map((post) => ({
		type: 'post',
		title: post.data.title,
		description: post.data.description,
		url: `/posts/${post.id}/`,
		meta: formatYearMonth(post.data.pubDate),
		featured: Boolean(post.data.featured),
		tags: post.data.tags ?? [],
		excerpt: stripMarkdown(post.body).slice(0, 260),
	}));

	const projectItems = PROJECTS.map((project) => ({
		type: 'project',
		title: project.name,
		description: project.summary,
		url: '/projects',
		meta: project.repo,
		tags: project.stack,
		excerpt: project.detail,
	}));

	const pageItems = [
		{ type: 'page', title: '首页', description: '个人简介、精选文章、项目与随拍', url: '/', meta: '/', tags: [], excerpt: '' },
		{ type: 'page', title: '文章归档', description: '按标签和年份浏览全部文章', url: '/posts', meta: '/posts', tags: [], excerpt: '' },
		{ type: 'page', title: '项目', description: '业余应用、组件与工程小工具', url: '/projects', meta: '/projects', tags: [], excerpt: '' },
		{ type: 'page', title: '相册', description: '日常随拍与胶片视图', url: '/photos', meta: '/photos', tags: [], excerpt: '' },
		{ type: 'page', title: '近况', description: '最近在忙什么、常用工具与关于本站', url: '/now', meta: '/now', tags: [], excerpt: '' },
	];

	return new Response(JSON.stringify([...postItems, ...projectItems, ...pageItems]), {
		headers: {
			'Content-Type': 'application/json; charset=utf-8',
		},
	});
};
