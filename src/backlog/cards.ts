// Reads backlog cards. Format: docs/card-format.md

import { parse } from 'yaml';
import { type FileStore, fileName, joinPath } from './fileStore.ts';

export const SECTIONS = ['Card', 'Conversation', 'Confirmation'] as const;
export const PROPERTY_ORDER = ['title', 'type', 'parent', 'slice', 'rank', 'status', 'done'];

const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
const SECTION_HEADING = /^## (.+)$/gm;
const LINK = /^\[\[([^[\]|#]+)\]\]$/;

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

export interface Item {
	id: string;
	path: string;
	type: string;
	title: string;
	parent: string | null;
	slice: string | null;
	rank: number;
	status: string | null;
}

export type PropertyChanges = Record<string, string | number | null>;

export function idOf(path: string): string {
	return fileName(path).replace(/\.md$/, '');
}

function cardFilesUnder(dir: string, files: FileStore): string[] {
	if (!files.exists(dir)) return [];
	return files
		.listFilesUnder(dir)
		.filter((path) => path.endsWith('.md') && !path.split('/').some((part) => part.startsWith('.')))
		.sort();
}

export function splitSections(body: string): Section[] {
	const headings = [...body.matchAll(SECTION_HEADING)];
	return headings.map((heading, position) => {
		const start = heading.index + heading[0].length;
		const end = headings[position + 1]?.index ?? body.length;
		return { name: (heading[1] ?? '').trim(), text: body.slice(start, end).trim() };
	});
}

function readCard(path: string, files: FileStore): Card {
	const match = FRONT_MATTER.exec(files.read(path));
	if (!match) return { path, isDone: false, frontMatter: null, sections: [] };
	try {
		const frontMatter: unknown = parse(match[1] ?? '');
		return {
			path,
			isDone: isPlainObject(frontMatter) && 'done' in frontMatter,
			frontMatter,
			sections: splitSections(match[2] ?? '')
		};
	} catch (error) {
		return { path, isDone: false, frontMatter: null, parseError: String(error), sections: [] };
	}
}

export function readCards(backlogDir: string, files: FileStore): Card[] {
	return cardFilesUnder(backlogDir, files).map((path) =>
		readCard(joinPath(backlogDir, path), files)
	);
}

export function typeOf(frontMatter: Record<string, unknown>): string {
	const { type } = frontMatter;
	return typeof type === 'string' ? type : 'story';
}

// An Obsidian link in a property: "[[filename]]", with no .md.
export function linkTarget(value: unknown): string | null {
	return typeof value === 'string' ? (LINK.exec(value)?.[1] ?? null) : null;
}

export function linkTo(id: string): string {
	return `"[[${id}]]"`;
}

function textOrNull(value: unknown): string | null {
	return value === undefined || value === null ? null : String(value);
}

// Trusts the card format; vision-to-product check reports what breaks it.
function toItem(card: Card): Item | null {
	if (card.isDone || !isPlainObject(card.frontMatter)) return null;
	const { frontMatter } = card;
	return {
		id: idOf(card.path),
		path: card.path,
		type: typeOf(frontMatter),
		title: String(frontMatter.title ?? idOf(card.path)),
		parent: linkTarget(frontMatter.parent),
		slice: textOrNull(frontMatter.slice),
		rank: Number(frontMatter.rank ?? 0),
		status: textOrNull(frontMatter.status)
	};
}

export function activeItemsByRank(cards: Card[]): Item[] {
	return cards
		.map(toItem)
		.filter((item) => item !== null)
		.sort((first, second) => first.rank - second.rank);
}

function withProperty(frontMatter: string, key: string, value: string | number | null): string {
	const line = new RegExp(`^${key}: .*$`, 'm');
	if (line.test(frontMatter)) {
		return value === null
			? frontMatter.replace(new RegExp(`^${key}: .*\\n?`, 'm'), '').replace(/\n$/, '')
			: frontMatter.replace(line, () => `${key}: ${value}`);
	}
	if (value === null) return frontMatter;
	const lines = frontMatter.split('\n');
	const earlierKeys = PROPERTY_ORDER.slice(0, PROPERTY_ORDER.indexOf(key));
	const after = lines.findLastIndex((text) =>
		earlierKeys.some((earlier) => text.startsWith(`${earlier}:`))
	);
	lines.splice(after + 1, 0, `${key}: ${value}`);
	return lines.join('\n');
}

// Changes only these lines, so the rest of the file stays byte for byte.
export function writeProperties(path: string, changes: PropertyChanges, files: FileStore): void {
	const match = FRONT_MATTER.exec(files.read(path));
	if (!match) throw new Error(`${path} has no front matter`);
	let frontMatter = match[1] ?? '';
	for (const [key, value] of Object.entries(changes)) {
		const written = key === 'parent' && typeof value === 'string' ? linkTo(value) : value;
		frontMatter = withProperty(frontMatter, key, written);
	}
	files.write(path, `---\n${frontMatter}\n---\n${match[2] ?? ''}`);
}

function sectionBody(text: string, isLast: boolean): string {
	const trimmed = text.trim();
	const gap = isLast ? '\n' : '\n\n';
	return trimmed ? `\n\n${trimmed}${gap}` : gap;
}

export function withSectionTexts(body: string, sections: Section[]): string {
	const headings = [...body.matchAll(SECTION_HEADING)];
	let written = '';
	let copiedTo = 0;
	headings.forEach((heading, position) => {
		const start = heading.index + heading[0].length;
		const end = headings[position + 1]?.index ?? body.length;
		const text = sections[position]?.text ?? '';
		if (body.slice(start, end).trim() === text.trim()) return;
		written += body.slice(copiedTo, start) + sectionBody(text, position === headings.length - 1);
		copiedTo = end;
	});
	return written + body.slice(copiedTo);
}

// Changes only the title line and the sections whose text changed, so the rest stays byte for byte.
export function withTitleAndSections(text: string, title: string, sections: Section[]): string {
	const match = FRONT_MATTER.exec(text);
	if (!match) throw new Error('The card has no front matter');
	const oldFrontMatter = match[1] ?? '';
	const oldTitle: unknown = (parse(oldFrontMatter) as Record<string, unknown> | null)?.title;
	const frontMatter =
		oldTitle === title ? oldFrontMatter : withProperty(oldFrontMatter, 'title', title);
	return `---\n${frontMatter}\n---\n${withSectionTexts(match[2] ?? '', sections)}`;
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}
