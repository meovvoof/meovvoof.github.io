import { navigate } from 'astro:transitions/client';
import { setupMermaid } from './mermaid';
import { loadReadingRecords, saveReadingProgress } from './readingStorage';

const LINE_NUMBER_THRESHOLD = 8;
const COPY_ICON_MARKUP =
	'<svg class="icon-copy" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>' +
	'<svg class="icon-check" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';

let articleAbort: AbortController | null = null;
const headingTimers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

function clearHeadingTimers() {
	headingTimers.forEach((timer) => clearTimeout(timer));
	headingTimers.clear();
}

function createArticleLightbox(signal: AbortSignal) {
	const lightbox = document.getElementById('article-lightbox');
	const lbStage = document.getElementById('article-lb-stage');
	const lbCaption = document.getElementById('article-lb-caption');
	const lbClose = document.getElementById('article-lb-close');

	function close() {
		if (!lightbox || lightbox.hidden) return;
		lightbox.hidden = true;
		lightbox.setAttribute('aria-hidden', 'true');
		document.documentElement.classList.remove('modal-open');
		if (lbStage) lbStage.replaceChildren();
		if (lbCaption) {
			lbCaption.textContent = '';
			lbCaption.hidden = true;
		}
	}

	function show(contentNode: Node, captionText = '') {
		if (!lightbox || !lbStage || !lbCaption) return;
		lbStage.replaceChildren(contentNode);
		const trimmed = captionText.trim();
		lbCaption.textContent = trimmed;
		lbCaption.hidden = !trimmed;
		lightbox.hidden = false;
		lightbox.setAttribute('aria-hidden', 'false');
		document.documentElement.classList.add('modal-open');
	}

	function openImage(imgEl: HTMLImageElement, captionText: string) {
		const zoomImg = document.createElement('img');
		zoomImg.src = imgEl.currentSrc || imgEl.src;
		zoomImg.alt = imgEl.alt || '';
		show(zoomImg, captionText);
	}

	function openDiagram(block: HTMLElement, fig: Element | null) {
		const svg = block.querySelector('svg');
		if (!svg) return;
		const clone = svg.cloneNode(true) as SVGElement;
		const origId = clone.getAttribute('id');
		if (origId) {
			clone.setAttribute('id', 'lb-mermaid-svg');
			clone.querySelectorAll('style').forEach((styleNode) => {
				if (styleNode.textContent) {
					styleNode.textContent = styleNode.textContent.replaceAll(origId, 'lb-mermaid-svg');
				}
			});
		}
		clone.style.maxWidth = '100%';
		clone.style.width = '100%';
		clone.style.height = 'auto';
		const card = document.createElement('div');
		card.className = 'article-lb-svg-card';
		card.appendChild(clone);
		const caption = fig?.querySelector('.mermaid-caption')?.textContent || '';
		show(card, caption);
	}

	lbClose?.addEventListener('click', close, { signal });
	lightbox?.addEventListener(
		'click',
		(e) => {
			if (e.target === lightbox) close();
		},
		{ signal }
	);
	document.addEventListener(
		'keydown',
		(e) => {
			if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
				e.preventDefault();
				e.stopImmediatePropagation();
				close();
			}
		},
		{ signal, capture: true }
	);

	return { openImage, openDiagram };
}

