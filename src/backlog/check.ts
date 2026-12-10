// Lists every way the backlog breaks the card format in docs/card-format.md.

import {
	CARD_COLOURS,
	type Card,
	type NamedEntry,
	PROPERTY_ORDER,
	SECTIONS,
	STORY_MAP_FILE,
	idOf,
	isCardColour,
	isPlainObject,
	linkTarget,
	readCards,
	readStoryMapConfig,
	splitEntry,
	typeOf
} from './cards.ts';
import { type FileStore, fileName, joinPath } from './fileStore.ts';
import { ITEM_TYPES, type ItemType, inSliceRows } from './itemTypes.ts';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TEXT_PROPERTIES = ['title', 'type', 'slice', 'status'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Plain words only, so Obsidian's YAML writer and Prettier cannot disagree on quoting.
const UNQUOTED_VALUE = /^[A-Za-z0-9][^:#"'`]*$/;
const NOT_ALLOWED: Record<ItemType, string[]> = {
	activity: ['parent', 'slice'],
	step: ['slice'],
	story: [],
	defect: []
};

export interface CheckResult {
	cardCount: number;
	problems: string[];
}

type Report = (message: string) => void;

interface Lists {
	slices: string[];
	statuses: string[];
}

interface Entry {
	card: Card;
	frontMatter: Record<string, unknown>;
	type: ItemType | null;
}

function isPlainWords(value: unknown): boolean {
	return typeof value === 'string' && UNQUOTED_VALUE.test(value);
}

function checkList(name: string, values: unknown[], problems: string[]): void {
	for (const value of values) {
		if (!isPlainWords(value)) {
			problems.push(`${STORY_MAP_FILE}: "${String(value)}" in ${name} is not plain words`);
		}
	}
	if (new Set(values).size !== values.length) {
		problems.push(`${STORY_MAP_FILE}: ${name} lists a value twice`);
	}
}

function checkStoryMap(storyMap: unknown, problems: string[]): Lists {
	const lists: Lists = { slices: [], statuses: [] };
	if (isPlainObject(storyMap) && 'activities' in storyMap) {
		problems.push(
			`${STORY_MAP_FILE}: "activities" is not allowed; activities and steps are card files`
		);
	}
	const slices = isPlainObject(storyMap) ? storyMap.slices : undefined;
	if (!Array.isArray(slices) || slices.length === 0) {
		problems.push(`${STORY_MAP_FILE}: "slices" must be a non-empty list`);
	} else {
		checkGoals(namedEntries(slices, SLICE_WORDS, problems), problems);
		lists.slices = slices.map((slice) => String(splitEntry(slice).name));
	}
	const statuses = isPlainObject(storyMap) ? storyMap.statuses : undefined;
	if (statuses === undefined) return lists;
	if (!Array.isArray(statuses)) {
		problems.push(`${STORY_MAP_FILE}: "statuses" must be a list`);
		return lists;
	}
	checkColours(namedEntries(statuses, STATUS_WORDS, problems), problems);
	lists.statuses = statuses.map((status) => String(splitEntry(status).name));
	return lists;
}

interface ListWords {
	list: string;
	entry: string;
	value: string;
}

const SLICE_WORDS: ListWords = { list: 'slices', entry: 'slice', value: 'goal' };
const STATUS_WORDS: ListWords = { list: 'statuses', entry: 'status', value: 'colour' };

function namedEntries(list: unknown[], words: ListWords, problems: string[]): NamedEntry[] {
	const entries = list.map(splitEntry);
	const named = entries.filter(({ name }) => !isPlainObject(name));
	if (named.length < entries.length) {
		problems.push(
			`${STORY_MAP_FILE}: each ${words.entry} is a name, or a name and one ${words.value}`
		);
	}
	checkList(
		`"${words.list}"`,
		named.map(({ name }) => name),
		problems
	);
	return named;
}

function checkGoals(entries: NamedEntry[], problems: string[]): void {
	for (const { name, value } of entries) {
		if (value !== undefined && (typeof value !== 'string' || value.trim() === '')) {
			problems.push(`${STORY_MAP_FILE}: the goal for "${String(name)}" must be text`);
		}
	}
}

function checkColours(entries: NamedEntry[], problems: string[]): void {
	for (const { name, value } of entries) {
		if (value !== undefined && !isCardColour(value)) {
			problems.push(
				`${STORY_MAP_FILE}: the colour for "${String(name)}" must be one of ${CARD_COLOURS.join(', ')}`
			);
		}
	}
}

function isDate(value: unknown): boolean {
	if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
	const date = new Date(`${value}T00:00:00Z`);
	return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkProperties({ card, frontMatter, type }: Entry, lists: Lists, report: Report): void {
	for (const key of Object.keys(frontMatter)) {
		if (!PROPERTY_ORDER.includes(key)) report(`property "${key}" is not allowed`);
		else if (type && NOT_ALLOWED[type].includes(key)) {
			report(`property "${key}" is not allowed when the type is ${type}`);
		}
	}
	const required =
		card.isDone || !type
			? ['title', 'type']
			: type === 'activity'
				? ['title', 'type', 'rank']
				: ['title', 'type', 'parent', 'rank'];
	for (const key of required) {
		if (!(key in frontMatter)) report(`property "${key}" is missing`);
	}
	for (const key of TEXT_PROPERTIES) {
		if (key in frontMatter && !isPlainWords(frontMatter[key])) {
			report(`"${key}" must be plain words with no : # or quote marks`);
		}
	}
	if ('type' in frontMatter && !ITEM_TYPES.some((known) => known === frontMatter.type)) {
		report(`type "${String(frontMatter.type)}" must be one of ${ITEM_TYPES.join(', ')}`);
	}
	if ('parent' in frontMatter && !SLUG.test(linkTarget(frontMatter.parent) ?? '')) {
		report('"parent" must be a link to a card, written as "[[filename]]" with no .md');
	}
	if ('rank' in frontMatter && !Number.isInteger(frontMatter.rank)) {
		report('"rank" must be a whole number, written without quotes');
	}
	if ('done' in frontMatter && !isDate(frontMatter.done)) {
		report('"done" must be a date, written as YYYY-MM-DD');
	}
	const { slice, status } = frontMatter;
	if ('slice' in frontMatter && !lists.slices.includes(String(slice))) {
		report(`slice "${String(slice)}" is not in ${STORY_MAP_FILE}`);
	}
	if ('status' in frontMatter && !lists.statuses.includes(String(status))) {
		report(`status "${String(status)}" is not in ${STORY_MAP_FILE}`);
	}
}

function activeChildren(entries: Entry[], parent: string, type?: ItemType): Entry[] {
	return entries.filter(
		(entry) =>
			!entry.card.isDone &&
			linkTarget(entry.frontMatter.parent) === parent &&
			(!type || entry.type === type)
	);
}

function checkParent(
	entry: Entry,
	byId: Map<string, Entry>,
	entries: Entry[],
	report: Report
): void {
	const parentId = linkTarget(entry.frontMatter.parent);
	if (entry.card.isDone || parentId === null || !SLUG.test(parentId)) return;
	if (entry.type === null || entry.type === 'activity') return;
	const parent = byId.get(parentId);
	if (!parent) return report(`parent "${parentId}" names no card`);
	if (parent.card.isDone || parent.type === null) return;
	if (entry.type === 'step' && parent.type !== 'activity') {
		report(`a step's parent must be an activity, and "${parentId}" is a ${parent.type}`);
	}
	if (!inSliceRows(entry.type)) return;
	if (inSliceRows(parent.type)) {
		report(
			`a ${entry.type}'s parent must be a step or an activity, and "${parentId}" is a ${parent.type}`
		);
	}
	if (parent.type === 'activity' && activeChildren(entries, parentId, 'step').length > 0) {
		report(`activity "${parentId}" has steps, so this ${entry.type}'s parent must be one of them`);
	}
}

function checkDoneParent(entry: Entry, entries: Entry[], report: Report): void {
	if (!entry.card.isDone) return;
	const children = activeChildren(entries, idOf(entry.card.path));
	if (children.length > 0) {
		report(
			`is done but has active children: ${children.map((child) => idOf(child.card.path)).join(', ')}`
		);
	}
}

function checkSections(card: Card, report: Report): void {
	const names = card.sections.map((section) => section.name);
	if (names.join('|') !== SECTIONS.join('|')) {
		report(`sections must be exactly ## ${SECTIONS.join(', ## ')} in that order`);
		return;
	}
	if (!card.sections[0]?.text) report('## Card is empty');
}

function rankGroup({ frontMatter, type }: Entry): string {
	if (type === 'activity') return 'activities';
	const parent = linkTarget(frontMatter.parent) ?? 'no parent';
	if (type === 'step') return `steps of ${parent}`;
	const slice = 'slice' in frontMatter ? String(frontMatter.slice) : 'no slice';
	return `stories and defects of ${parent} in ${slice}`;
}

function checkRanks(entries: Entry[], problems: string[]): void {
	const seen = new Map<string, string>();
	for (const entry of entries) {
		if (entry.card.isDone) continue;
		const rank = String(entry.frontMatter.rank);
		const group = `${rankGroup(entry)} / ${rank}`;
		const other = seen.get(group);
		if (other)
			problems.push(`${entry.card.path}: rank ${rank} is also used by ${other} (${group})`);
		else seen.set(group, entry.card.path);
	}
}

function checkUniqueFilenames(cards: Card[], problems: string[]): void {
	const seen = new Map<string, string>();
	for (const card of cards) {
		const other = seen.get(fileName(card.path));
		if (other) problems.push(`${card.path}: filename is also used by ${other}`);
		else seen.set(fileName(card.path), card.path);
	}
}

export function checkBacklog(backlogDir: string, files: FileStore): CheckResult {
	if (!files.exists(backlogDir)) return { cardCount: 0, problems: [] };
	const problems: string[] = [];
	let lists: Lists = { slices: [], statuses: [] };
	if (files.exists(joinPath(backlogDir, STORY_MAP_FILE))) {
		lists = checkStoryMap(readStoryMapConfig(backlogDir, files), problems);
	} else {
		problems.push(`${STORY_MAP_FILE} is missing`);
	}

	const cards = readCards(backlogDir, files);
	const entries: Entry[] = [];
	for (const card of cards) {
		const report: Report = (message) => problems.push(`${card.path}: ${message}`);
		if (!SLUG.test(idOf(card.path))) report('filename must be a lowercase slug');
		if (card.parseError) report(`front matter is not valid YAML: ${card.parseError}`);
		if (!isPlainObject(card.frontMatter)) {
			if (!card.parseError) report('front matter is missing or is not a set of properties');
			continue;
		}
		const { frontMatter } = card;
		const hasKnownType =
			!('type' in frontMatter) || ITEM_TYPES.some((known) => known === frontMatter.type);
		const entry = { card, frontMatter, type: hasKnownType ? typeOf(frontMatter) : null };
		checkProperties(entry, lists, report);
		checkSections(card, report);
		entries.push(entry);
	}
	const byId = new Map(entries.map((entry) => [idOf(entry.card.path), entry]));
	for (const entry of entries) {
		const report: Report = (message) => problems.push(`${entry.card.path}: ${message}`);
		checkParent(entry, byId, entries, report);
		checkDoneParent(entry, entries, report);
	}
	checkRanks(entries, problems);
	checkUniqueFilenames(cards, problems);
	return { cardCount: cards.length, problems };
}
