/**
 * Remark plugin that transforms ```mermaid fenced code blocks into
 * semantic <figure class="mermaid-figure"> containers before Shiki runs,
 * preserving the raw diagram text for theme-aware client rendering.
 */
function parseCaption(meta = '') {
	if (!meta) return '';
	const quoted = meta.match(/caption\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
	if (quoted) return (quoted[1] || quoted[2] || '').trim();
	const trimmed = meta.trim();
	return trimmed;
}

function walkAndTransform(node) {
	if (!node || !Array.isArray(node.children)) return;

	node.children = node.children.map((child) => {
		if (child.type === 'code' && (child.lang || '').trim().toLowerCase() === 'mermaid') {
			const source = (child.value || '').trim();
			const caption = parseCaption(child.meta || '');

			const hChildren = [
				{
					type: 'element',
					tagName: 'div',
					properties: {
						className: ['mermaid-block'],
						'data-mermaid-src': source,
					},
					children: [
						{
							type: 'element',
							tagName: 'pre',
							properties: {
								className: ['mermaid-fallback'],
							},
							children: [{ type: 'text', value: source }],
						},
					],
				},
			];

			if (caption) {
				hChildren.push({
					type: 'element',
					tagName: 'figcaption',
					properties: {
						className: ['mermaid-caption'],
					},
					children: [{ type: 'text', value: caption }],
				});
			}

			return {
				type: 'mermaidFigure',
				data: {
					hName: 'figure',
					hProperties: {
						className: ['mermaid-figure'],
					},
					hChildren,
				},
			};
		}

		walkAndTransform(child);
		return child;
	});
}

export default function remarkMermaid() {
	return (tree) => {
		walkAndTransform(tree);
	};
}
