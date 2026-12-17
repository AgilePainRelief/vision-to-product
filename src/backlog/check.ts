// Lists every way the backlog breaks the card format in docs/card-format.md.

import {
	type Card,
	PROPERTY_ORDER,
	SECTIONS,
	idOf,
	isPlainObject,
	linkTarget,
	readCards,
	typeOf
} from './cards.ts';
import { type FileStore, fileName, joinPath } from './fileStore.ts';
import { isPlainWords } from './plainWords.ts';
import { type Layer, layerOf } from './itemTypes.ts';
import { type SettingsLists, checkSettingsFile } from '../settings/checkSettings.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TEXT_PROPERTIES = ['title', 'type', 'slice', 'status'];
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OLD_STORY_MAP_FILE = 'story-map.yml';
const NOT_ALLOWED: Record<Layer, string[]> = {
	activity: ['parent', 'slice'],
	step: ['slice'],
	story: []
};

export interface CheckResult {
	cardCount: number;
	problems: string[];
}

type Report = (message: string) => void;

interface Entry {
	card: Card;
	frontMatter: Record<string, unknown>;
	type: string | null;
}

function isDate(value: unknown): boolean {
	if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
	const date = new Date(`${value}T00:00:00Z`);
	return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkProperties({ card, frontMatter, type }: Entry, report: Report): void {
	for (const key of Object.keys(frontMatter)) {
		if (!PROPERTY_ORDER.includes(key)) report(`property "${key}" is not allowed`);
		else if (type && NOT_ALLOWED[layerOf(type)].includes(key)) {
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
	if ('parent' in frontMatter && !SLUG.test(linkTarget(frontMatter.parent) ?? '')) {
		report('"parent" must be a link to a card, written as "[[filename]]" with no .md');
	}
	if ('rank' in frontMatter && !Number.isInteger(frontMatter.rank)) {
		report('"rank" must be a whole number, written without quotes');
	}
	if ('done' in frontMatter && !isDate(frontMatter.done)) {
		report('"done" must be a date, written as YYYY-MM-DD');
	}
}

function checkSettingsValues(
	frontMatter: Record<string, unknown>,
	lists: SettingsLists,
	report: Report
): void {
	const { type, slice, status } = frontMatter;
	if ('type' in frontMatter && !lists.types.includes(String(type))) {
		report(`type "${String(type)}" must be one of ${lists.types.join(', ')}`);
	}
	if ('slice' in frontMatter && !lists.slices.includes(String(slice))) {
		report(`slice "${String(slice)}" is not in ${SETTINGS_FILE}`);
	}
	if ('status' in frontMatter && !lists.statuses.includes(String(status))) {
		report(`status "${String(status)}" is not in ${SETTINGS_FILE}`);
	}
}

function activeChildren(entries: Entry[], parent: string, type?: string): Entry[] {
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
	if (layerOf(entry.type) !== 'story') return;
	if (layerOf(parent.type) === 'story') {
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
	return `cards of ${parent} in ${slice}`;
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
	const lists = checkSettingsFile(backlogDir, files, problems);
	if (files.exists(joinPath(backlogDir, OLD_STORY_MAP_FILE))) {
		problems.push(
			`${OLD_STORY_MAP_FILE} is no longer read. Move its statuses, and its slices under "story map", to ${SETTINGS_FILE}`
		);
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
			lists === null || !('type' in frontMatter) || lists.types.includes(String(frontMatter.type));
		const entry = { card, frontMatter, type: hasKnownType ? typeOf(frontMatter) : null };
		checkProperties(entry, report);
		if (lists) checkSettingsValues(frontMatter, lists, report);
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
