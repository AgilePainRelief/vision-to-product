// Reads backlog cards and the story map config. Format: docs/card-format.md

import { parse } from 'yaml';
import { type FileStore, joinPath } from './fileStore.ts';

export const SECTIONS = ['Card', 'Conversation', 'Confirmation'] as const;
export const STATUSES = ['raw', 'refined', 'ready'] as const;
export type Status = (typeof STATUSES)[number];

export const STORY_MAP_FILE = 'story-map.yml';
const DONE_FOLDER = 'done';
const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
const SECTION_HEADING = /^## (.+)$/gm;

export interface Activity {
	name: string;
	steps: string[];
}

export interface StoryMap {
	activities: Activity[];
	slices: string[];
}

export interface Section {
	name: string;
	text: string;
}

export interface Card {
	path: string;
	isDone: boolean;
	frontMatter: unknown;
	parseError?: string;
	sections: Section[];
}

export interface Placement {
	activity: string;
	step: string | null;
	slice: string;
	rank: number;
}

export interface PlacedFrontMatter extends Omit<Placement, 'step'> {
	title: string;
	status: Status;
	step?: string;
}

export interface PlacedCard extends Card {
	frontMatter: PlacedFrontMatter;
}

export function readStoryMap(backlogDir: string, files: FileStore): unknown {
	return parse(files.read(joinPath(backlogDir, STORY_MAP_FILE)));
}

function isTextList(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

// An entry is an activity name, or a one-key map from the name to its steps.
export function toActivity(entry: unknown): Activity | null {
	if (typeof entry === 'string') return { name: entry, steps: [] };
	if (!isPlainObject(entry)) return null;
	const [name, ...others] = Object.keys(entry);
	const steps = name === undefined ? undefined : entry[name];
	if (name === undefined || others.length > 0 || !isTextList(steps)) return null;
	return { name, steps };
}

export function toStoryMap(raw: unknown): StoryMap {
	const activities = isPlainObject(raw) && Array.isArray(raw.activities) ? raw.activities : [];
	const parsed = activities.map(toActivity);
	if (!isPlainObject(raw) || !isTextList(raw.slices) || parsed.some((entry) => !entry)) {
		throw new Error(`${STORY_MAP_FILE} needs "activities" and "slices" as lists`);
	}
	return { activities: parsed.filter((entry) => entry !== null), slices: raw.slices };
}

export function stepOf(card: PlacedCard): string | null {
	return card.frontMatter.step ?? null;
}

function markdownFilesIn(dir: string, files: FileStore): string[] {
	if (!files.exists(dir)) return [];
	return files
		.listFiles(dir)
		.filter((name) => name.endsWith('.md'))
		.sort()
		.map((name) => joinPath(dir, name));
}

function splitSections(body: string): Section[] {
	const headings = [...body.matchAll(SECTION_HEADING)];
	return headings.map((heading, position) => {
		const start = heading.index + heading[0].length;
		const end = headings[position + 1]?.index ?? body.length;
		return { name: (heading[1] ?? '').trim(), text: body.slice(start, end).trim() };
	});
}

function readCard(path: string, isDone: boolean, files: FileStore): Card {
	const match = FRONT_MATTER.exec(files.read(path));
	if (!match) return { path, isDone, frontMatter: null, sections: [] };
	try {
		return {
			path,
			isDone,
			frontMatter: parse(match[1] ?? ''),
			sections: splitSections(match[2] ?? '')
		};
	} catch (error) {
		return { path, isDone, frontMatter: null, parseError: String(error), sections: [] };
	}
}

export function readCards(backlogDir: string, files: FileStore): Card[] {
	const doneDir = joinPath(backlogDir, DONE_FOLDER);
	return [
		...markdownFilesIn(backlogDir, files).map((path) => readCard(path, false, files)),
		...markdownFilesIn(doneDir, files).map((path) => readCard(path, true, files))
	];
}

function withStepLine(frontMatter: string, step: string | null): string {
	const stepLine = /^step: .*$/m;
	if (stepLine.test(frontMatter)) {
		return step
			? frontMatter.replace(stepLine, `step: ${step}`)
			: frontMatter.replace(/^step: .*\n?/m, '');
	}
	return step ? frontMatter.replace(/^(activity: .*)$/m, `$1\nstep: ${step}`) : frontMatter;
}

// Replaces only these lines, so the rest of the file stays byte for byte.
export function writePlacement(path: string, placement: Placement, files: FileStore): void {
	const match = FRONT_MATTER.exec(files.read(path));
	if (!match) throw new Error(`${path} has no front matter`);
	let frontMatter = match[1] ?? '';
	for (const key of ['activity', 'slice', 'rank'] as const) {
		const line = new RegExp(`^${key}: .*$`, 'm');
		if (!line.test(frontMatter)) throw new Error(`${path} has no "${key}" line`);
		frontMatter = frontMatter.replace(line, `${key}: ${placement[key]}`);
	}
	frontMatter = withStepLine(frontMatter, placement.step);
	files.write(path, `---\n${frontMatter}\n---\n${match[2] ?? ''}`);
}

function sectionText(card: Card, name: string): string {
	return card.sections.find((section) => section.name === name)?.text ?? '';
}

export function statusFromBody(card: Card): Status {
	if (sectionText(card, 'Confirmation')) return 'ready';
	if (sectionText(card, 'Conversation')) return 'refined';
	return 'raw';
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isPlaced(card: Card): card is PlacedCard {
	return !card.isDone && isPlainObject(card.frontMatter);
}

export function placedCardsByRank(backlogDir: string, files: FileStore): PlacedCard[] {
	return readCards(backlogDir, files)
		.filter(isPlaced)
		.sort((first, second) => first.frontMatter.rank - second.frontMatter.rank);
}
