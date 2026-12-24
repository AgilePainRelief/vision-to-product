// Reads product.yml, the settings for every map, over the stock settings. Format: docs/settings-format.md

import { isRecord } from '../cards/cardValues.ts';
import { parseYaml } from '../markdown/frontMatter.ts';
import type { FileStore } from '../files/fileStore.ts';
import { type ProductFolders, inProduct } from '../files/productFolders.ts';
import { isEngineeringType, isExtraType } from '../cards/cardTypes.ts';
import stockSettings from './stockSettings.json' with { type: 'json' };

export const SETTINGS_FILE = 'product.yml';
export const STORY_MAP_SECTION = 'story map';
export const ENGINEERING_MAP_SECTION = 'engineering map';
export const SETTINGS_SECTIONS = [
	'colours',
	'types',
	'statuses',
	STORY_MAP_SECTION,
	ENGINEERING_MAP_SECTION
];
export const STOCK_SETTINGS: unknown = stockSettings;
const COLOUR_CODE = /^#(?:[0-9a-f]{3}){1,2}$/i;

export interface Settings {
	types: string[];
	typeColours: Record<string, string>;
	statuses: string[];
	statusColours: Record<string, string>;
	slices: string[];
	goals: Record<string, string>;
	horizons: string[];
	horizonGoals: Record<string, string>;
}

type Colours = Map<string, string>;

export function settingsPathOf({ productDir }: ProductFolders): string {
	return inProduct(productDir, SETTINGS_FILE);
}

export function missingSettingsMessage(path: string, files: FileStore): string {
	return `${SETTINGS_FILE} is missing. Looked for it at ${files.locate(path)}`;
}

const UNQUOTED_ENTRY = /^\s*-\s+([^:]+):\s+([^"'\s].*?)\s*$/;
const NEEDS_QUOTES = /^[*`]|: /;

function quoteHints(text: string): string[] {
	return text.split(/\r?\n/).flatMap((line, index) => {
		const [, name, value] = UNQUOTED_ENTRY.exec(line) ?? [];
		if (name === undefined || value === undefined || !NEEDS_QUOTES.test(value)) return [];
		return [
			`Line ${index + 1} needs quotes around the text after "${name}:", as in - ${name}: ${JSON.stringify(value)}`
		];
	});
}

export function parseSettings(text: string): unknown {
	try {
		return parseYaml(text);
	} catch (error) {
		const hints = quoteHints(text);
		throw new Error(
			hints.length > 0
				? `${SETTINGS_FILE} is not valid YAML. ${hints.join('. ')}`
				: `${SETTINGS_FILE} is not valid YAML: ${String(error)}`,
			{ cause: error }
		);
	}
}

export function readSettings(product: ProductFolders, files: FileStore): unknown {
	const path = settingsPathOf(product);
	if (!files.exists(path)) throw new Error(missingSettingsMessage(path, files));
	return parseSettings(files.read(path));
}

export function sectionOf(raw: unknown, name: string): unknown {
	return isRecord(raw) ? raw[name] : undefined;
}

export function isColourCode(value: unknown): value is string {
	return typeof value === 'string' && COLOUR_CODE.test(value);
}

function isTextList(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

// A list entry: a name, or a name and one value, as in "- first: Take a payment".
export interface NamedEntry {
	name: unknown;
	value: unknown;
}

export function splitEntry(entry: unknown): NamedEntry {
	if (!isRecord(entry)) return { name: entry, value: undefined };
	const [first, ...rest] = Object.entries(entry);
	if (first === undefined || rest.length > 0) return { name: entry, value: undefined };
	return { name: first[0], value: first[1] };
}

export function entriesOf(list: unknown): NamedEntry[] {
	return Array.isArray(list) ? list.map(splitEntry) : [];
}

export function paletteOf(raw: unknown): Colours {
	const entries = [
		...entriesOf(sectionOf(STOCK_SETTINGS, 'colours')),
		...entriesOf(sectionOf(raw, 'colours'))
	];
	return new Map(
		entries.flatMap(({ name, value }): [string, string][] =>
			typeof name === 'string' && isColourCode(value) ? [[name, value]] : []
		)
	);
}

function colourNamed(palette: Colours, name: unknown): string | undefined {
	return typeof name === 'string' ? palette.get(name) : undefined;
}

function namedColours(
	list: unknown,
	palette: Colours,
	fallback: (name: string) => string
): Colours {
	return new Map(
		entriesOf(list).flatMap(({ name, value }): [string, string][] =>
			typeof name === 'string' ? [[name, colourNamed(palette, value) ?? fallback(name)]] : []
		)
	);
}

export function typeColoursOf(raw: unknown, palette: Colours): Colours {
	const stock = namedColours(sectionOf(STOCK_SETTINGS, 'types'), palette, () => '');
	const ownTypes = sectionOf(raw, 'types');
	if (!Array.isArray(ownTypes)) return stock;
	const storyColour = stock.get('story') ?? '';
	const listed = namedColours(ownTypes, palette, (type) => stock.get(type) ?? storyColour);
	const builtIns = [...stock].filter(([type]) => !isExtraType(type));
	return new Map([...builtIns, ...listed]);
}

export function isRowList(value: unknown): value is unknown[] | null {
	return value === null || Array.isArray(value);
}

interface Rows {
	names: string[];
	goals: Record<string, string>;
}

function rowsOf(raw: unknown, section: string, list: string): Rows {
	const rowList = sectionOf(sectionOf(raw, section), list);
	const rowEntries = entriesOf(rowList);
	const names = rowEntries.map(({ name }) => name);
	if (!isRowList(rowList) || !isTextList(names)) {
		throw new Error(`${SETTINGS_FILE} needs "${list}" as a list under "${section}"`);
	}
	const goals = rowEntries.flatMap(({ name, value }): [string, string][] =>
		typeof value === 'string' ? [[String(name), value]] : []
	);
	return { names, goals: Object.fromEntries(goals) };
}

function horizonsOf(raw: unknown): Rows {
	const hasHorizons = sectionOf(sectionOf(raw, ENGINEERING_MAP_SECTION), 'horizons') !== undefined;
	return hasHorizons ? rowsOf(raw, ENGINEERING_MAP_SECTION, 'horizons') : { names: [], goals: {} };
}

export function toSettings(raw: unknown): Settings {
	const slices = rowsOf(raw, STORY_MAP_SECTION, 'slices');
	const horizons = horizonsOf(raw);
	const palette = paletteOf(raw);
	const typeColours = typeColoursOf(raw, palette);
	const statusEntries = entriesOf(sectionOf(raw, 'statuses'));
	const statuses = statusEntries.map(({ name }) => name);
	const statusColours = statusEntries.flatMap(({ name, value }): [string, string][] => {
		const colour = colourNamed(palette, value);
		return colour === undefined ? [] : [[String(name), colour]];
	});
	return {
		types: [...typeColours.keys()].filter((type) => !isEngineeringType(type)),
		typeColours: Object.fromEntries(typeColours),
		statuses: isTextList(statuses) ? statuses : [],
		statusColours: Object.fromEntries(statusColours),
		slices: slices.names,
		goals: slices.goals,
		horizons: horizons.names,
		horizonGoals: horizons.goals
	};
}
