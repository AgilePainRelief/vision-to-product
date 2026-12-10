// Draws one card for the card dialog on the map: its properties, then its sections as formatted Markdown.

import MarkdownIt from 'markdown-it';
import { type Card, idOf, isPlainObject, linkTarget, typeOf } from '../backlog/cards.ts';
import type { ItemType } from '../backlog/itemTypes.ts';
import { cardHref, statusLabel } from './render.ts';
import { escapeHtml } from '../page/layout.ts';

const TYPE_LABELS: Record<ItemType, string> = {
	activity: 'Activity',
	step: 'User step',
	story: 'Story',
	defect: 'Defect'
};

const markdown = new MarkdownIt({ html: false, linkify: false });

function property(name: string, value: string): string {
	return `<dt>${name}</dt><dd>${value}</dd>`;
}

function parentLink(value: unknown, cards: Card[]): string | null {
	const id = linkTarget(value);
	if (id === null) return null;
	const parent = cards.find((candidate) => idOf(candidate.path) === id);
	const title = isPlainObject(parent?.frontMatter) ? parent.frontMatter.title : undefined;
	return `<a href="${escapeHtml(cardHref(id))}">${escapeHtml(title ?? id)}</a>`;
}

function properties(frontMatter: Record<string, unknown>, cards: Card[]): string {
	const { parent, slice, rank, done } = frontMatter;
	const parentHtml = parentLink(parent, cards);
	return [
		parentHtml === null ? '' : property('Parent', parentHtml),
		slice == null ? '' : property('Slice', escapeHtml(slice)),
		rank == null ? '' : property('Rank', escapeHtml(rank)),
		done == null ? '' : property('Done', escapeHtml(done))
	].join('');
}

function sections(card: Card): string {
	return card.sections
		.map(
			({ name, text }) =>
				`<section><h2>${escapeHtml(name)}</h2>${text ? markdown.render(text) : '<p class="empty">Nothing yet.</p>'}</section>`
		)
		.join('');
}

export function renderCard(card: Card, cards: Card[], statuses: string[]): string {
	if (!isPlainObject(card.frontMatter)) {
		return `<h1>${escapeHtml(idOf(card.path))}</h1><p class="empty">This card has no front matter that Vision to Product can read.</p>`;
	}
	const { frontMatter } = card;
	const type = typeOf(frontMatter);
	const status =
		frontMatter.status == null ? '' : statusLabel(String(frontMatter.status), statuses);
	return `<header class="${type}"><span class="type">${TYPE_LABELS[type]}</span><h1>${escapeHtml(frontMatter.title ?? idOf(card.path))}</h1>${status}</header>
<dl>${properties(frontMatter, cards)}</dl>
${sections(card)}`;
}
