// Feather Icons "edit-2", MIT License, Copyright (c) 2013-2023 Cole Bemis. See NOTICE.
export const EDIT_ICON_PATH = 'M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z';

export const EDIT_ICON_ATTRIBUTES = {
	class: 'icon',
	viewBox: '0 0 24 24',
	width: '14',
	height: '14',
	fill: 'none',
	stroke: 'currentColor',
	'stroke-width': '2',
	'stroke-linecap': 'round',
	'stroke-linejoin': 'round',
	'aria-hidden': 'true'
} as const;

const attributeText = Object.entries(EDIT_ICON_ATTRIBUTES)
	.map(([name, value]) => `${name}="${value}"`)
	.join(' ');

export const EDIT_ICON = `<svg ${attributeText}><path d="${EDIT_ICON_PATH}"/></svg>`;
