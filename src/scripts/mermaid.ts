type MermaidThemeVars = Record<string, string | boolean | Record<string, string>>;

let mermaidSeq = 0;

/**
 * Returns monochrome warm-paper light/dark theme variables for Mermaid diagrams.
 */
export function getMermaidThemeVars(isDark: boolean): MermaidThemeVars {
	const fontFamily =
		'-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", "PingFang SC", sans-serif';
	if (isDark) {
		return {
			darkMode: true,
			background: '#1d1d1b',
			fontFamily,
			fontSize: '14px',
			primaryColor: '#262624',
			primaryTextColor: '#ededeb',
			primaryBorderColor: '#5c5a54',
			secondaryColor: '#181816',
			secondaryTextColor: '#ededeb',
			secondaryBorderColor: '#484742',
			tertiaryColor: '#1d1d1b',
			tertiaryTextColor: '#cbc9c4',
			tertiaryBorderColor: '#3c3b37',
			lineColor: '#97958f',
			textColor: '#ededeb',
			mainBkg: '#262624',
			nodeBorder: '#5c5a54',
			clusterBkg: '#161614',
			clusterBorder: '#3c3b37',
			edgeLabelBackground: '#1d1d1b',
			actorBkg: '#262624',
			actorBorder: '#5c5a54',
			actorTextColor: '#ededeb',
			actorLineColor: '#484742',
			signalColor: '#ededeb',
			signalTextColor: '#ededeb',
			labelBoxBkgColor: '#262624',
			labelBoxBorderColor: '#484742',
			labelTextColor: '#ededeb',
			loopTextColor: '#cbc9c4',
			noteBkgColor: '#2c2c29',
			noteBorderColor: '#5c5a54',
			noteTextColor: '#ededeb',
			activationBkgColor: '#333330',
			activationBorderColor: '#7b7972',
			pie1: '#ededeb',
			pie2: '#b8b6af',
			pie3: '#87857f',
			pie4: '#5c5a54',
			pie5: '#3d3c38',
			pie6: '#2c2c2a',
			pieStrokeColor: '#1d1d1b',
			pieOuterStrokeColor: '#484742',
			xyChart: {
				backgroundColor: 'transparent',
				titleColor: '#ededeb',
				xAxisLabelColor: '#97958f',
				xAxisTitleColor: '#cbc9c4',
				xAxisTickColor: '#3c3b37',
				xAxisLineColor: '#3c3b37',
				yAxisLabelColor: '#97958f',
				yAxisTitleColor: '#cbc9c4',
				yAxisTickColor: '#3c3b37',
				yAxisLineColor: '#3c3b37',
				plotColorPalette: '#ededeb, #97958f, #5c5a54, #3c3b37',
			},
		};
	}

	return {
		darkMode: false,
		background: '#f3f2ee',
		fontFamily,
		fontSize: '14px',
		primaryColor: '#faf9f6',
		primaryTextColor: '#1a1917',
		primaryBorderColor: '#a8a59d',
		secondaryColor: '#ebeae4',
		secondaryTextColor: '#1a1917',
		secondaryBorderColor: '#b9b6ae',
		tertiaryColor: '#f3f2ee',
		tertiaryTextColor: '#3d3c38',
		tertiaryBorderColor: '#c7c4bc',
		lineColor: '#6e6c66',
		textColor: '#1a1917',
		mainBkg: '#faf9f6',
		nodeBorder: '#a8a59d',
		clusterBkg: '#ebeae4',
		clusterBorder: '#c7c4bc',
		edgeLabelBackground: '#f3f2ee',
		actorBkg: '#faf9f6',
		actorBorder: '#a8a59d',
		actorTextColor: '#1a1917',
		actorLineColor: '#b9b6ae',
		signalColor: '#1a1917',
		signalTextColor: '#1a1917',
		labelBoxBkgColor: '#faf9f6',
		labelBoxBorderColor: '#b9b6ae',
		labelTextColor: '#1a1917',
		loopTextColor: '#3d3c38',
		noteBkgColor: '#ebeae4',
		noteBorderColor: '#b9b6ae',
		noteTextColor: '#1a1917',
		activationBkgColor: '#ebeae4',
		activationBorderColor: '#8d8a82',
		pie1: '#1a1917',
		pie2: '#4e4c47',
		pie3: '#7a7770',
		pie4: '#a3a098',
		pie5: '#cac7bf',
		pie6: '#e4e2dc',
		pieStrokeColor: '#f3f2ee',
		pieOuterStrokeColor: '#b9b6ae',
		xyChart: {
			backgroundColor: 'transparent',
			titleColor: '#1a1917',
			xAxisLabelColor: '#6e6c66',
			xAxisTitleColor: '#3d3c38',
			xAxisTickColor: '#c7c4bc',
			xAxisLineColor: '#c7c4bc',
			yAxisLabelColor: '#6e6c66',
			yAxisTitleColor: '#3d3c38',
			yAxisTickColor: '#c7c4bc',
			yAxisLineColor: '#c7c4bc',
			plotColorPalette: '#1a1917, #6e6c66, #a3a098, #cac7bf',
		},
	};
}

