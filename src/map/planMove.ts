// Works out which cards a drag rewrites. Takes the rank between the neighbours; renumbers the cell only when no whole number is left.

import { basename } from 'node:path';
import type { PlacedCard, Placement, StoryMap } from '../backlog/cards.ts';

export const RANK_GAP = 10;

export interface Move {
	card: string;
	slice: string;
	activity: string;
	before: string | null;
}

export interface Write {
	path: string;
	placement: Placement;
}

export class MoveRefused extends Error {}

export function isInCell(card: PlacedCard, slice: string, activity: string): boolean {
	return card.frontMatter.slice === slice && card.frontMatter.activity === activity;
}

function withPlacement(card: PlacedCard, placement: Placement): Write[] {
	const { activity, slice, rank } = card.frontMatter;
	const unchanged =
		activity === placement.activity && slice === placement.slice && rank === placement.rank;
	return unchanged ? [] : [{ path: card.path, placement }];
}

export function parseMove(body: unknown): Move {
	if (typeof body !== 'object' || body === null) throw new MoveRefused('A move must be an object');
	const { card, slice, activity, before } = body as Record<string, unknown>;
	if (typeof card !== 'string' || typeof slice !== 'string' || typeof activity !== 'string') {
		throw new MoveRefused('A move needs card, slice and activity as text');
	}
	if (before !== null && before !== undefined && typeof before !== 'string') {
		throw new MoveRefused('"before" must be text or null');
	}
	return { card, slice, activity, before: before ?? null };
}

export function planMove(storyMap: StoryMap, cards: PlacedCard[], move: Move): Write[] {
	const { card: file, slice, activity, before } = move;
	if (!storyMap.slices.includes(slice)) throw new MoveRefused(`Unknown slice "${slice}"`);
	if (!storyMap.activities.includes(activity)) {
		throw new MoveRefused(`Unknown activity "${activity}"`);
	}
	const moving = cards.find((card) => basename(card.path) === file);
	if (!moving) throw new MoveRefused(`No active card "${file}"`);

	const cellCards = cards.filter((card) => card !== moving && isInCell(card, slice, activity));
	const index = before
		? cellCards.findIndex((card) => basename(card.path) === before)
		: cellCards.length;
	if (index === -1) throw new MoveRefused(`No card "${before}" in ${slice} / ${activity}`);

	const lower = cellCards[index - 1]?.frontMatter.rank ?? 0;
	const upper = cellCards[index]?.frontMatter.rank ?? lower + 2 * RANK_GAP;
	const rank = Math.floor((lower + upper) / 2);
	if (rank > lower && rank < upper) return withPlacement(moving, { activity, slice, rank });

	const reordered = cellCards.toSpliced(index, 0, moving);
	return reordered.flatMap((card, position) =>
		withPlacement(card, { activity, slice, rank: (position + 1) * RANK_GAP })
	);
}
