// The names and patterns the card format defines. No imports, so the browser scripts can bundle it. Format: docs/card-format.md

export const SECTIONS = ['Card', 'Conversation', 'Confirmation'] as const;

export const BUILT_IN_TYPES = ['activity', 'step', 'story'] as const;
export const ENGINEERING_TYPES = ['component', 'improvement'] as const;
export type Layer = (typeof BUILT_IN_TYPES)[number];

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const LINK = /^\[\[([^[\]|#]+)\]\]$/;
export const PLAIN_WORDS = /^[A-Za-z0-9][^:#"'`\r\n]*$/;

export const NO_SLICE = 'No slice';
export const NO_HORIZON = 'No horizon';

export const REQUIRED_OF_ANY_CARD = ['title', 'type'];
export const REQUIRED_WITHOUT_PARENT = [...REQUIRED_OF_ANY_CARD, 'rank'];
export const REQUIRED_WITH_PARENT = [...REQUIRED_OF_ANY_CARD, 'parent', 'rank'];

export const PROPERTY_ORDER = [
	'title',
	'type',
	'parent',
	'slice',
	'horizon',
	'rank',
	'status',
	'due_date',
	'story',
	'done'
];
export const BACKLOG_PROPERTIES = PROPERTY_ORDER.filter(
	(key) => key !== 'horizon' && key !== 'story'
);
export const TEXT_PROPERTIES = ['title', 'type', 'slice', 'status'];
export const DATE_PROPERTIES = ['due_date', 'done'];
export const LINK_PROPERTIES = ['parent'];
export const NOT_ALLOWED_BY_LAYER: Record<Layer, string[]> = {
	activity: ['parent', 'slice'],
	step: ['slice'],
	story: []
};

export const ENGINEERING_PROPERTIES = PROPERTY_ORDER.filter((key) => key !== 'slice');
export const ENGINEERING_TEXT_PROPERTIES = ['title', 'type', 'horizon', 'status'];
export const ENGINEERING_LINK_PROPERTIES = ['parent', 'story'];
export const NOT_ALLOWED_ON_A_COMPONENT = ['parent', 'horizon', 'story'];
