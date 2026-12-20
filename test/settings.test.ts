import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { DEFAULT_BACKLOG_DIR, PRODUCT_DIR } from '../src/backlog/folderNames.ts';
import { checkSettings } from '../src/settings/checkSettings.ts';
import {
	SETTINGS_FILE,
	STOCK_SETTINGS,
	parseSettings,
	settingsPathOf,
	toSettings,
	STORY_MAP_SECTION,
	ENGINEERING_MAP_SECTION
} from '../src/settings/settings.ts';

const STORY_MAP = { [STORY_MAP_SECTION]: { slices: ['first'] } };
const SPEC = readFileSync(resolve(import.meta.dirname, '../docs/settings-format.md'), 'utf8');
const YAML_BLOCK = /```yaml\n([\s\S]*?)```/;

function yamlAfter(heading: string): unknown {
	return parse(YAML_BLOCK.exec(SPEC.slice(SPEC.indexOf(heading)))?.[1] ?? '');
}

describe('toSettings', () => {
	it('uses the stock types and colours when the file has none', () => {
		const settings = toSettings(STORY_MAP);
		expect(settings.types).toEqual(['activity', 'step', 'story', 'defect']);
		expect(settings.typeColours).toMatchObject({ story: '#9edcfa', defect: '#f28b82' });
	});

	it('lets your colour replace the stock colour of the same name', () => {
		const settings = toSettings({ colours: [{ blue: '#0000ff' }], ...STORY_MAP });
		expect(settings.typeColours.story).toBe('#0000ff');
	});

	it('replaces the stock extra types with yours, and keeps the built-in types', () => {
		const settings = toSettings({ types: [{ spike: 'yellow' }], ...STORY_MAP });
		expect(settings.types).toEqual(['activity', 'step', 'story', 'spike']);
	});

	it('gives a built-in type the colour you list for it', () => {
		const settings = toSettings({ types: [{ activity: 'orange' }], ...STORY_MAP });
		expect(settings.typeColours.activity).toBe('#fdba74');
	});

	it('needs the slices of the story map', () => {
		expect(() => toSettings({ statuses: ['raw'] })).toThrow('needs "slices"');
	});

	it.each([{ slices: null }, { slices: [] }])(
		'reads $slices slices as no slices yet',
		({ slices }) => {
			expect(toSettings({ [STORY_MAP_SECTION]: { slices } }).slices).toEqual([]);
		}
	);

	it('reads the horizons of the engineering map, and their goals', () => {
		const settings = toSettings({
			...STORY_MAP,
			[ENGINEERING_MAP_SECTION]: { horizons: [{ now: 'Payments safe to change' }, 'later'] }
		});
		expect(settings.horizons).toEqual(['now', 'later']);
		expect(settings.horizonGoals).toEqual({ now: 'Payments safe to change' });
	});

	it('reads no horizons when there is no engineering map section', () => {
		expect(toSettings(STORY_MAP).horizons).toEqual([]);
	});

	it('keeps component and improvement out of the story map types, with their colours', () => {
		const settings = toSettings(STORY_MAP);
		expect(settings.types).not.toContain('component');
		expect(settings.typeColours).toMatchObject({ component: '#fdba74', improvement: '#fde68a' });
	});
});

describe('settingsPathOf', () => {
	it.each([
		[DEFAULT_BACKLOG_DIR, `${PRODUCT_DIR}/${SETTINGS_FILE}`],
		[`${DEFAULT_BACKLOG_DIR}/`, `${PRODUCT_DIR}/${SETTINGS_FILE}`],
		['backlog', SETTINGS_FILE]
	])('puts the settings for %s next to it', (backlogDir, path) => {
		expect(settingsPathOf(backlogDir)).toBe(path);
	});
});

describe('parseSettings', () => {
	const withSlice = (entry: string) => `story map:\n  slices:\n    - first\n    ${entry}\n`;

	it.each([
		{
			goal: 'starts with bold',
			entry: '- next: **Simple** Product',
			quoted: '"**Simple** Product"'
		},
		{ goal: 'is all italics', entry: '- next: *Simple*', quoted: '"*Simple*"' },
		{ goal: 'starts with code', entry: '- next: `pay()` by card', quoted: '"`pay()` by card"' },
		{ goal: 'has a colon', entry: '- next: Goal: pay by card', quoted: '"Goal: pay by card"' }
	])('names the line that needs quotes when a goal $goal', ({ entry, quoted }) => {
		expect(() => parseSettings(withSlice(entry))).toThrow(
			`${SETTINGS_FILE} is not valid YAML. Line 4 needs quotes around the text after "next:", as in - next: ${quoted}`
		);
	});

	it('gives the YAML error when no value needs quotes', () => {
		expect(() => parseSettings('story map:\n\tslices:\n    - first\n')).toThrow(
			/is not valid YAML: .*Tabs/
		);
	});

	it('reads a quoted goal', () => {
		expect(parseSettings(withSlice('- next: "**Simple** Product"'))).toEqual({
			[STORY_MAP_SECTION]: { slices: ['first', { next: '**Simple** Product' }] }
		});
	});
});

describe('the settings format', () => {
	it('shows the stock settings the tools use', () => {
		expect(yamlAfter('## Stock settings')).toEqual(STOCK_SETTINGS);
	});

	it('shows an example that passes the check', () => {
		const problems: string[] = [];
		checkSettings(yamlAfter('## The file'), problems);
		expect(problems).toEqual([]);
	});
});
