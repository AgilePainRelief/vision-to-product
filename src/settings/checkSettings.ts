// Lists every way product.yml breaks the settings format in docs/settings-format.md.

import { isPlainObject } from '../backlog/cards.ts';
import { isPlainWords } from '../backlog/plainWords.ts';
import type { FileStore } from '../backlog/fileStore.ts';
import {
	type NamedEntry,
	SETTINGS_FILE,
	SETTINGS_SECTIONS,
	STORY_MAP_SECTION,
	isColourCode,
	isSliceList,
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

function typesOf(raw: unknown): string[] {
	return [...typeColoursOf(raw, paletteOf(raw)).keys()];
}

function listOf(raw: unknown, words: ListWords, report: Report): NamedEntry[] | undefined {
	const list = sectionOf(raw, words.list);
	if (list === undefined) return undefined;
	if (!Array.isArray(list)) {
		report(`"${words.list}" must be a list`);
		return undefined;
	}
	const entries = list.map(splitEntry);
	const named = entries.filter(({ name }) => !isPlainObject(name));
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

function checkSlices(raw: unknown, report: Report): string[] {
	const storyMap = sectionOf(raw, STORY_MAP_SECTION);
	for (const key of isPlainObject(storyMap) ? Object.keys(storyMap) : []) {
		if (key !== SLICE_WORDS.list)
			report(`"${STORY_MAP_SECTION}" holds only "slices", not "${key}"`);
	}
	const slices = sectionOf(storyMap, SLICE_WORDS.list);
	if (slices === undefined) {
		report(`"${STORY_MAP_SECTION}" needs a "slices" entry. Leave it empty for no slices yet`);
		return [];
	}
	if (!isSliceList(slices)) {
		report(`"slices" under "${STORY_MAP_SECTION}" must be a list`);
		return [];
	}
	if (slices === null) return [];
	for (const { name, value } of listOf(storyMap, SLICE_WORDS, report) ?? []) {
		if (value !== undefined && (typeof value !== 'string' || value.trim() === '')) {
			report(`the goal for "${String(name)}" must be text`);
		}
	}
	return slices.map((slice) => String(splitEntry(slice).name));
}

export function checkSettings(raw: unknown, problems: string[]): SettingsLists {
	const report: Report = (message) => problems.push(`${SETTINGS_FILE}: ${message}`);
	for (const key of isPlainObject(raw) ? Object.keys(raw) : []) {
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
		slices: checkSlices(raw, report),
		statuses: statuses.map(({ name }) => String(name)),
		types: typesOf(raw)
	};
}

export function checkSettingsFile(
	backlogDir: string,
	files: FileStore,
	problems: string[]
): SettingsLists | null {
	const path = settingsPathOf(backlogDir);
	if (!files.exists(path)) {
		problems.push(missingSettingsMessage(path, files));
		return null;
	}
	let raw: unknown;
	try {
		raw = parseSettings(files.read(path));
	} catch (error) {
		problems.push(error instanceof Error ? error.message : String(error));
		return null;
	}
	return checkSettings(raw, problems);
}