function enhanceHeadings(proseEl: HTMLElement, signal: AbortSignal) {
	const proseHeadings = Array.from(
		proseEl.querySelectorAll<HTMLElement>('h2[id]:not(.sr-only), h3[id]:not(.sr-only)')
	).filter((h) => !h.closest('.footnotes'));

	let h2Num = 0;
	proseHeadings.forEach((h) => {
		if (!h.dataset.headingTitle) {
			h.dataset.headingTitle = (h.textContent || '').trim();
		}
		const cleanTitle = h.dataset.headingTitle;

		if (!h.dataset.anchorBound) {
			h.dataset.anchorBound = 'true';
			h.classList.add('has-heading-anchor');

			if (h.tagName === 'H2') {
				h2Num += 1;
				const numSpan = document.createElement('span');
				numSpan.className = 'heading-num';
				numSpan.setAttribute('aria-hidden', 'true');
				numSpan.textContent = String(h2Num).padStart(2, '0');
				h.prepend(numSpan);
			}

			const anchor = document.createElement('a');
			anchor.className = 'heading-anchor';
			anchor.href = `#${encodeURIComponent(h.id)}`;
			anchor.setAttribute('aria-label', `复制「${cleanTitle}」链接`);
			anchor.title = '复制本节链接';

			const hashSpan = document.createElement('span');
			hashSpan.className = 'anchor-hash';
			hashSpan.setAttribute('aria-hidden', 'true');
			hashSpan.textContent = '#';

			const checkSpan = document.createElement('span');
			checkSpan.className = 'anchor-check';
			checkSpan.setAttribute('aria-hidden', 'true');
			checkSpan.textContent = '✓';

			anchor.append(hashSpan, checkSpan);
			h.prepend(anchor);
		}

		const anchor = h.querySelector<HTMLAnchorElement>('.heading-anchor');
		anchor?.addEventListener(
			'click',
			(e) => {
				e.preventDefault();
				const hash = `#${encodeURIComponent(h.id)}`;
				try {
					history.replaceState(null, '', hash);
				} catch {}
				h.scrollIntoView({ behavior: 'smooth', block: 'start' });

				const url = `${window.location.origin}${window.location.pathname}${hash}`;
				navigator.clipboard?.writeText(url).catch(() => {});

				const prevTimer = headingTimers.get(h);
				if (prevTimer) clearTimeout(prevTimer);

				h.classList.remove('is-copied');
				void h.offsetWidth;
				h.classList.add('is-copied');

				const timer = setTimeout(() => {
					h.classList.remove('is-copied');
					headingTimers.delete(h);
				}, 1800);
				headingTimers.set(h, timer);
			},
			{ signal }
		);
	});
}

function enhanceCodeBlocks(proseEl: HTMLElement, signal: AbortSignal) {
	proseEl.querySelectorAll('pre').forEach((pre) => {
		if (pre.closest('.mermaid-block')) return;

		const code = pre.querySelector('code');
		if (code && !code.dataset.linesBound) {
			const lines = Array.from(code.querySelectorAll<HTMLElement>('.line'));
			if (lines.length) {
				code.dataset.linesBound = 'true';
				if (lines.length >= LINE_NUMBER_THRESHOLD) {
					pre.classList.add('has-line-numbers');
					if (lines.length >= 100) {
						pre.classList.add('has-3-digits');
					}
				}

				Array.from(code.childNodes).forEach((node) => {
					if (node.nodeType === Node.TEXT_NODE && !(node.textContent || '').trim()) {
						node.remove();
					}
				});

				let anchorIdx = -1;
				lines.forEach((lineEl, lineIdx) => {
					lineEl.addEventListener(
						'click',
						(e) => {
							if (e.shiftKey && anchorIdx !== -1) {
								window.getSelection()?.removeAllRanges();
								const start = Math.min(anchorIdx, lineIdx);
								const end = Math.max(anchorIdx, lineIdx);
								lines.forEach((l, i) => {
									l.classList.toggle('is-highlighted', i >= start && i <= end);
								});
								return;
							}
							const wasSole =
								lineEl.classList.contains('is-highlighted') &&
								lines.filter((l) => l.classList.contains('is-highlighted')).length === 1;
							lines.forEach((l) => l.classList.remove('is-highlighted'));
							if (!wasSole) {
								lineEl.classList.add('is-highlighted');
								anchorIdx = lineIdx;
							} else {
								anchorIdx = -1;
							}
						},
						{ signal }
					);
				});
			}
		}

		if (pre.parentElement?.classList.contains('code-block-wrap')) return;
		const wrap = document.createElement('div');
		wrap.className = 'code-block-wrap';
		pre.parentNode?.insertBefore(wrap, pre);
		wrap.appendChild(pre);

		const rawLang = (pre.getAttribute('data-language') || '').trim().toLowerCase();
		if (rawLang && !['plaintext', 'text', 'txt'].includes(rawLang)) {
			const langSpan = document.createElement('span');
			langSpan.className = 'code-lang mono';
			langSpan.setAttribute('aria-hidden', 'true');
			langSpan.textContent = rawLang;
			wrap.appendChild(langSpan);
		}

		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'code-copy-btn';
		btn.setAttribute('aria-label', '复制代码');
		btn.title = '复制代码';
		btn.innerHTML = COPY_ICON_MARKUP;

		let copyTimer: ReturnType<typeof setTimeout> | null = null;
		btn.addEventListener(
			'click',
			() => {
				const lineNodes = Array.from(pre.querySelectorAll<HTMLElement>('.line'));
				const c = pre.querySelector('code');
				const text = lineNodes.length
					? lineNodes.map((l) => l.textContent ?? '').join('\n')
					: c
						? c.innerText
						: pre.innerText;
				navigator.clipboard?.writeText(text).catch(() => {});
				if (copyTimer) clearTimeout(copyTimer);
				btn.classList.add('is-copied');
				btn.setAttribute('aria-label', '已复制');
				btn.title = '已复制';
				copyTimer = setTimeout(() => {
					btn.classList.remove('is-copied');
					btn.setAttribute('aria-label', '复制代码');
					btn.title = '复制代码';
					copyTimer = null;
				}, 1600);
			},
			{ signal }
		);
		wrap.appendChild(btn);
	});
}

