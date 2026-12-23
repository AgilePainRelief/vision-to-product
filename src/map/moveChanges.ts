// Works out which files a drag writes. The move rules: docs/story-map.md.

import { isRecord, linkTo } from '../cards/cardValues.ts';
import type { ActiveBacklogCard } from '../cards/backlogCards.ts';
import type { PropertyChanges } from '../cards/cards.ts';
import { countOf, isExtraType, layerOf } from '../cards/cardTypes.ts';
import { folderOf, joinPath } from '../files/fileStore.ts';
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

function countedByType(cards: ActiveBacklogCard[]): string {
	const types = [...new Set(cards.map((card) => card.type))];
	return types
		.map((type) => countOf(cards.filter((card) => card.type === type).length, type))
		.join(' and ');
}

export function layerRefusal(
	activeCards: ActiveBacklogCard[],
	moving: ActiveBacklogCard,
	type: string
): string | null {
	if (isExtraType(type) && type !== moving.type) return `A drag cannot make a card a ${type}`;
	const steps = childrenOf(activeCards, moving.id, 'step');
	const cards = cellCardsOf(activeCards, moving.id);
	if (type === 'step' && steps.length > 0) {
		return `Move this ${moving.type}'s ${countOf(steps.length, 'step')} first`;
	}
	if (layerOf(type) === 'story' && steps.length + cards.length > 0) {
		const children = steps.length > 0 ? countOf(steps.length, 'step') : countedByType(cards);
		return `Move this ${moving.type}'s ${children} first`;
	}
	return null;
}

export function parentWhenDroppedInOwnColumn(
	activeCards: ActiveBacklogCard[],
	step: ActiveBacklogCard
): ActiveBacklogCard | undefined {
	const steps = childrenOf(activeCards, step.parent ?? '', 'step');
	const index = steps.indexOf(step);
	return steps[index - 1] ?? steps[index + 1] ?? findActive(activeCards, step.parent, 'activity');
}

export function optionalText(body: Record<string, unknown>, name: string): string | null {
	const value = body[name];
	if (value === null || value === undefined) return null;
	if (typeof value !== 'string') throw new MoveRefused(`"${name}" must be text or null`);
	return value;
}

export function parseMove(body: unknown): Move {
	if (!isRecord(body)) throw new MoveRefused('A move must be an object');
	if (typeof body.card !== 'string' || typeof body.type !== 'string') {
		throw new MoveRefused('A move needs a card and a type');
	}
	return {
		card: body.card,
		type: body.type,
		parent: optionalText(body, 'parent'),
		slice: optionalText(body, 'slice'),
		before: optionalText(body, 'before')
	};
}

function findActive(
	activeCards: ActiveBacklogCard[],
	id: string | null,
	type?: string
): ActiveBacklogCard | undefined {
	return activeCards.find((card) => card.id === id && (!type || card.type === type));
}

function isSteplessActivity(
	activeCards: ActiveBacklogCard[],
	parent: ActiveBacklogCard | undefined
): boolean {
	return parent?.type === 'activity' && childrenOf(activeCards, parent.id, 'step').length === 0;
}

function refuseBadDropTarget(
	activeCards: ActiveBacklogCard[],
	moving: ActiveBacklogCard,
	move: Move,
	settings: Settings
): void {
	if (move.type === 'activity') {
		if (move.parent !== null || move.slice !== null) {
			throw new MoveRefused('An activity has no parent and no slice');
		}
		return;
	}
	if (move.parent === moving.id) throw new MoveRefused(`A card cannot be its own parent`);
	if (move.type === 'step') {
		if (!findActive(activeCards, move.parent, 'activity')) {
			throw new MoveRefused(`No activity "${String(move.parent)}"`);
		}
		if (move.slice !== null) throw new MoveRefused('A step has no slice');
		return;
	}
	if (move.slice !== null && !settings.slices.includes(move.slice)) {
		throw new MoveRefused(`Unknown slice "${move.slice}"`);
	}
	const parent = findActive(activeCards, move.parent);
	const others = activeCards.filter((card) => card !== moving);
	if (parent?.type !== 'step' && !isSteplessActivity(others, parent)) {
		throw new MoveRefused(`A ${move.type}'s parent must be a step, or an activity with no steps`);
	}
}

