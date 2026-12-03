// Lists every way the backlog breaks the card format in docs/card-format.md.

import { basename, join } from 'node:path';
import { parse } from 'yaml';
import { diskFileStore } from './diskFileStore.ts';
import {
	type Activity,
	type Card,
	SECTIONS,
	STORY_MAP_FILE,
	isPlainObject,
	readCards,
	readStoryMap,
	toActivity
} from './cards.ts';

const PROPERTIES = ['title', 'activity', 'step', 'slice', 'rank', 'status', 'done'];
const ACTIVE_REQUIRED = ['title', 'activity', 'slice', 'rank'];
const DONE_REQUIRED = ['title', 'activity'];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TEXT_PROPERTIES = ['title', 'activity', 'step', 'slice', 'status'];
const OBSIDIAN_BASE_FILE = 'backlog.base';
const SLUG_FILENAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
// Plain words only, so Obsidian's YAML writer and Prettier cannot disagree on quoting.
const UNQUOTED_VALUE = /^[A-Za-z0-9][^:#"'`]*$/;

export interface CheckResult {
	cardCount: number;
	problems: string[];
}

type Report = (message: string) => void;
function isPlainWords(value: unknown): boolean {
	return typeof value === 'string' && UNQUOTED_VALUE.test(value);
}

interface Lists {
	activities?: Map<string, string[]>;
	slices?: string[];
	statuses: string[];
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

function checkActivities(values: unknown[], problems: string[]): Map<string, string[]> {
	const activities: Activity[] = [];
	for (const value of values) {
		const activity = toActivity(value);
		if (!activity || (activity.steps.length === 0 && typeof value !== 'string')) {
			problems.push(
				`${STORY_MAP_FILE}: each activity is a name, or a name with a non-empty list of steps`
			);
			continue;
		}
		checkList(`the steps of "${activity.name}"`, activity.steps, problems);
		activities.push(activity);
	}
	checkList(
		'"activities"',
		activities.map((activity) => activity.name),
		problems
	);
	return new Map(activities.map((activity) => [activity.name, activity.steps]));
}

function checkStatuses(storyMap: unknown, problems: string[]): string[] {
	const statuses = isPlainObject(storyMap) ? storyMap.statuses : undefined;
	if (statuses === undefined) return [];
	if (!Array.isArray(statuses)) {
		problems.push(`${STORY_MAP_FILE}: "statuses" must be a list`);
		return [];
	}
	checkList('"statuses"', statuses, problems);
	return statuses.map(String);
}

function checkStoryMap(storyMap: unknown, problems: string[]): Lists {
	const lists: Lists = { statuses: checkStatuses(storyMap, problems) };
	for (const key of ['activities', 'slices'] as const) {
		const values = isPlainObject(storyMap) ? storyMap[key] : undefined;
		if (!Array.isArray(values) || values.length === 0) {
			problems.push(`${STORY_MAP_FILE}: "${key}" must be a non-empty list`);
			continue;
		}
		if (key === 'activities') {
			lists.activities = checkActivities(values, problems);
		} else {
			checkList(`"${key}"`, values, problems);
			lists.slices = values.map(String);
		}
	}
	return lists;
}

function checkObsidianBase(backlogDir: string, lists: Lists, problems: string[]): void {
	const path = join(backlogDir, OBSIDIAN_BASE_FILE);
	if (!diskFileStore.exists(path)) return;
	const base: unknown = parse(diskFileStore.read(path));
	const views = isPlainObject(base) && Array.isArray(base.views) ? base.views : [];
	const expected = [...(lists.activities?.keys() ?? [])].join(' | ');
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
	for (const key of Object.keys(frontMatter)) {
		if (!PROPERTIES.includes(key)) report(`property "${key}" is not allowed`);
	}
	const required = card.isDone ? DONE_REQUIRED : ACTIVE_REQUIRED;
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
	if ('done' in frontMatter && !isDate(frontMatter.done)) {
		report('"done" must be a date, written as YYYY-MM-DD');
	}
	const { activity, slice, status } = frontMatter;
	if ('activity' in frontMatter && !lists.activities?.has(String(activity))) {
		report(`activity "${String(activity)}" is not in ${STORY_MAP_FILE}`);
	}
	checkStep(card, frontMatter, lists, report);
	if ('slice' in frontMatter && !lists.slices?.includes(String(slice))) {
		report(`slice "${String(slice)}" is not in ${STORY_MAP_FILE}`);
	}
	if ('status' in frontMatter && !lists.statuses.includes(String(status))) {
		report(`status "${String(status)}" is not in ${STORY_MAP_FILE}`);
	}
}

function isDate(value: unknown): boolean {
	if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
	const date = new Date(`${value}T00:00:00Z`);
	return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkStep(
	card: Card,
	frontMatter: Record<string, unknown>,
	lists: Lists,
	report: Report
): void {
	const activity = String(frontMatter.activity);
	const steps = lists.activities?.get(activity);
	if (!steps) return;
	if (!('step' in frontMatter)) {
		if (!card.isDone && steps.length > 0)
			report(`activity "${activity}" has steps, so "step" is missing`);
		return;
	}
	if (steps.length === 0) report(`activity "${activity}" has no steps, so "step" is not allowed`);
	else if (!steps.includes(String(frontMatter.step))) {
		report(
			`step "${String(frontMatter.step)}" is not a step of "${activity}" in ${STORY_MAP_FILE}`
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

function checkRanks(cards: Card[], problems: string[]): void {
	const seen = new Map<string, string>();
	for (const card of cards) {
		if (card.isDone || !isPlainObject(card.frontMatter)) continue;
		const { slice, activity, step, rank } = card.frontMatter;
		const column = step === undefined ? String(activity) : `${String(activity)} / ${String(step)}`;
		const cell = `${String(slice)} / ${column} / ${String(rank)}`;
		const other = seen.get(cell);
		if (other)
			problems.push(`${card.path}: rank ${String(rank)} is also used by ${other} (${cell})`);
		else seen.set(cell, card.path);
	}
}

function checkUniqueFilenames(cards: Card[], problems: string[]): void {
	const seen = new Map<string, string>();
	for (const card of cards) {
		const other = seen.get(basename(card.path));
		if (other) problems.push(`${card.path}: filename is also used by ${other}`);
		else seen.set(basename(card.path), card.path);
	}
}

export function checkBacklog(backlogDir: string): CheckResult {
	const problems: string[] = [];
	const lists = checkStoryMap(readStoryMap(backlogDir, diskFileStore), problems);
	checkObsidianBase(backlogDir, lists, problems);

	const cards = readCards(backlogDir, diskFileStore);
	for (const card of cards) {
		const report: Report = (message) => problems.push(`${card.path}: ${message}`);
		if (!SLUG_FILENAME.test(basename(card.path))) report('filename must be a lowercase slug');
		if (card.parseError) report(`front matter is not valid YAML: ${card.parseError}`);
		if (!isPlainObject(card.frontMatter)) {
			if (!card.parseError) report('front matter is missing or is not a set of properties');
			continue;
		}
		checkProperties(card, card.frontMatter, lists, report);
		checkSections(card, report);
	}
	checkRanks(cards, problems);
	checkUniqueFilenames(cards, problems);
	return { cardCount: cards.length, problems };
}
