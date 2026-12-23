// What the card dialog shows: one card's properties, and its sections as text and as formatted Markdown.

import { isPlainObject, linkTarget, typeOf } from '../backlog/cardValues.ts';
import MarkdownIt from 'markdown-it';
import { type Card, idOf } from '../backlog/cards.ts';
import type { Settings } from '../settings/settings.ts';
import { type EditableProperty, editableProperties } from './editableProperties.ts';
import { cardColour, cardHref, statusClass, typeLabel } from './render.ts';

export interface CardProperty {
	name: string;
	text: string;
	href: string | null;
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
	editable: EditableProperty[];
	sections: CardSection[];
	fileText: string;
}

export type CardView = ReadableCardView | { readable: false; id: string };

const markdown = new MarkdownIt({ html: false, linkify: false });

function linkProperty(name: string, value: unknown, cards: Card[]): CardProperty | null {
	const id = linkTarget(value);
	if (id === null) return null;
	const linked = cards.find((candidate) => idOf(candidate.path) === id);
	const title = isPlainObject(linked?.frontMatter) ? linked.frontMatter.title : undefined;
	return { name, text: String(title ?? id), href: cardHref(id) };
}

function plainProperty(name: string, value: unknown): CardProperty | null {
	return value == null ? null : { name, text: String(value), href: null };
}

export function cardView(
	card: Card,
	cards: Card[],
	settings: Settings,
	fileText: string
): CardView {
	const id = idOf(card.path);
	if (!isPlainObject(card.frontMatter)) return { readable: false, id };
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
		title: String(frontMatter.title ?? id),
		typeLabel: typeLabel(type),
		colour: cardColour(type, status, settings),
		status:
			status === null ? null : { name: status, className: statusClass(status, settings.statuses) },
		properties: properties.filter((property) => property !== null),
		editable: editableProperties(card, cards, settings),
		sections: card.sections.map(({ name, text }) => ({
			name,
			text,
			html: text ? markdown.render(text) : ''
		})),
		fileText
	};
}
