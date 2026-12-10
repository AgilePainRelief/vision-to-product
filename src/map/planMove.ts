// Works out which files a drag writes. Takes the rank between the neighbours; renumbers only when no whole number is left.
// Moves between layers: docs/card-format.md, "Moving to another layer".

import { type Item, type PropertyChanges, type StoryMapConfig, linkTo } from '../backlog/cards.ts';
import { ITEM_TYPES, type ItemType, inSliceRows } from '../backlog/itemTypes.ts';
import { folderOf, joinPath } from '../backlog/fileStore.ts';
import { childrenOf, storiesAndDefectsOf } from './storyMap.ts';

export const RANK_GAP = 10;
export const NEW_STEP_TITLE = 'New step';

export interface Move {
	card: string;
	type: ItemType;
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

export interface Plan {
	writes: Write[];
	newFiles: NewFile[];
}

export class MoveRefused extends Error {}

function counted(items: Item[], one: string, many: string): string {
	return `${items.length} ${items.length === 1 ? one : many}`;
}

function countedStoriesAndDefects(cards: Item[]): string {
	const stories = cards.filter((card) => card.type === 'story');
	const defects = cards.filter((card) => card.type === 'defect');
	return [
		stories.length > 0 ? counted(stories, 'story', 'stories') : '',
		defects.length > 0 ? counted(defects, 'defect', 'defects') : ''
	]
		.filter(Boolean)
		.join(' and ');
}

export function layerRefusal(items: Item[], moving: Item, type: ItemType): string | null {
	if (moving.type === 'defect' && type !== 'defect') return 'A defect moves only from cell to cell';
	if (moving.type !== 'defect' && type === 'defect') return 'A drag cannot make a card a defect';
	const steps = childrenOf(items, moving.id, 'step');
	const cards = storiesAndDefectsOf(items, moving.id);
	if (type === 'step' && steps.length > 0) {
		return `Move this ${moving.type}'s ${counted(steps, 'step', 'steps')} first`;
	}
	if (inSliceRows(type) && steps.length + cards.length > 0) {
		const children =
			steps.length > 0 ? counted(steps, 'step', 'steps') : countedStoriesAndDefects(cards);
		return `Move this ${moving.type}'s ${children} first`;
	}
	return null;
}

function optionalText(body: Record<string, unknown>, name: string): string | null {
	const value = body[name];
	if (value === null || value === undefined) return null;
	if (typeof value !== 'string') throw new MoveRefused(`"${name}" must be text or null`);
	return value;
}

export function parseMove(body: unknown): Move {
	if (typeof body !== 'object' || body === null) throw new MoveRefused('A move must be an object');
	const fields = body as Record<string, unknown>;
	const type = ITEM_TYPES.find((known) => known === fields.type);
	if (typeof fields.card !== 'string' || !type) {
		throw new MoveRefused(`A move needs a card and a type: ${ITEM_TYPES.join(', ')}`);
	}
	return {
		card: fields.card,
		type,
		parent: optionalText(fields, 'parent'),
		slice: optionalText(fields, 'slice'),
		before: optionalText(fields, 'before')
	};
}

function findActive(items: Item[], id: string | null, type?: ItemType): Item | undefined {
	return items.find((item) => item.id === id && (!type || item.type === type));
}

function siblingsAt(items: Item[], moving: Item, move: Move, config: StoryMapConfig): Item[] {
	const others = items.filter((item) => item !== moving);
	if (move.type === 'activity') {
		if (move.parent !== null || move.slice !== null) {
			throw new MoveRefused('An activity has no parent and no slice');
		}
		return others.filter((item) => item.type === 'activity');
	}
	if (move.parent === moving.id) throw new MoveRefused(`An item cannot be its own parent`);
	if (move.type === 'step') {
		if (!findActive(items, move.parent, 'activity')) {
			throw new MoveRefused(`No activity "${String(move.parent)}"`);
		}
		if (move.slice !== null) throw new MoveRefused('A step has no slice');
		return childrenOf(others, move.parent ?? '', 'step');
	}
	if (move.slice !== null && !config.slices.includes(move.slice)) {
		throw new MoveRefused(`Unknown slice "${move.slice}"`);
	}
	const parent = findActive(items, move.parent);
	const isStepless =
		parent?.type === 'activity' && childrenOf(others, parent.id, 'step').length === 0;
	if (parent?.type !== 'step' && !isStepless) {
		throw new MoveRefused(`A ${move.type}'s parent must be a step, or an activity with no steps`);
	}
	return storiesAndDefectsOf(others, move.parent ?? '').filter((card) => card.slice === move.slice);
}

function ranksAfterInsert(
	siblings: Item[],
	moving: Item,
	before: string | null
): Map<Item, number> {
	const index = before ? siblings.findIndex((item) => item.id === before) : siblings.length;
	if (index === -1) throw new MoveRefused(`No item "${before}" at that place`);
	const lower = siblings[index - 1]?.rank ?? 0;
	const upper = siblings[index]?.rank ?? lower + 2 * RANK_GAP;
	const rank = Math.floor((lower + upper) / 2);
	if (rank > lower && rank < upper) return new Map([[moving, rank]]);
	const reordered = siblings.toSpliced(index, 0, moving);
	return new Map(reordered.map((item, position) => [item, (position + 1) * RANK_GAP]));
}

function changesFor(item: Item, wanted: PropertyChanges): Write[] {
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

// An activity with no steps gets a "New step" for its other stories and defects when something becomes its first step.
function firstStepPlan(items: Item[], moving: Item, activity: Item, takenIds: Set<string>): Plan {
	const cards = storiesAndDefectsOf(items, activity.id).filter((card) => card !== moving);
	const newStepId = unusedId(`${activity.id}-step`, takenIds);
	return {
		writes: [
			...changesFor(moving, { type: 'step', parent: activity.id, slice: null, rank: RANK_GAP }),
			...cards.flatMap((card) => changesFor(card, { parent: newStepId }))
		],
		newFiles: [newStepFile(activity, newStepId, 2 * RANK_GAP)]
	};
}

export function planMove(
	config: StoryMapConfig,
	items: Item[],
	move: Move,
	takenIds: Set<string>
): Plan {
	const moving = findActive(items, move.card);
	if (!moving) throw new MoveRefused(`No active item "${move.card}"`);
	const refusal = layerRefusal(items, moving, move.type);
	if (refusal) throw new MoveRefused(refusal);
	const siblings = siblingsAt(items, moving, move, config);

	const activity = findActive(items, move.parent, 'activity');
	const needsNewStep =
		move.type === 'step' &&
		activity !== undefined &&
		siblings.length === 0 &&
		storiesAndDefectsOf(items, activity.id).some((card) => card !== moving);
	if (activity && needsNewStep) return firstStepPlan(items, moving, activity, takenIds);

	const ranks = ranksAfterInsert(siblings, moving, move.before);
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
