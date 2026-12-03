// Works out which cards a drag rewrites. Takes the rank between the neighbours; renumbers the cell only when no whole number is left.

import { type PlacedCard, type Placement, type StoryMap, stepOf } from '../backlog/cards.ts';
import { fileName } from '../backlog/fileStore.ts';

export const RANK_GAP = 10;

export interface Move {
	card: string;
	slice: string;
	activity: string;
	step: string | null;
	before: string | null;
}

export interface Write {
	path: string;
	placement: Placement;
}

export class MoveRefused extends Error {}

export function isInCell(
	card: PlacedCard,
	slice: string,
	activity: string,
	step: string | null
): boolean {
	const { frontMatter } = card;
	return frontMatter.slice === slice && frontMatter.activity === activity && stepOf(card) === step;
}

function withPlacement(card: PlacedCard, placement: Placement): Write[] {
	const { activity, slice, rank } = card.frontMatter;
	const unchanged =
		activity === placement.activity &&
		stepOf(card) === placement.step &&
		slice === placement.slice &&
		rank === placement.rank;
	return unchanged ? [] : [{ path: card.path, placement }];
}

function checkStep(storyMap: StoryMap, activity: string, step: string | null): void {
	const known = storyMap.activities.find((candidate) => candidate.name === activity);
	if (!known) throw new MoveRefused(`Unknown activity "${activity}"`);
	if (known.steps.length === 0 && step !== null) {
		throw new MoveRefused(`Activity "${activity}" has no steps`);
	}
	if (known.steps.length > 0 && (step === null || !known.steps.includes(step))) {
		throw new MoveRefused(`Unknown step "${String(step)}" in "${activity}"`);
	}
}

export function parseMove(body: unknown): Move {
	if (typeof body !== 'object' || body === null) throw new MoveRefused('A move must be an object');
	const { card, slice, activity, step, before } = body as Record<string, unknown>;
	if (typeof card !== 'string' || typeof slice !== 'string' || typeof activity !== 'string') {
		throw new MoveRefused('A move needs card, slice and activity as text');
	}
	for (const [name, value] of Object.entries({ step, before })) {
		if (value !== null && value !== undefined && typeof value !== 'string') {
			throw new MoveRefused(`"${name}" must be text or null`);
		}
	}
	return {
		card,
		slice,
		activity,
		step: typeof step === 'string' ? step : null,
		before: typeof before === 'string' ? before : null
	};
}

export function planMove(storyMap: StoryMap, cards: PlacedCard[], move: Move): Write[] {
	const { card: file, slice, activity, step, before } = move;
	if (!storyMap.slices.includes(slice)) throw new MoveRefused(`Unknown slice "${slice}"`);
	checkStep(storyMap, activity, step);
	const moving = cards.find((card) => fileName(card.path) === file);
	if (!moving) throw new MoveRefused(`No active card "${file}"`);

	const cellCards = cards.filter(
		(card) => card !== moving && isInCell(card, slice, activity, step)
	);
	const index = before
		? cellCards.findIndex((card) => fileName(card.path) === before)
		: cellCards.length;
	if (index === -1) throw new MoveRefused(`No card "${before}" in that cell`);

	const lower = cellCards[index - 1]?.frontMatter.rank ?? 0;
	const upper = cellCards[index]?.frontMatter.rank ?? lower + 2 * RANK_GAP;
	const rank = Math.floor((lower + upper) / 2);
	if (rank > lower && rank < upper) return withPlacement(moving, { activity, step, slice, rank });

	const reordered = cellCards.toSpliced(index, 0, moving);
	return reordered.flatMap((card, position) =>
		withPlacement(card, { activity, step, slice, rank: (position + 1) * RANK_GAP })
	);
}
