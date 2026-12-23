// Reads and writes cards. Format: docs/card-format.md

import { parse } from 'yaml';
import { ENGINEERING_LINK_PROPERTIES, PROPERTY_ORDER } from './cardFormat.ts';
import { isRecord, linkTarget, linkTo, textOrNull, typeOf } from './cardValues.ts';
import { type FileStore, fileName, joinPath, visibleFilesUnder } from './fileStore.ts';

const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
const SECTION_HEADING = /^## (.+)$/gm;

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

export interface ActiveCard {
	id: string;
	path: string;
	type: string;
	title: string;
	parent: string | null;
	rank: number;
	status: string | null;
	dueDate: string | null;
}

export interface ActiveBacklogCard extends ActiveCard {
	slice: string | null;
}

export type PropertyChanges = Record<string, string | number | null>;

export function idOf(path: string): string {
	return fileName(path).replace(/\.md$/, '');
}

export function titleOf(card: Card): string {
	const title = isRecord(card.frontMatter) ? card.frontMatter.title : undefined;
	return String(title ?? idOf(card.path));
}

export function findCard(cards: Card[], id: string): Card | undefined {
	return cards.find((card) => idOf(card.path) === id);
}

export function activeChildCards(cards: Card[], parent: string): Card[] {
	return cards.filter(
		(card) =>
			!card.isDone && isRecord(card.frontMatter) && linkTarget(card.frontMatter.parent) === parent
	);
}

function cardFilesUnder(dir: string, files: FileStore): string[] {
	return visibleFilesUnder(dir, files).filter((path) => path.endsWith('.md'));
}

export function withoutFrontMatter(text: string): string {
	return FRONT_MATTER.exec(text)?.[2] ?? text;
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
			isDone: isRecord(frontMatter) && 'done' in frontMatter,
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

// Trusts the card format; vision-to-product check reports what breaks it.
export function activeCardsByRank<Extra>(
	cards: Card[],
	extraOf: (frontMatter: Record<string, unknown>) => Extra
): (ActiveCard & Extra)[] {
	return cards
		.flatMap((card) => {
			if (card.isDone || !isRecord(card.frontMatter)) return [];
			const { frontMatter } = card;
			const id = idOf(card.path);
			const activeCard: ActiveCard = {
				id,
				path: card.path,
				type: typeOf(frontMatter),
				title: titleOf(card),
				parent: linkTarget(frontMatter.parent),
				rank: Number(frontMatter.rank ?? 0),
				status: textOrNull(frontMatter.status),
				dueDate: textOrNull(frontMatter.due_date)
			};
			return [{ ...activeCard, ...extraOf(frontMatter) }];
		})
		.sort((first, second) => first.rank - second.rank);
}

export function activeBacklogCardsByRank(cards: Card[]): ActiveBacklogCard[] {
	return activeCardsByRank(cards, (frontMatter) => ({ slice: textOrNull(frontMatter.slice) }));
}

function withProperty(frontMatter: string, key: string, value: string | number | null): string {
	const line = new RegExp(`^${key}:.*$`, 'm');
	if (line.test(frontMatter)) {
		return value === null
			? frontMatter.replace(new RegExp(`^${key}:.*\\n?`, 'm'), '').replace(/\n$/, '')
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

export function withProperties(text: string, changes: PropertyChanges): string {
	const match = FRONT_MATTER.exec(text);
	if (!match) throw new Error('The card has no front matter');
	let frontMatter = match[1] ?? '';
	for (const [key, value] of Object.entries(changes)) {
		const isLink = ENGINEERING_LINK_PROPERTIES.includes(key);
		const written = isLink && typeof value === 'string' ? linkTo(value) : value;
		frontMatter = withProperty(frontMatter, key, written);
	}
	return `---\n${frontMatter}\n---\n${match[2] ?? ''}`;
}

export function writeProperties(path: string, changes: PropertyChanges, files: FileStore): void {
	files.write(path, withProperties(files.read(path), changes));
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
