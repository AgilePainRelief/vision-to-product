// The tools, in sidebar order. The sidebar, breadcrumb and tooltips read this list.

import { iconSvg } from './icons.ts';

export const MAP_PATH = '/';
export const VISION_PATH = '/vision';
export const LIST_PATH = '/backlog';
export const ENGINEERING_PATH = '/engineering';
export const DIAGRAMS_PATH = '/diagrams';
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

export const TOOLS: Tool[] = [
	{
		label: 'Vision board',
		group: 'Why',
		path: VISION_PATH,
		section: VISION_BOARD_SECTION,
		icon: iconSvg('visionBoard'),
		explanation:
			'One page that says who the product is for, what they need, what the product is, and why it matters to the business.'
	},
	{
		label: 'Product box',
		group: 'Why',
		path: VISION_PATH,
		section: PRODUCT_BOX_SECTION,
		icon: iconSvg('productBox'),
		explanation:
			'The team designs the box the product would be sold in, to find the few features that make people want it.'
	},
	{
		label: 'Story map',
		group: 'What next',
		path: MAP_PATH,
		icon: iconSvg('storyMap'),
		explanation:
			'The work laid out as a map: what people do with the product across the top, and what to build next down the side.'
	},
	{
		label: 'Product backlog',
		group: 'What next',
		path: LIST_PATH,
		icon: iconSvg('productBacklog'),
		explanation:
			'The same stories as the story map, as one list in the order the team plans to build them.'
	},
	{
		label: 'Engineering map',
		group: 'What next',
		path: ENGINEERING_PATH,
		icon: iconSvg('engineeringMap'),
		explanation:
			'The engineering improvements laid out as a map: the parts of the product across the top, and when to improve each one down the side.'
	},
	{
		label: 'Diagrams',
		group: 'More',
		path: DIAGRAMS_PATH,
		icon: iconSvg('diagrams'),
		explanation:
			'The other diagrams your team chooses to keep with the product, such as a strategy or a causal loop diagram.'
	}
];
