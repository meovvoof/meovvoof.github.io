import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPostEntry = CollectionEntry<'blog'>;

/**
 * Returns all non-draft blog posts sorted by publication date descending.
 */
export async function getPublishedPosts(): Promise<BlogPostEntry[]> {
	const posts = await getCollection('blog', ({ data }) => !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/**
 * Estimates reading time in minutes from mixed CJK and Latin markdown content.
 */
export function estimateReadingMinutes(body = ''): number {
	const plain = stripMarkdown(body);
	const cjkMatches = plain.match(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g);
	const cjkCount = cjkMatches ? cjkMatches.length : 0;
	const withoutCjk = plain.replace(/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g, ' ');
	const latinWords = withoutCjk.trim() ? withoutCjk.trim().split(/\s+/).length : 0;
	const minutes = Math.ceil(cjkCount / 350 + latinWords / 200);
	return Math.max(1, minutes);
}

/**
 * Formats date as YYYY.MM
 */
export function formatYearMonth(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	return `${y}.${m}`;
}

/**
 * Formats date as MM.DD
 */
export function formatMonthDay(date: Date): string {
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${m}.${d}`;
}

/**
 * Formats date as YYYY.MM.DD
 */
export function formatFullDate(date: Date): string {
	const y = date.getFullYear();
	const m = String(date.getMonth() + 1).padStart(2, '0');
	const d = String(date.getDate()).padStart(2, '0');
	return `${y}.${m}.${d}`;
}

/**
 * Returns related posts ranked by shared tag count, falling back to recency.
 */
export function getRelatedPosts(
	current: BlogPostEntry,
	allPosts: BlogPostEntry[],
	limit = 3
): BlogPostEntry[] {
	const currentTags = new Set(current.data.tags ?? []);
	return allPosts
		.filter((post) => post.id !== current.id)
		.map((post) => {
			const shared = (post.data.tags ?? []).filter((tag) => currentTags.has(tag)).length;
			return { post, shared };
		})
		.sort((a, b) => {
			if (b.shared !== a.shared) return b.shared - a.shared;
			return b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf();
		})
		.slice(0, limit)
		.map((entry) => entry.post);
}

/**
 * Strips common Markdown syntax to produce clean plain-text excerpts for search indexing.
 */
export function stripMarkdown(body = ''): string {
	return body
		.replace(/^---[\s\S]*?---\s*/m, '')
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/\$\$[\s\S]*?\$\$/g, ' ')
		.replace(/`([^`]+)`/g, '$1')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][^\n]*/gi, ' ')
		.replace(/^\[\^[^\]]+\]:.*$/gm, ' ')
		.replace(/\[\^[^\]]+\]/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/^#{1,6}\s+/gm, '')
		.replace(/[*_~>-]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}
