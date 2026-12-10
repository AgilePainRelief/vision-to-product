// Draws one card for the card dialog on the map: its properties, then its sections as formatted Markdown.

import MarkdownIt from 'markdown-it';
import { type Card, idOf, isPlainObject, linkTarget, typeOf } from '../backlog/cards.ts';
import type { Settings } from '../settings/settings.ts';
import { backgroundStyle, cardColour, cardHref, statusLabel, typeLabel } from './render.ts';
import { escapeHtml } from '../page/layout.ts';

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

export function renderCard(card: Card, cards: Card[], settings: Settings): string {
	if (!isPlainObject(card.frontMatter)) {
		return `<h1>${escapeHtml(idOf(card.path))}</h1><p class="empty">This card has no front matter that Vision to Product can read.</p>`;
	}
	const { frontMatter } = card;
	const type = typeOf(frontMatter);
	const status = frontMatter.status == null ? null : String(frontMatter.status);
	const label = status === null ? '' : statusLabel(status, settings.statuses);
	const background = backgroundStyle(cardColour(type, status, settings));
	return `<header ${background}><span class="type">${escapeHtml(typeLabel(type))}</span><h1>${escapeHtml(frontMatter.title ?? idOf(card.path))}</h1>${label}</header>
<dl>${properties(frontMatter, cards)}</dl>
${sections(card)}`;
}
