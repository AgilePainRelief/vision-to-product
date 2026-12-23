// The colours and sizes that the site pages and the tool pages share.

import { STOCK_SETTINGS, paletteOf, typeColoursOf } from '../settings/settings.ts';

export type StyleValues = Record<`--${string}`, string>;

const stockActivity =
	typeColoursOf(STOCK_SETTINGS, paletteOf(STOCK_SETTINGS)).get('activity') ?? '';

export const SHARED_STYLE_VALUES: StyleValues = {
	'--ink': 'hsl(210 68% 15%)',
	'--ink-muted': 'hsl(210 14% 40%)',
	'--hairline': '#d4d4d4',
	'--panel': 'hsl(210 20% 97%)',
	'--code-background': 'hsl(210 20% 96%)',
	'--activity': stockActivity,
	'--radius': '0.5rem'
};

// Agile Pain Relief brand colours, from agile-pain-relief-astro's src/styles/global.css.
export const SITE_STYLE_VALUES: StyleValues = {
	...SHARED_STYLE_VALUES,
	'--page-background': 'hsl(210 100% 97%)',
	'--panel': '#fff',
	'--hairline': 'hsl(210 68% 85%)',
	'--code-background': '#fff',
	'--accent': 'hsl(5 86% 45%)',
	'--accent-hover': 'hsl(5 86% 38%)',
	'--accent-tint': 'hsl(5 86% 95.5%)',
	'--accent-tint-hover': 'hsl(5 86% 90%)',
	'--note-tint': 'hsl(210 68% 93%)',
	'--note-edge': 'hsl(210 68% 82%)'
};

export function rootRule(values: StyleValues): string {
	const declarations = Object.entries(values).map(([name, value]) => `${name}: ${value};`);
	return `:root { ${declarations.join(' ')} }`;
}

export const NARROW_PAGE = '(max-width: 40rem)';
