export interface BlogModalController {
	open: (prefill?: string) => void;
	close: () => void;
	isOpen: () => boolean;
}

export interface BlogSimpleModalController {
	open: () => void;
	close: () => void;
	isOpen: () => boolean;
}

declare global {
	interface Window {
		__toggleBlogTheme?: () => void;
		__blogSearch?: BlogModalController;
		__blogShortcuts?: BlogSimpleModalController;
		__blogLayoutBound?: boolean;
		__blogHeadSwapBound?: boolean;
	}
}

export {};
