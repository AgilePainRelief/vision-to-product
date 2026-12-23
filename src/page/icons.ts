// Icons copied from Lucide (https://lucide.dev). licenses/lucide.txt holds their licenses.
// test/icons.test.ts checks each copy against the lucide package.

type IconShapes = [tag: string, attributes: Record<string, string>][];

export const ICONS = {
	visionBoard: {
		lucideName: 'LayoutPanelTop',
		shapes: [
			['rect', { width: '18', height: '7', x: '3', y: '3', rx: '1' }],
			['rect', { width: '7', height: '7', x: '3', y: '14', rx: '1' }],
			['rect', { width: '7', height: '7', x: '14', y: '14', rx: '1' }]
		]
	},
	productBox: {
		lucideName: 'Box',
		shapes: [
			[
				'path',
				{
					d: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z'
				}
			],
			['path', { d: 'm3.3 7 8.7 5 8.7-5' }],
			['path', { d: 'M12 22V12' }]
		]
	},
	storyMap: {
		lucideName: 'Map',
		shapes: [
			[
				'path',
				{
					d: 'M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z'
				}
			],
			['path', { d: 'M15 5.764v15' }],
			['path', { d: 'M9 3.236v15' }]
		]
	},
	productBacklog: {
		lucideName: 'ListOrdered',
		shapes: [
			['path', { d: 'M11 5h10' }],
			['path', { d: 'M11 12h10' }],
			['path', { d: 'M11 19h10' }],
			['path', { d: 'M4 4h1v5' }],
			['path', { d: 'M4 9h2' }],
			['path', { d: 'M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02' }]
		]
	},
	engineeringMap: {
		lucideName: 'Wrench',
		shapes: [
			[
				'path',
				{
					d: 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z'
				}
			]
		]
	},
	diagrams: {
		lucideName: 'Workflow',
		shapes: [
			['rect', { width: '8', height: '8', x: '3', y: '3', rx: '2' }],
			['path', { d: 'M7 11v4a2 2 0 0 0 2 2h4' }],
			['rect', { width: '8', height: '8', x: '13', y: '13', rx: '2' }]
		]
	},
	sidebar: {
		lucideName: 'PanelLeft',
		shapes: [
			['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
			['path', { d: 'M9 3v18' }]
		]
	},
	edit: {
		lucideName: 'Pencil',
		shapes: [
			[
				'path',
				{
					d: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z'
				}
			],
			['path', { d: 'm15 5 4 4' }]
		]
	},
	close: {
		lucideName: 'X',
		shapes: [
			['path', { d: 'M18 6 6 18' }],
			['path', { d: 'm6 6 12 12' }]
		]
	}
} satisfies Record<string, { lucideName: string; shapes: IconShapes }>;

export type IconName = keyof typeof ICONS;

export const ICON_ATTRIBUTES = {
	class: 'icon',
	viewBox: '0 0 24 24',
	fill: 'none',
	stroke: 'currentColor',
	'stroke-width': '2',
	'stroke-linecap': 'round',
	'stroke-linejoin': 'round',
	'aria-hidden': 'true'
} as const;

function attributeText(attributes: Record<string, string>): string {
	return Object.entries(attributes)
		.map(([name, value]) => `${name}="${value}"`)
		.join(' ');
}

export function iconSvg(name: IconName, size = 16): string {
	const shapes = ICONS[name].shapes.map(
		([tag, attributes]) => `<${tag} ${attributeText(attributes)}/>`
	);
	const svgAttributes = attributeText({
		...ICON_ATTRIBUTES,
		width: String(size),
		height: String(size)
	});
	return `<svg ${svgAttributes}>${shapes.join('')}</svg>`;
}
