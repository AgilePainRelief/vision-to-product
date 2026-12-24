// Reads and writes cards. Format: docs/card-format.md

import { ENGINEERING_LINK_PROPERTIES, PROPERTY_ORDER, SECTIONS } from './cardFormat.ts';
import { isRecord, linkTarget, linkTo, textOrNull, typeOf } from './cardValues.ts';
import { type FileStore, fileName, joinPath, visibleFilesUnder } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import {
	parseYaml,
	propertyLines,
	splitFrontMatter,
	withFrontMatter,
	withProperty
} from '../markdown/frontMatter.ts';
import {
	type Section,
	headingsText,
	sectionHeading,
	splitSections,
	withSectionTexts
} from '../markdown/sections.ts';

const NO_FRONT_MATTER = 'The card has no front matter';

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

export interface CardSource<Active extends ActiveCard> {
	dirOf: (product: ProductFolders) => string;
	activeByRank: (cards: Card[]) => Active[];
}

export type PropertyChanges = Record<string, string | number | null>;

export interface Write {
	path: string;
	changes: PropertyChanges;
}

export function changesFor<Active extends ActiveCard>(
	card: Active,
	wanted: Partial<Record<keyof Active & string, string | number | null>>
): Write[] {
	const current = new Map<string, unknown>(Object.entries(card));
	const changes: PropertyChanges = {};
	for (const [key, value] of Object.entries<string | number | null | undefined>(wanted)) {
		if (value !== undefined && current.get(key) !== value) changes[key] = value;
	}
	return Object.keys(changes).length === 0 ? [] : [{ path: card.path, changes }];
}

export function idOf(path: string): string {
	return fileName(path).replace(/\.md$/, '');
}

export function titleOf(card: Card): string {
	const title = isRecord(card.frontMatter) ? card.frontMatter.title : undefined;
	return textOrNull(title) ?? idOf(card.path);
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

function readCard(path: string, files: FileStore): Card {
	const file = splitFrontMatter(files.read(path));
	if (!file) return { path, isDone: false, frontMatter: null, sections: [] };
	try {
		const frontMatter = parseYaml(file.frontMatter);
		return {
			path,
			isDone: isRecord(frontMatter) && 'done' in frontMatter,
			frontMatter,
			sections: splitSections(file.body)
		};
	} catch (error) {
		return { path, isDone: false, frontMatter: null, parseError: String(error), sections: [] };
	}
}

export function readCards(cardsDir: string, files: FileStore): Card[] {
	return cardFilesUnder(cardsDir, files).map((path) => readCard(joinPath(cardsDir, path), files));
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

export function withProperties(text: string, changes: PropertyChanges): string {
	const file = splitFrontMatter(text);
	if (!file) throw new Error(NO_FRONT_MATTER);
	let { frontMatter } = file;
	for (const [key, value] of Object.entries(changes)) {
		const isLink = ENGINEERING_LINK_PROPERTIES.includes(key);
		const written = isLink && typeof value === 'string' ? linkTo(value) : value;
		frontMatter = withProperty(frontMatter, key, written, PROPERTY_ORDER);
	}
	return withFrontMatter(frontMatter, file.body);
}

export function writeProperties(path: string, changes: PropertyChanges, files: FileStore): void {
	files.write(path, withProperties(files.read(path), changes));
}

// Changes only the title line and the sections whose text changed, so the rest stays byte for byte.
export function withTitleAndSections(text: string, title: string, sections: Section[]): string {
	const file = splitFrontMatter(text);
	if (!file) throw new Error(NO_FRONT_MATTER);
	const properties = parseYaml(file.frontMatter);
	const oldTitle: unknown = isRecord(properties) ? properties.title : undefined;
	const frontMatter =
		oldTitle === title
			? file.frontMatter
			: withProperty(file.frontMatter, 'title', title, PROPERTY_ORDER);
	return withFrontMatter(frontMatter, withSectionTexts(file.body, sections));
}

export function newCardText(properties: Record<string, string | number>, cardText: string): string {
	const [cardSection, ...otherSections] = SECTIONS;
	const sections = `${sectionHeading(cardSection)}\n\n${cardText}\n\n${headingsText(otherSections)}`;
	return withFrontMatter(propertyLines(properties), `\n${sections}`);
}
