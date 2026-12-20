// The colours and sizes that the home page and the tool pages share. The demo build adds them to the home page.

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

export function rootRule(values: StyleValues): string {
	const declarations = Object.entries(values).map(([name, value]) => `${name}: ${value};`);
	return `:root { ${declarations.join(' ')} }`;
}
