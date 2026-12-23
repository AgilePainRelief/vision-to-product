// What the card dialog shows: one card's properties, and its sections as text and as formatted Markdown.

import { isRecord, linkTarget, typeOf } from '../backlog/cardValues.ts';
import { type Card, findCard, idOf, titleOf } from '../backlog/cards.ts';
import type { Settings } from '../settings/settings.ts';
import { safeMarkdown } from '../page/safeMarkdown.ts';
import { type EditableProperty, editableProperties } from './editableProperties.ts';
import { cardColour, cardHref, statusClass, typeLabel } from './render.ts';

export interface CardProperty {
	name: string;
	text: string;
	href: string | null;
}

export interface CardLink {
	text: string;
	href: string;
}

export interface CardSection {
	name: string;
	text: string;
	html: string;
}

export interface ReadableCardView {
	readable: true;
	id: string;
	title: string;
	typeLabel: string;
	colour: string;
	status: { name: string; className: string } | null;
	properties: CardProperty[];
	improvements: CardLink[];
	editable: EditableProperty[];
	sections: CardSection[];
	fileText: string;
}

export type CardView = ReadableCardView | { readable: false; id: string };

const markdown = safeMarkdown();

function linkProperty(name: string, value: unknown, cards: Card[]): CardProperty | null {
	const id = linkTarget(value);
	if (id === null) return null;
	const linked = findCard(cards, id);
	return { name, text: linked ? titleOf(linked) : id, href: cardHref(id) };
}

function plainProperty(name: string, value: unknown): CardProperty | null {
	return value == null ? null : { name, text: String(value), href: null };
}

function helps(improvement: Card, storyId: string): boolean {
	const { isDone, frontMatter } = improvement;
	if (isDone || !isRecord(frontMatter)) return false;
	return typeOf(frontMatter) === 'improvement' && linkTarget(frontMatter.story) === storyId;
}

function rankOf({ frontMatter }: Card): number {
	return isRecord(frontMatter) ? Number(frontMatter.rank ?? 0) : 0;
}

function improvementsThatHelp(storyId: string, cards: Card[]): CardLink[] {
	return cards
		.filter((card) => helps(card, storyId))
		.sort((first, second) => rankOf(first) - rankOf(second))
		.map((improvement) => ({
			text: titleOf(improvement),
			href: cardHref(idOf(improvement.path))
		}));
}

export function cardView(
	card: Card,
	cards: Card[],
	settings: Settings,
	fileText: string
): CardView {
	const id = idOf(card.path);
	if (!isRecord(card.frontMatter)) return { readable: false, id };
	const { frontMatter } = card;
	const type = typeOf(frontMatter);
	const status = frontMatter.status == null ? null : String(frontMatter.status);
	const properties = [
		linkProperty('Parent', frontMatter.parent, cards),
		plainProperty('Slice', frontMatter.slice),
		plainProperty('Horizon', frontMatter.horizon),
		plainProperty('Rank', frontMatter.rank),
		plainProperty('Due date', frontMatter.due_date),
		linkProperty('Story', frontMatter.story, cards),
		plainProperty('Done', frontMatter.done)
	];
	return {
		readable: true,
		id,
		title: titleOf(card),
		typeLabel: typeLabel(type),
		colour: cardColour(type, status, settings),
		status:
			status === null ? null : { name: status, className: statusClass(status, settings.statuses) },
		properties: properties.filter((property) => property !== null),
		improvements: improvementsThatHelp(id, cards),
		editable: editableProperties(card, cards, settings),
		sections: card.sections.map(({ name, text }) => ({
			name,
			text,
			html: text ? markdown.render(text) : ''
		})),
		fileText
	};
}
