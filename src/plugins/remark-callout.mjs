/**
 * Remark plugin that transforms GitHub-style alert blockquotes
 * (> [!NOTE], > [!TIP], > [!IMPORTANT], > [!WARNING], > [!CAUTION])
 * into monochrome editorial <aside class="callout callout-*"> elements.
 */
const CALLOUT_META = {
	note: {
		label: '备注',
		icon: [
			{ tag: 'circle', props: { cx: '12', cy: '12', r: '10' } },
			{ tag: 'path', props: { d: 'M12 16v-4' } },
			{ tag: 'path', props: { d: 'M12 8h.01' } },
		],
	},
	tip: {
		label: '提示',
		icon: [
			{
				tag: 'path',
				props: {
					d: 'M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5',
				},
			},
			{ tag: 'path', props: { d: 'M9 18h6' } },
			{ tag: 'path', props: { d: 'M10 22h4' } },
		],
	},
	important: {
		label: '重点',
		icon: [
			{ tag: 'path', props: { d: 'm19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z' } },
		],
	},
	warning: {
		label: '注意',
		icon: [
			{
				tag: 'path',
				props: {
					d: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z',
				},
			},
			{ tag: 'path', props: { d: 'M12 9v4' } },
			{ tag: 'path', props: { d: 'M12 17h.01' } },
		],
	},
	caution: {
		label: '警示',
		icon: [
			{
				tag: 'polygon',
				props: {
					points: '7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2',
				},
			},
			{ tag: 'line', props: { x1: '12', x2: '12', y1: '8', y2: '12' } },
			{ tag: 'line', props: { x1: '12', x2: '12.01', y1: '16', y2: '16' } },
		],
	},
};

const MARKER_RE = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:[ \t]+([^\n]+))?(?:\n|$)/i;

function createSvgIcon(shapes) {
	return {
		type: 'element',
		tagName: 'svg',
		properties: {
			viewBox: '0 0 24 24',
			width: '15',
			height: '15',
			fill: 'none',
			stroke: 'currentColor',
			'stroke-width': '1.8',
			'stroke-linecap': 'round',
			'stroke-linejoin': 'round',
			'aria-hidden': 'true',
		},
		children: shapes.map((s) => ({
			type: 'element',
			tagName: s.tag,
			properties: s.props,
			children: [],
		})),
	};
}

function transformBlockquote(node) {
	const firstChild = node.children?.[0];
	if (!firstChild || firstChild.type !== 'paragraph') return;
	const firstInline = firstChild.children?.[0];
	if (!firstInline || firstInline.type !== 'text') return;

	const match = firstInline.value.match(MARKER_RE);
	if (!match) return;

	const type = match[1].toLowerCase();
	const meta = CALLOUT_META[type];
	if (!meta) return;

	const customTitle = (match[2] || '').trim();
	const displayTitle = customTitle || meta.label;

	firstInline.value = firstInline.value.slice(match[0].length);

	while (firstChild.children.length > 0) {
		const head = firstChild.children[0];
		if (head.type === 'text' && !head.value.trim()) {
			firstChild.children.shift();
		} else if (head.type === 'break') {
			firstChild.children.shift();
		} else {
			break;
		}
	}

	const bodyChildren = [...node.children];
	if (firstChild.children.length === 0) {
		bodyChildren.shift();
	}

	const titleNode = {
		type: 'calloutTitle',
		data: {
			hName: 'div',
			hProperties: { className: ['callout-title'] },
			hChildren: [
				createSvgIcon(meta.icon),
				{
					type: 'element',
					tagName: 'span',
					properties: {},
					children: [{ type: 'text', value: displayTitle }],
				},
			],
		},
	};

	const bodyNode = {
		type: 'calloutBody',
		data: {
			hName: 'div',
			hProperties: { className: ['callout-body'] },
		},
		children: bodyChildren,
	};

	node.type = 'callout';
	node.data = {
		hName: 'aside',
		hProperties: {
			className: ['callout', `callout-${type}`],
			'data-callout': type,
		},
	};
	node.children = bodyChildren.length > 0 ? [titleNode, bodyNode] : [titleNode];
}

function walkTree(node) {
	if (!node || !Array.isArray(node.children)) return;
	for (const child of node.children) {
		if (child.type === 'blockquote') {
			transformBlockquote(child);
		}
		walkTree(child);
	}
}

export default function remarkCallout() {
	return (tree) => {
		walkTree(tree);
	};
}
