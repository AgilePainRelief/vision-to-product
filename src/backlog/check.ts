// Lists every way the backlog breaks the card format in docs/card-format.md.

import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parse } from 'yaml';
import {
	type Card,
	SECTIONS,
	STATUSES,
	STORY_MAP_FILE,
	isPlainObject,
	readCards,
	readStoryMap,
	statusFromBody
} from './cards.ts';

const ACTIVE_PROPERTIES = ['title', 'activity', 'release', 'rank', 'status'];
const DONE_PROPERTIES = ['title', 'activity', 'status'];
const DONE_REQUIRED = ['title', 'activity'];
const TEXT_PROPERTIES = ['title', 'activity', 'release', 'status'];
const OBSIDIAN_BASE_FILE = 'backlog.base';
const SLUG_FILENAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
// Plain words only, so Obsidian's YAML writer and Prettier cannot disagree on quoting.
const UNQUOTED_VALUE = /^[A-Za-z0-9][^:#"'`]*$/;

export interface CheckResult {
	cardCount: number;
	problems: string[];
}

type Report = (message: string) => void;
type Lists = Partial<Record<'activities' | 'releases', string[]>>;

function isPlainWords(value: unknown): boolean {
	return typeof value === 'string' && UNQUOTED_VALUE.test(value);
}

function checkStoryMap(storyMap: unknown, problems: string[]): Lists {
	const lists: Lists = {};
	for (const key of ['activities', 'releases'] as const) {
		const values = isPlainObject(storyMap) ? storyMap[key] : undefined;
		if (!Array.isArray(values) || values.length === 0) {
			problems.push(`${STORY_MAP_FILE}: "${key}" must be a non-empty list`);
			continue;
		}
		for (const value of values) {
			if (!isPlainWords(value)) {
				problems.push(`${STORY_MAP_FILE}: "${String(value)}" in ${key} is not plain words`);
			}
		}
		if (new Set(values).size !== values.length) {
			problems.push(`${STORY_MAP_FILE}: "${key}" lists a value twice`);
		}
		lists[key] = values.map(String);
	}
	return lists;
}

function checkObsidianBase(backlogDir: string, lists: Lists, problems: string[]): void {
	const path = join(backlogDir, OBSIDIAN_BASE_FILE);
	if (!existsSync(path)) return;
	const base: unknown = parse(readFileSync(path, 'utf8'));
	const views = isPlainObject(base) && Array.isArray(base.views) ? base.views : [];
	const expected = lists.activities?.join(' | ');
	for (const view of views) {
		if (!isPlainObject(view) || view.type !== 'kanban') continue;
		const groupOrder = Array.isArray(view.groupOrder) ? view.groupOrder : [];
		if (groupOrder.join(' | ') !== expected) {
			problems.push(
				`${OBSIDIAN_BASE_FILE}: view "${String(view.name)}" groupOrder differs from ${STORY_MAP_FILE}`
			);
		}
	}
}

function checkProperties(
	card: Card,
	frontMatter: Record<string, unknown>,
	lists: Lists,
	report: Report
): void {
	const allowed = card.isDone ? DONE_PROPERTIES : ACTIVE_PROPERTIES;
	for (const key of Object.keys(frontMatter)) {
		if (!allowed.includes(key)) report(`property "${key}" is not allowed here`);
	}
	const required = card.isDone ? DONE_REQUIRED : ACTIVE_PROPERTIES;
	for (const key of required) {
		if (!(key in frontMatter)) report(`property "${key}" is missing`);
	}
	for (const key of TEXT_PROPERTIES) {
		if (key in frontMatter && !isPlainWords(frontMatter[key])) {
			report(`"${key}" must be plain words with no : # or quote marks`);
		}
	}
	if ('rank' in frontMatter && !Number.isInteger(frontMatter.rank)) {
		report('"rank" must be a whole number, written without quotes');
	}
	const { activity, release, status } = frontMatter;
	if ('activity' in frontMatter && !lists.activities?.includes(String(activity))) {
		report(`activity "${String(activity)}" is not in ${STORY_MAP_FILE}`);
	}
	if ('release' in frontMatter && !lists.releases?.includes(String(release))) {
		report(`release "${String(release)}" is not in ${STORY_MAP_FILE}`);
	}
	if ('status' in frontMatter && !STATUSES.some((allowedStatus) => allowedStatus === status)) {
		report(`status "${String(status)}" is not one of ${STATUSES.join(', ')}`);
	}
}

function checkSections(card: Card, status: unknown, report: Report): void {
	const names = card.sections.map((section) => section.name);
	if (names.join('|') !== SECTIONS.join('|')) {
		report(`sections must be exactly ## ${SECTIONS.join(', ## ')} in that order`);
		return;
	}
	if (!card.sections[0]?.text) report('## Card is empty');
	const expected = statusFromBody(card);
	const isKnownStatus = STATUSES.some((allowedStatus) => allowedStatus === status);
	if (!card.isDone && isKnownStatus && status !== expected) {
		report(`status is "${String(status)}", but the sections say "${expected}"`);
	}
}

function checkRanks(cards: Card[], problems: string[]): void {
	const seen = new Map<string, string>();
	for (const card of cards) {
		if (card.isDone || !isPlainObject(card.frontMatter)) continue;
		const { release, activity, rank } = card.frontMatter;
		const cell = `${String(release)} / ${String(activity)} / ${String(rank)}`;
		const other = seen.get(cell);
		if (other)
			problems.push(`${card.path}: rank ${String(rank)} is also used by ${other} (${cell})`);
		else seen.set(cell, card.path);
	}
}

export function checkBacklog(backlogDir: string): CheckResult {
	const problems: string[] = [];
	const lists = checkStoryMap(readStoryMap(backlogDir), problems);
	checkObsidianBase(backlogDir, lists, problems);

	const cards = readCards(backlogDir);
	for (const card of cards) {
		const report: Report = (message) => problems.push(`${card.path}: ${message}`);
		if (!SLUG_FILENAME.test(basename(card.path))) report('filename must be a lowercase slug');
		if (card.parseError) report(`front matter is not valid YAML: ${card.parseError}`);
		if (!isPlainObject(card.frontMatter)) {
			if (!card.parseError) report('front matter is missing or is not a set of properties');
			continue;
		}
		checkProperties(card, card.frontMatter, lists, report);
		checkSections(card, card.frontMatter.status, report);
	}
	checkRanks(cards, problems);
	return { cardCount: cards.length, problems };
}
