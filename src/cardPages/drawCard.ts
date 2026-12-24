// Draws what every page with cards shares: a card's colour, its status and due date, and the legend.

import type { ActiveCard } from '../cards/cards.ts';
import { isExtraType } from '../cards/cardTypes.ts';
import { escapeHtml } from '../page/layout.ts';
import { safeMarkdown } from '../page/safeMarkdown.ts';
import type { Settings } from '../settings/settings.ts';
import { dueText } from './dueDate.ts';
import { DROP_HINT_CLASS, GOAL_CLASS } from './pageClasses.ts';

export function cardHref(id: string): string {
	return `#card=${encodeURIComponent(id)}`;
}

const STATUS_COLOURS = 4;

export function statusClass(status: string, statuses: string[]): string {
	const position = statuses.indexOf(status);
	return position === -1 ? 'status' : `status colour-${position % STATUS_COLOURS}`;
}

export function statusLabel(status: string, statuses: string[]): string {
	return `<span class="${statusClass(status, statuses)}">${escapeHtml(status)}</span>`;
}

export function stackedProperties(
	{ dueDate, status }: ActiveCard,
	statuses: string[],
	marker = ''
): string {
	const due = dueDate === null ? '' : `<span class="due">${escapeHtml(dueText(dueDate))}</span>`;
	const label = status === null ? '' : statusLabel(status, statuses);
	const lines = due + label + marker;
	return lines === '' ? '' : `<span class="stacked-properties">${lines}</span>`;
}

const BUILT_IN_LABELS: Record<string, string> = {
	activity: 'Activity',
	step: 'User step',
	story: 'Story',
	component: 'Component',
	improvement: 'Improvement'
};

export function typeLabel(type: string): string {
	return BUILT_IN_LABELS[type] ?? `${type.charAt(0).toUpperCase()}${type.slice(1)}`;
}

export function extraTypeName(type: string): string {
	return isExtraType(type)
		? `<span class="type-name small-label">${escapeHtml(typeLabel(type))}</span>`
		: '';
}

export function cardColour(type: string, status: string | null, settings: Settings): string {
	const statusColour = type === 'story' && status !== null ? settings.statusColours[status] : null;
	return statusColour ?? settings.typeColours[type] ?? settings.typeColours.story ?? '';
}

export function cardColourValue(colour: string): string {
	return `style="--card-colour: ${escapeHtml(colour)}"`;
}

export function swatch(colour: string, label: string): string {
	return `<span><span class="swatch" ${cardColourValue(colour)}></span>${escapeHtml(label)}</span>`;
}

export function typeLegend({
	types,
	typeColours,
	statuses,
	statusColours
}: Pick<Settings, 'types' | 'typeColours' | 'statuses' | 'statusColours'>): string {
	const typeSwatch = (type: string) => swatch(typeColours[type] ?? '', typeLabel(type));
	const colouredStories = statuses.flatMap((status) => {
		const colour = statusColours[status];
		return colour === undefined ? [] : [swatch(colour, `Story, ${status}`)];
	});
	return [
		...types.filter((type) => !isExtraType(type)).map(typeSwatch),
		...colouredStories,
		...types.filter(isExtraType).map(typeSwatch)
	].join('');
}

export function statusLegend(statuses: string[]): string {
	if (statuses.length === 0) return '';
	return `<span>Status: ${statuses.map((status) => statusLabel(status, statuses)).join(' ')}</span>`;
}

const goalMarkdown = safeMarkdown().disable(['link', 'image', 'autolink']);

export function goalHtml(goal: string | undefined): string {
	return goal === undefined
		? ''
		: `<span class="${GOAL_CLASS} markdown">${goalMarkdown.renderInline(goal)}</span>`;
}

export const DROP_HINT = `<p class="${DROP_HINT_CLASS}" hidden></p>`;