function enhanceTables(proseEl: HTMLElement) {
	proseEl.querySelectorAll('table').forEach((table) => {
		if (table.parentElement?.classList.contains('table-wrap')) return;
		const wrap = document.createElement('div');
		wrap.className = 'table-wrap';
		table.parentNode?.insertBefore(wrap, table);
		wrap.appendChild(table);
	});
}

function enhanceImages(
	proseEl: HTMLElement,
	signal: AbortSignal,
	openImage: (imgEl: HTMLImageElement, caption: string) => void
) {
	proseEl.querySelectorAll<HTMLImageElement>('img').forEach((img) => {
		if (img.closest('a') || img.closest('.mermaid-block')) return;

		const parentP = img.parentElement;
		if (parentP && parentP.tagName === 'P' && !parentP.closest('figure')) {
			const hasSiblingContent = Array.from(parentP.childNodes).some((node) => {
				if (node === img) return false;
				if (node.nodeType === Node.TEXT_NODE) {
					return Boolean((node.textContent || '').trim());
				}
				return true;
			});
			if (!hasSiblingContent) {
				const fig = document.createElement('figure');
				fig.className = 'prose-figure';
				parentP.parentNode?.insertBefore(fig, parentP);
				fig.appendChild(img);
				const altText = (img.getAttribute('alt') || '').trim();
				if (altText) {
					const caption = document.createElement('figcaption');
					caption.textContent = altText;
					fig.appendChild(caption);
				}
				parentP.remove();
			}
		}

		if (img.dataset.zoomBound) return;
		img.dataset.zoomBound = 'true';
		img.classList.add('is-zoomable');
		img.tabIndex = 0;

		const resolveCaption = () =>
			img.closest('figure')?.querySelector('figcaption')?.textContent || img.alt || '';
		img.addEventListener('click', () => openImage(img, resolveCaption()), { signal });
		img.addEventListener(
			'keydown',
			(e) => {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					openImage(img, resolveCaption());
				}
			},
			{ signal }
		);
	});
}

function bindCopyButton(btn: HTMLElement | null, getText: () => string, signal: AbortSignal) {
	if (!btn) return;
	const original = btn.textContent || '';
	btn.addEventListener(
		'click',
		() => {
			if (!navigator.clipboard) return;
			navigator.clipboard.writeText(getText()).then(() => {
				btn.textContent = '已复制 ✓';
				btn.classList.add('is-copied');
				setTimeout(() => {
					btn.textContent = original;
					btn.classList.remove('is-copied');
				}, 1600);
			});
		},
		{ signal }
	);
}

/**
 * Initializes interactive reading features, prose enhancements, and keyboard navigation.
 */
