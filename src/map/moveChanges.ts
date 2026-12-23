// Works out which files a drag writes. The move rules: docs/story-map.md.

import { linkTo } from '../backlog/cardValues.ts';
import { type Item, type PropertyChanges } from '../backlog/cards.ts';
import { countOf, isExtraType, layerOf } from '../backlog/itemTypes.ts';
import { folderOf, joinPath } from '../backlog/fileStore.ts';
import type { Settings } from '../settings/settings.ts';
import { ChangeRefused } from './changeRefused.ts';
import { cellCardsOf, childrenOf, sliceCardsInOrder } from './storyMap.ts';

export const RANK_GAP = 10;
export const NEW_STEP_TITLE = 'New step';

export interface Move {
	card: string;
	type: string;
	parent: string | null;
	slice: string | null;
	before: string | null;
}

export interface Write {
	path: string;
	changes: PropertyChanges;
}

export interface NewFile {
	path: string;
	text: string;
}

export interface MoveChanges {
	writes: Write[];
	newFiles: NewFile[];
}

export class MoveRefused extends ChangeRefused {}

function countedByType(cards: Item[]): string {
	const types = [...new Set(cards.map((card) => card.type))];
	return types
		.map((type) => countOf(cards.filter((card) => card.type === type).length, type))
		.join(' and ');
}

export function layerRefusal(items: Item[], moving: Item, type: string): string | null {
	if (isExtraType(type) && type !== moving.type) return `A drag cannot make a card a ${type}`;
	const steps = childrenOf(items, moving.id, 'step');
	const cards = cellCardsOf(items, moving.id);
	if (type === 'step' && steps.length > 0) {
		return `Move this ${moving.type}'s ${countOf(steps.length, 'step')} first`;
	}
	if (layerOf(type) === 'story' && steps.length + cards.length > 0) {
		const children = steps.length > 0 ? countOf(steps.length, 'step') : countedByType(cards);
		return `Move this ${moving.type}'s ${children} first`;
	}
	return null;
}

export function parentWhenDroppedInOwnColumn(items: Item[], step: Item): Item | undefined {
	const steps = childrenOf(items, step.parent ?? '', 'step');
	const index = steps.indexOf(step);
	return steps[index - 1] ?? steps[index + 1] ?? findActive(items, step.parent, 'activity');
}

export function optionalText(body: Record<string, unknown>, name: string): string | null {
	const value = body[name];
	if (value === null || value === undefined) return null;
	if (typeof value !== 'string') throw new MoveRefused(`"${name}" must be text or null`);
	return value;
}

export function parseMove(body: unknown): Move {
	if (typeof body !== 'object' || body === null) throw new MoveRefused('A move must be an object');
	const fields = body as Record<string, unknown>;
	if (typeof fields.card !== 'string' || typeof fields.type !== 'string') {
		throw new MoveRefused('A move needs a card and a type');
	}
	return {
		card: fields.card,
		type: fields.type,
		parent: optionalText(fields, 'parent'),
		slice: optionalText(fields, 'slice'),
		before: optionalText(fields, 'before')
	};
}

function findActive(items: Item[], id: string | null, type?: string): Item | undefined {
	return items.find((item) => item.id === id && (!type || item.type === type));
}

function isSteplessActivity(items: Item[], parent: Item | undefined): boolean {
	return parent?.type === 'activity' && childrenOf(items, parent.id, 'step').length === 0;
}

function refuseBadDropPlace(items: Item[], moving: Item, move: Move, settings: Settings): void {
	if (move.type === 'activity') {
		if (move.parent !== null || move.slice !== null) {
			throw new MoveRefused('An activity has no parent and no slice');
		}
		return;
	}
	if (move.parent === moving.id) throw new MoveRefused(`An item cannot be its own parent`);
	if (move.type === 'step') {
		if (!findActive(items, move.parent, 'activity')) {
			throw new MoveRefused(`No activity "${String(move.parent)}"`);
		}
		if (move.slice !== null) throw new MoveRefused('A step has no slice');
		return;
	}
	if (move.slice !== null && !settings.slices.includes(move.slice)) {
		throw new MoveRefused(`Unknown slice "${move.slice}"`);
	}
	const parent = findActive(items, move.parent);
	const others = items.filter((item) => item !== moving);
	if (parent?.type !== 'step' && !isSteplessActivity(others, parent)) {
		throw new MoveRefused(`A ${move.type}'s parent must be a step, or an activity with no steps`);
	}
}

function siblingsAt(items: Item[], moving: Item, move: Move): Item[] {
	const others = items.filter((item) => item !== moving);
	if (move.type === 'activity') return others.filter((item) => item.type === 'activity');
	if (move.type === 'step') return childrenOf(others, move.parent ?? '', 'step');
	return cellCardsOf(others, move.parent ?? '').filter((card) => card.slice === move.slice);
}

interface Ranked {
	id: string;
	rank: number;
}

function placeBefore(cards: Ranked[], before: string | null): number {
	const index = before ? cards.findIndex((card) => card.id === before) : cards.length;
	if (index === -1) throw new MoveRefused(`No item "${before}" at that place`);
	return index;
}

