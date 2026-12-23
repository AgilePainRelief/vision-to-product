// The card properties the card dialog edits: the ones that dragging does not set. Format: docs/card-format.md

import { isDate, isPlainObject, linkTarget, textOrNull, typeOf } from '../backlog/cardValues.ts';
import { type Card, type PropertyChanges, idOf } from '../backlog/cards.ts';
import { isEngineeringType, layerOf } from '../backlog/itemTypes.ts';
import type { Settings } from '../settings/settings.ts';

export interface Choice {
	value: string;
	label: string;
}

export interface EditableProperty {
	name: string;
	label: string;
	value: string;
	choices: Choice[] | null;
}

export type PropertyValues = Record<string, string>;

function titleOf(card: Card): string {
	const title = isPlainObject(card.frontMatter) ? card.frontMatter.title : undefined;
	return String(title ?? idOf(card.path));
}

function isActiveStory(card: Card): boolean {
	if (card.isDone || !isPlainObject(card.frontMatter)) return false;
	const type = typeOf(card.frontMatter);
	return !isEngineeringType(type) && layerOf(type) === 'story';
}

function withCurrentValue(choices: Choice[], value: string): Choice[] {
	const isListed = value === '' || choices.some((choice) => choice.value === value);
	return isListed ? choices : [...choices, { value, label: value }];
}

function storyProperty(story: unknown, cards: Card[]): EditableProperty {
	const value = linkTarget(story) ?? '';
	const stories = cards
		.filter((card) => isActiveStory(card) || idOf(card.path) === value)
		.map((card) => ({ value: idOf(card.path), label: titleOf(card) }))
		.sort((first, second) => first.label.localeCompare(second.label));
	return { name: 'story', label: 'Story', value, choices: withCurrentValue(stories, value) };
}

export function editableProperties(
	card: Card,
	cards: Card[],
	settings: Settings
): EditableProperty[] {
	const frontMatter = isPlainObject(card.frontMatter) ? card.frontMatter : {};
	const status = textOrNull(frontMatter.status) ?? '';
	const statuses = settings.statuses.map((name) => ({ value: name, label: name }));
	const dateProperty = (name: string, label: string): EditableProperty => ({
		name,
		label,
		value: textOrNull(frontMatter[name]) ?? '',
		choices: null
	});
	return [
		{
			name: 'status',
			label: 'Status',
			value: status,
			choices: withCurrentValue(statuses, status)
		},
		dateProperty('due_date', 'Due date'),
		...(typeOf(frontMatter) === 'improvement' ? [storyProperty(frontMatter.story, cards)] : []),
		dateProperty('done', 'Done')
	];
}

function valueProblem({ label, choices }: EditableProperty, value: string): string | null {
	if (value === '') return null;
	if (choices === null) {
		return isDate(value) ? null : `${label} must be a date, written as YYYY-MM-DD.`;
	}
	return choices.some((choice) => choice.value === value)
		? null
		: `${label} "${value}" is not one of the choices.`;
}

function activeChildrenProblem(card: Card, cards: Card[]): string | null {
	const children = cards.filter(
		(candidate) =>
			!candidate.isDone &&
			isPlainObject(candidate.frontMatter) &&
			linkTarget(candidate.frontMatter.parent) === idOf(card.path)
	);
	if (children.length === 0) return null;
	return `This card has active children. Finish or move them first: ${children.map(titleOf).join(', ')}.`;
}

export function planPropertyEdit(
	card: Card,
	cards: Card[],
	settings: Settings,
	edited: PropertyValues
): { changes: PropertyChanges; problems: string[] } {
	const properties = editableProperties(card, cards, settings);
	const problems = Object.keys(edited)
		.filter((name) => !properties.some((property) => property.name === name))
		.map((name) => `An edit cannot change "${name}".`);
	const changes: PropertyChanges = {};
	for (const property of properties) {
		const value = edited[property.name] ?? property.value;
		if (value === property.value) continue;
		const problem =
			valueProblem(property, value) ??
			(property.name === 'done' && value !== '' ? activeChildrenProblem(card, cards) : null);
		if (problem) problems.push(problem);
		changes[property.name] = value === '' ? null : value;
	}
	return { changes, problems };
}
