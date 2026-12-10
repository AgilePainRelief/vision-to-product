// The tools, in sidebar order. The sidebar, breadcrumb and tooltips read this list.

export const MAP_PATH = '/';
export const VISION_PATH = '/vision';
export const VISION_BOARD_SECTION = 'vision-board';
export const PRODUCT_BOX_SECTION = 'product-box';

export interface Tool {
	label: string;
	group: string;
	path: string;
	section?: string;
	explanation: string;
	icon: string;
}

export function icon(shapes: string): string {
	return `<svg class="icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round" aria-hidden="true">${shapes}</svg>`;
}

export const TOOLS: Tool[] = [
	{
		label: 'Vision board',
		group: 'Why',
		path: VISION_PATH,
		section: VISION_BOARD_SECTION,
		icon: icon(
			'<rect x="1.5" y="1.5" width="13" height="4" rx="1"/><rect x="1.5" y="7.5" width="6" height="7" rx="1"/><rect x="8.5" y="7.5" width="6" height="7" rx="1"/>'
		),
		explanation:
			'One page that says who the product is for, what they need, what the product is, and why it matters to the business.'
	},
	{
		label: 'Product box',
		group: 'Why',
		path: VISION_PATH,
		section: PRODUCT_BOX_SECTION,
		icon: icon(
			'<path d="M8 1.5 14.5 4.75v6.5L8 14.5l-6.5-3.25v-6.5Z"/><path d="M1.5 4.75 8 8l6.5-3.25M8 8v6.5"/>'
		),
		explanation:
			'The team designs the box the product would be sold in, to find the few features that make people want it.'
	},
	{
		label: 'Story map',
		group: 'What next',
		path: MAP_PATH,
		icon: icon(
			'<rect x="1.5" y="1.5" width="13" height="3" rx="1"/><rect x="1.5" y="6.5" width="3.5" height="3" rx="0.5"/><rect x="6.25" y="6.5" width="3.5" height="3" rx="0.5"/><rect x="11" y="6.5" width="3.5" height="3" rx="0.5"/><rect x="1.5" y="11.5" width="3.5" height="3" rx="0.5"/><rect x="11" y="11.5" width="3.5" height="3" rx="0.5"/>'
		),
		explanation:
			'The work laid out as a map: what people do with the product across the top, and what to build next down the side.'
	}
];