function rankBetween(lower = 0, upper = lower + 2 * RANK_GAP): number | null {
	const rank = Math.floor((lower + upper) / 2);
	return rank > lower && rank < upper ? rank : null;
}

function renumbered<Card>(cards: Card[], moving: Card, index: number): Map<Card, number> {
	const reordered = cards.toSpliced(index, 0, moving);
	return new Map(reordered.map((card, position) => [card, (position + 1) * RANK_GAP]));
}

export function ranksAfterInsert<Card extends Ranked>(
	siblings: Card[],
	moving: Card,
	before: string | null
): Map<Card, number> {
	const index = placeBefore(siblings, before);
	const rank = rankBetween(siblings[index - 1]?.rank, siblings[index]?.rank);
	return rank === null ? renumbered(siblings, moving, index) : new Map([[moving, rank]]);
}

function ranksInCell(items: Item[], moving: Item, move: Move): Map<Item, number> {
	const slice = sliceCardsInOrder(
		items.filter((item) => item !== moving),
		move.slice
	);
	const cell = slice.filter((card) => card.parent === move.parent);
	const index = placeBefore(cell, move.before);
	const above = cell[index - 1];
	const below = cell[index];

	const staysInSlice = layerOf(moving.type) === 'story' && moving.slice === move.slice;
	const alreadyFits =
		moving.rank > (above?.rank ?? 0) && moving.rank < (below?.rank ?? Number.POSITIVE_INFINITY);
	if (staysInSlice && alreadyFits) return new Map([[moving, moving.rank]]);

	if (below) {
		const lower = slice.findLast((card) => card.rank < below.rank);
		const rank = rankBetween(lower?.rank, below.rank);
		return rank === null
			? renumbered(slice, moving, slice.indexOf(below))
			: new Map([[moving, rank]]);
	}
	if (above && staysInSlice) {
		const upper = slice.find((card) => card.rank > above.rank);
		const rank = rankBetween(above.rank, upper?.rank);
		return rank === null
			? renumbered(slice, moving, slice.indexOf(above) + 1)
			: new Map([[moving, rank]]);
	}
	return ranksAfterInsert(slice, moving, null);
}

export function changesFor(item: Item, wanted: PropertyChanges): Write[] {
	const current: PropertyChanges = {
		type: item.type,
		parent: item.parent,
		slice: item.slice,
		rank: item.rank
	};
	const changes = Object.fromEntries(
		Object.entries(wanted).filter(([key, value]) => current[key] !== value)
	);
	return Object.keys(changes).length === 0 ? [] : [{ path: item.path, changes }];
}

function unusedId(base: string, takenIds: Set<string>): string {
	if (!takenIds.has(base)) return base;
	let number = 2;
	while (takenIds.has(`${base}-${number}`)) number++;
	return `${base}-${number}`;
}

function newStepFile(activity: Item, id: string, rank: number): NewFile {
	return {
		path: joinPath(folderOf(activity.path), `${id}.md`),
		text: `---\ntitle: ${NEW_STEP_TITLE}\ntype: step\nparent: ${linkTo(activity.id)}\nrank: ${rank}\n---\n\n## Card\n\nRename this step and say what the user does in it.\n\n## Conversation\n\n## Confirmation\n`
	};
}

function firstStepAndNewStepChanges(
	items: Item[],
	moving: Item,
	activity: Item,
	takenIds: Set<string>
): MoveChanges {
	const otherCards = cellCardsOf(items, activity.id).filter((card) => card !== moving);
	const newStepId = unusedId(`${activity.id}-step`, takenIds);
	return {
		writes: [
			...changesFor(moving, { type: 'step', parent: activity.id, slice: null, rank: RANK_GAP }),
			...otherCards.flatMap((card) => changesFor(card, { parent: newStepId }))
		],
		newFiles: [newStepFile(activity, newStepId, 2 * RANK_GAP)]
	};
}

export function changesForMove(
	settings: Settings,
	items: Item[],
	move: Move,
	takenIds: Set<string>
): MoveChanges {
	if (!settings.types.includes(move.type)) {
		throw new MoveRefused(`A move needs a type: ${settings.types.join(', ')}`);
	}
	const moving = findActive(items, move.card);
	if (!moving) throw new MoveRefused(`No active item "${move.card}"`);
	const refusal = layerRefusal(items, moving, move.type);
	if (refusal) throw new MoveRefused(refusal);
	refuseBadDropPlace(items, moving, move, settings);
	const siblings = siblingsAt(items, moving, move);

	const activity = findActive(items, move.parent, 'activity');
	const needsNewStep =
		move.type === 'step' &&
		activity !== undefined &&
		siblings.length === 0 &&
		cellCardsOf(items, activity.id).some((card) => card !== moving);
	if (activity && needsNewStep)
		return firstStepAndNewStepChanges(items, moving, activity, takenIds);

	const ranks =
		layerOf(move.type) === 'story'
			? ranksInCell(items, moving, move)
			: ranksAfterInsert(siblings, moving, move.before);
	const writes = [...ranks].flatMap(([item, rank]) =>
		item === moving
			? changesFor(item, {
					type: move.type,
					parent: move.parent,
					slice: move.slice,
					rank
				})
			: changesFor(item, { rank })
	);
	return { writes, newFiles: [] };
}
