export const READING_STORAGE_KEY = 'meovvoof_reading_v1';

export interface ReadingRecord {
	percent: number;
	completed?: boolean;
	updatedAt?: number;
}

/**
 * Loads per-article reading progress records from localStorage.
 */
export function loadReadingRecords(): Record<string, ReadingRecord> {
	try {
		const raw = localStorage.getItem(READING_STORAGE_KEY);
		const parsed: unknown = raw ? JSON.parse(raw) : {};
		if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
			return parsed as Record<string, ReadingRecord>;
		}
	} catch {}
	return {};
}

/**
 * Persists reading progress percentage and completion state for an article slug.
 */
export function saveReadingProgress(slug: string, percent: number): void {
	if (!slug) return;
	try {
		const records = loadReadingRecords();
		const prev = records[slug] || { percent: 0 };
		records[slug] = {
			percent,
			completed: Boolean(prev.completed || percent >= 90),
			updatedAt: Date.now(),
		};
		localStorage.setItem(READING_STORAGE_KEY, JSON.stringify(records));
	} catch {}
}
