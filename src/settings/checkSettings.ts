// Lists every way product.yml breaks the settings format in docs/settings-format.md.

import { isRecord, isPlainWords } from '../cards/cardValues.ts';
import { isEngineeringType } from '../cards/cardTypes.ts';
import type { FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { errorText } from '../errorText.ts';
import {
	type NamedEntry,
	ENGINEERING_MAP_SECTION,
	SETTINGS_FILE,
	SETTINGS_SECTIONS,
	STORY_MAP_SECTION,
	isColourCode,
	isRowList,
	missingSettingsMessage,
	paletteOf,
	parseSettings,
	sectionOf,
	settingsPathOf,
	splitEntry,
	typeColoursOf
} from './settings.ts';

export interface SettingsLists {
	slices: string[];
	horizons: string[];
	statuses: string[];
	types: string[];
}

type Report = (message: string) => void;

interface ListWords {
	list: string;
	entry: string;
	value: string;
}

const COLOUR_WORDS: ListWords = { list: 'colours', entry: 'colour', value: 'colour code' };
const TYPE_WORDS: ListWords = { list: 'types', entry: 'type', value: 'colour' };
const STATUS_WORDS: ListWords = { list: 'statuses', entry: 'status', value: 'colour' };
const SLICE_WORDS: ListWords = { list: 'slices', entry: 'slice', value: 'goal' };
const HORIZON_WORDS: ListWords = { list: 'horizons', entry: 'horizon', value: 'goal' };

function typesOf(raw: unknown): string[] {
	return [...typeColoursOf(raw, paletteOf(raw)).keys()].filter((type) => !isEngineeringType(type));
}

function listOf(raw: unknown, words: ListWords, report: Report): NamedEntry[] | undefined {
	const list = sectionOf(raw, words.list);
	if (list === undefined) return undefined;
	if (!Array.isArray(list)) {
		report(`"${words.list}" must be a list`);
		return undefined;
	}
	const entries = list.map(splitEntry);
	const named = entries.filter(({ name }) => !isRecord(name));
	if (named.length < entries.length) {
		report(`each ${words.entry} is a name, or a name and one ${words.value}`);
	}
	const names = named.map(({ name }) => name);
	for (const name of names) {
		if (!isPlainWords(name)) report(`"${String(name)}" in "${words.list}" is not plain words`);
	}
	if (new Set(names).size !== names.length) report(`"${words.list}" lists a value twice`);
	return named;
}

function checkColourCodes(raw: unknown, report: Report): void {
	for (const { name, value } of listOf(raw, COLOUR_WORDS, report) ?? []) {
		if (!isColourCode(value)) {
			report(`the code for "${String(name)}" must be a colour code in quotes, as in "#9edcfa"`);
		}
	}
}

function checkColourNames(entries: NamedEntry[], palette: string[], report: Report): void {
	for (const { name, value } of entries) {
		if (!palette.includes(String(value))) {
			report(`the colour for "${String(name)}" must be one of ${palette.join(', ')}`);
		}
	}
}

function checkHoldsOnlyRows(map: unknown, section: string, words: ListWords, report: Report): void {
	for (const key of isRecord(map) ? Object.keys(map) : []) {
		if (key !== words.list) report(`"${section}" holds only "${words.list}", not "${key}"`);
	}
}

function checkGoals(map: unknown, words: ListWords, report: Report): void {
	for (const { name, value } of listOf(map, words, report) ?? []) {
		if (value !== undefined && (typeof value !== 'string' || value.trim() === '')) {
			report(`the goal for "${String(name)}" must be text`);
		}
	}
}

function checkRows(raw: unknown, section: string, words: ListWords, report: Report): string[] {
	const map = sectionOf(raw, section);
	checkHoldsOnlyRows(map, section, words, report);
	const rows = sectionOf(map, words.list);
	if (rows === undefined) {
		report(`"${section}" needs a "${words.list}" entry. Leave it empty for no ${words.list} yet`);
		return [];
	}
	if (!isRowList(rows)) {
		report(`"${words.list}" under "${section}" must be a list`);
		return [];
	}
	if (rows === null) return [];
	checkGoals(map, words, report);
	return rows.map((row) => String(splitEntry(row).name));
}

function checkHorizons(raw: unknown, report: Report): string[] {
	if (sectionOf(raw, ENGINEERING_MAP_SECTION) === undefined) return [];
	return checkRows(raw, ENGINEERING_MAP_SECTION, HORIZON_WORDS, report);
}

export function checkSettings(raw: unknown, problems: string[]): SettingsLists {
	const report: Report = (message) => problems.push(`${SETTINGS_FILE}: ${message}`);
	for (const key of isRecord(raw) ? Object.keys(raw) : []) {
		if (!SETTINGS_SECTIONS.includes(key)) {
			report(`"${key}" is not a section. The sections are ${SETTINGS_SECTIONS.join(', ')}`);
		}
	}
	checkColourCodes(raw, report);
	const palette = [...paletteOf(raw).keys()];
	const types = listOf(raw, TYPE_WORDS, report);
	if (types) checkColourNames(types, palette, report);
	const statuses = listOf(raw, STATUS_WORDS, report) ?? [];
	checkColourNames(
		statuses.filter(({ value }) => value !== undefined),
		palette,
		report
	);
	return {
		slices: checkRows(raw, STORY_MAP_SECTION, SLICE_WORDS, report),
		horizons: checkHorizons(raw, report),
		statuses: statuses.map(({ name }) => String(name)),
		types: typesOf(raw)
	};
}

export function checkSettingsFile(
	product: ProductFolders,
	files: FileStore,
	problems: string[]
): SettingsLists | null {
	const path = settingsPathOf(product);
	if (!files.exists(path)) {
		problems.push(missingSettingsMessage(path, files));
		return null;
	}
	let raw: unknown;
	try {
		raw = parseSettings(files.read(path));
	} catch (error) {
		problems.push(errorText(error));
		return null;
	}
	return checkSettings(raw, problems);
}