/**
 * Lazy-loads Mermaid when diagram blocks exist and keeps SVGs synced with data-theme.
 */
export async function setupMermaid(
	blocks: HTMLElement[],
	signal: AbortSignal,
	onOpenDiagram: (block: HTMLElement, fig: Element | null) => void
): Promise<void> {
	const { default: mermaid } = await import('mermaid');
	if (signal.aborted) return;

	let renderChain = Promise.resolve();

	const queueRender = () => {
		renderChain = renderChain.then(async () => {
			if (signal.aborted) return;
			const isDark = document.documentElement.dataset.theme === 'dark';
			mermaid.initialize({
				startOnLoad: false,
				securityLevel: 'strict',
				theme: 'base',
				flowchart: {
					htmlLabels: true,
					curve: 'basis',
					padding: 14,
				},
				sequence: {
					mirrorActors: false,
					bottomMarginAdj: 10,
				},
				themeVariables: getMermaidThemeVars(isDark),
			});

			for (const block of blocks) {
				if (signal.aborted) return;
				const src = block.dataset.mermaidSrc || '';
				if (!src) continue;
				mermaidSeq += 1;
				const svgId = `mermaid-svg-${mermaidSeq}`;
				try {
					const { svg } = await mermaid.render(svgId, src);
					if (signal.aborted) return;
					block.innerHTML = svg;
					block.classList.add('is-rendered');

					const svgEl = block.querySelector('svg');
					if (svgEl) {
						svgEl.style.maxWidth = '100%';
						svgEl.style.height = 'auto';
						svgEl.style.backgroundColor = 'transparent';
					}

					const fig = block.closest('.mermaid-figure');
					if (fig && !fig.querySelector('.mermaid-zoom-btn')) {
						const zoomBtn = document.createElement('button');
						zoomBtn.type = 'button';
						zoomBtn.className = 'mermaid-zoom-btn';
						zoomBtn.setAttribute('aria-label', '放大查看图表');
						zoomBtn.title = '放大查看';
						zoomBtn.innerHTML =
							'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" x2="14" y1="3" y2="10"></line><line x1="3" x2="10" y1="21" y2="14"></line></svg>';
						zoomBtn.addEventListener('click', () => onOpenDiagram(block, fig), { signal });
						fig.appendChild(zoomBtn);
					}
				} catch {
					document.getElementById(`d${svgId}`)?.remove();
					block.classList.remove('is-rendered');
					block.replaceChildren();
					const errBox = document.createElement('div');
					errBox.className = 'mermaid-error';
					const errLabel = document.createElement('div');
					errLabel.className = 'mermaid-error-label';
					errLabel.textContent = '图表渲染失败，以下为原始定义';
					const fallback = document.createElement('pre');
					fallback.className = 'mermaid-fallback';
					fallback.textContent = src;
					errBox.append(errLabel, fallback);
					block.appendChild(errBox);
				}
			}
		});
	};

	queueRender();

	const observer = new MutationObserver((mutations) => {
		for (const m of mutations) {
			if (m.attributeName === 'data-theme') {
				queueRender();
				break;
			}
		}
	});
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-theme'],
	});
	signal.addEventListener('abort', () => observer.disconnect(), { once: true });
}