function siblingsAt(
	activeCards: ActiveBacklogCard[],
	moving: ActiveBacklogCard,
	move: Move
): ActiveBacklogCard[] {
	const others = activeCards.filter((card) => card !== moving);
	if (move.type === 'activity') return others.filter((card) => card.type === 'activity');
	if (move.type === 'step') return childrenOf(others, move.parent ?? '', 'step');
	return cellCardsOf(others, move.parent ?? '').filter((card) => card.slice === move.slice);
}

interface Ranked {
	id: string;
	rank: number;
}

function placeBefore(cards: Ranked[], before: string | null): number {
	if (!before) return cards.length;
	const index = cards.findIndex((card) => card.id === before);
	if (index === -1) throw new MoveRefused(`No card "${before}" at that place`);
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

function ranksInCell(
	activeCards: ActiveBacklogCard[],
	moving: ActiveBacklogCard,
	move: Move
): Map<ActiveBacklogCard, number> {
	const slice = sliceCardsInOrder(
		activeCards.filter((card) => card !== moving),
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

export function changesFor(card: ActiveBacklogCard, wanted: PropertyChanges): Write[] {
	const current: PropertyChanges = {
		type: card.type,
		parent: card.parent,
		slice: card.slice,
		rank: card.rank
	};
	const changes = Object.fromEntries(
		Object.entries(wanted).filter(([key, value]) => current[key] !== value)
	);
	return Object.keys(changes).length === 0 ? [] : [{ path: card.path, changes }];
}

function unusedId(base: string, takenIds: Set<string>): string {
	if (!takenIds.has(base)) return base;
	let number = 2;
	while (takenIds.has(`${base}-${number}`)) number++;
	return `${base}-${number}`;
}

function newStepFile(activity: ActiveBacklogCard, id: string, rank: number): NewFile {
	return {
		path: joinPath(folderOf(activity.path), `${id}.md`),
		text: `---\ntitle: ${NEW_STEP_TITLE}\ntype: step\nparent: ${linkTo(activity.id)}\nrank: ${rank}\n---\n\n## Card\n\nRename this step and say what the user does in it.\n\n## Conversation\n\n## Confirmation\n`
	};
}

function firstStepAndNewStepChanges(
	activeCards: ActiveBacklogCard[],
	moving: ActiveBacklogCard,
	activity: ActiveBacklogCard,
	takenIds: Set<string>
): MoveChanges {
	const otherCards = cellCardsOf(activeCards, activity.id).filter((card) => card !== moving);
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
	activeCards: ActiveBacklogCard[],
	move: Move,
	takenIds: Set<string>
): MoveChanges {
	if (!settings.types.includes(move.type)) {
		throw new MoveRefused(`A move needs a type: ${settings.types.join(', ')}`);
	}
	const moving = findActive(activeCards, move.card);
	if (!moving) throw new MoveRefused(`No active card "${move.card}"`);
	const refusal = layerRefusal(activeCards, moving, move.type);
	if (refusal) throw new MoveRefused(refusal);
	refuseBadDropTarget(activeCards, moving, move, settings);
	const siblings = siblingsAt(activeCards, moving, move);

	const activity = findActive(activeCards, move.parent, 'activity');
	const needsNewStep =
		move.type === 'step' &&
		activity !== undefined &&
		siblings.length === 0 &&
		cellCardsOf(activeCards, activity.id).some((card) => card !== moving);
	if (activity && needsNewStep)
		return firstStepAndNewStepChanges(activeCards, moving, activity, takenIds);

	const ranks =
		layerOf(move.type) === 'story'
			? ranksInCell(activeCards, moving, move)
			: ranksAfterInsert(siblings, moving, move.before);
	const writes = [...ranks].flatMap(([card, rank]) =>
		card === moving
			? changesFor(card, {
					type: move.type,
					parent: move.parent,
					slice: move.slice,
					rank
				})
			: changesFor(card, { rank })
	);
	return { writes, newFiles: [] };
}