export function initArticlePage(): void {
	articleAbort?.abort();
	clearHeadingTimers();
	document.documentElement.classList.remove('modal-open');

	const articleEl = document.querySelector<HTMLElement>('[data-article-slug]');
	if (!articleEl) {
		document.documentElement.dataset.scrolledArticle = 'false';
		return;
	}

	const controller = new AbortController();
	articleAbort = controller;
	const { signal } = controller;

	const proseEl = document.getElementById('article-prose');
	const slug = articleEl.dataset.articleSlug || '';
	const prevUrl = articleEl.dataset.prevUrl || '';
	const nextUrl = articleEl.dataset.nextUrl || '';
	const lightbox = createArticleLightbox(signal);

	if (proseEl) {
		enhanceHeadings(proseEl, signal);
		enhanceCodeBlocks(proseEl, signal);
		enhanceTables(proseEl);
		enhanceImages(proseEl, signal, lightbox.openImage);

		const mermaidBlocks = Array.from(
			proseEl.querySelectorAll<HTMLElement>('.mermaid-block[data-mermaid-src]')
		);
		if (mermaidBlocks.length > 0) {
			setupMermaid(mermaidBlocks, signal, lightbox.openDiagram);
		}
	}

	bindCopyButton(document.getElementById('copy-link-btn'), () => window.location.href, signal);
	const citeBtn = document.getElementById('copy-cite-btn');
	bindCopyButton(citeBtn, () => citeBtn?.dataset.citation || window.location.href, signal);

	const titleEl = document.getElementById('article-top-title');
	const headerSectionEl = document.getElementById('header-active-section');
	const pctEl = document.getElementById('read-progress-pct');
	const circleEl = document.getElementById('read-progress-circle');
	const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-target]'));
	const headingEls = tocLinks
		.map((link) => (link.dataset.tocTarget ? document.getElementById(link.dataset.tocTarget) : null))
		.filter((el): el is HTMLElement => Boolean(el));

	const circumference = 37.699;
	const resumeBar = document.getElementById('resume-reading-bar');
	const resumePctEl = document.getElementById('resume-pct');

	if (slug && resumeBar && resumePctEl) {
		const existing = loadReadingRecords()[slug];
		if (existing && existing.percent >= 8 && existing.percent <= 94) {
			resumePctEl.textContent = String(existing.percent);
			resumeBar.hidden = false;
			resumeBar.addEventListener(
				'click',
				() => {
					if (!proseEl) return;
					const start = proseEl.offsetTop - 90;
					const span = Math.max(1, proseEl.offsetHeight - window.innerHeight * 0.65);
					window.scrollTo({
						top: start + (span * existing.percent) / 100,
						behavior: 'smooth',
					});
				},
				{ signal }
			);
		}
	}

	function updateReadingState() {
		const scrollY = window.scrollY;

		if (titleEl) {
			const rect = titleEl.getBoundingClientRect();
			document.documentElement.dataset.scrolledArticle = rect.bottom < 64 ? 'true' : 'false';
		}

		let pct = 0;
		if (proseEl) {
			const start = proseEl.offsetTop - 100;
			const end = proseEl.offsetTop + proseEl.offsetHeight - window.innerHeight * 0.72;
			const total = Math.max(1, end - start);
			pct = Math.max(0, Math.min(100, Math.round(((scrollY - start) / total) * 100)));
		}

		if (pctEl) pctEl.textContent = `${pct}%`;
		if (circleEl) {
			circleEl.style.strokeDashoffset = String(circumference - (pct / 100) * circumference);
		}

		if (pct > 0) saveReadingProgress(slug, pct);

		if (headingEls.length > 0) {
			let currentId = headingEls[0].id;
			let currentText = headingEls[0].dataset.headingTitle || headingEls[0].textContent || '';
			for (const h of headingEls) {
				if (h.getBoundingClientRect().top <= 130) {
					currentId = h.id;
					currentText = h.dataset.headingTitle || h.textContent || '';
				} else {
					break;
				}
			}
			tocLinks.forEach((link) => {
				link.classList.toggle('is-active', link.dataset.tocTarget === currentId);
			});
			if (headerSectionEl) {
				headerSectionEl.textContent = currentText;
			}
		}
	}

	updateReadingState();
	window.addEventListener('scroll', updateReadingState, { passive: true, signal });
	window.addEventListener('resize', updateReadingState, { passive: true, signal });

	const toggleZen = () => document.documentElement.classList.toggle('zen-mode');
	const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

	document.getElementById('zen-toggle-btn')?.addEventListener('click', toggleZen, { signal });
	document.getElementById('zen-exit-btn')?.addEventListener('click', toggleZen, { signal });
	document.getElementById('scroll-top-btn')?.addEventListener('click', scrollToTop, { signal });
	document.getElementById('header-back-to-top')?.addEventListener('click', scrollToTop, { signal });

	document.addEventListener(
		'keydown',
		(e) => {
			const target = e.target as HTMLElement | null;
			if (
				target &&
				(target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
			) {
				return;
			}
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			const key = e.key.toLowerCase();
			if (key === 'z') {
				e.preventDefault();
				toggleZen();
			} else if (e.key === '[' && prevUrl) {
				e.preventDefault();
				navigate(prevUrl);
			} else if (e.key === ']' && nextUrl) {
				e.preventDefault();
				navigate(nextUrl);
			}
		},
		{ signal }
	);
}

/**
 * Tears down article listeners and resets transient modal/timer state before page swap.
 */
export function cleanupArticlePage(): void {
	articleAbort?.abort();
	articleAbort = null;
	clearHeadingTimers();
	document.documentElement.classList.remove('modal-open');
}
