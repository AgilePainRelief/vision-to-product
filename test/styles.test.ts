import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NARROW_PAGE } from '../src/page/styleValues.ts';
import { STOCK_SETTINGS, paletteOf, typeColoursOf } from '../src/settings/settings.ts';

const STYLES = 'src/styles';
const sheet = (name: string): string => readFileSync(`${STYLES}/${name}`, 'utf8');

describe('the style sheets', () => {
	it('use the width of a narrow page that the sidebar script uses', () => {
		expect(sheet('page.css')).toContain(`@media ${NARROW_PAGE}`);
	});

	it('give an activity the colour of the stock settings', () => {
		const activity = typeColoursOf(STOCK_SETTINGS, paletteOf(STOCK_SETTINGS)).get('activity');
		expect(sheet('values.css')).toContain(`--activity: ${String(activity)};`);
	});

	it('are all imported by tools.css, except the web app sheet', () => {
		const imported = [...sheet('tools.css').matchAll(/@import url\('\.\/(.+)'\);/g)].map(
			([, name]) => name
		);
		const others = readdirSync(STYLES).filter(
			(name) => !['tools.css', 'web-app.css'].includes(name)
		);
		expect(imported.toSorted()).toEqual(others.toSorted());
	});
});

describe('the code that draws the pages', () => {
	it('holds no style rule', () => {
		const sources = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((path) =>
			/\.(ts|svelte)$/.test(path)
		);
		const withRule = sources.filter((path) =>
			/<style|\{ ?[a-z-]+: [^;{}`]+; ?\}/.test(readFileSync(`src/${path}`, 'utf8'))
		);
		expect(withRule).toEqual([]);
	});
});
