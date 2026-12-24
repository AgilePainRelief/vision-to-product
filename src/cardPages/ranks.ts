// The rank a moved card gets: a free rank between its neighbours, or new ranks for the whole group.

import { MoveRefused } from './applyMove.ts';

export const RANK_GAP = 10;

interface Ranked {
	id: string;
	rank: number;
}

export function placeBefore(cards: Ranked[], before: string | null): number {
	if (!before) return cards.length;
	const index = cards.findIndex((card) => card.id === before);
	if (index === -1) throw new MoveRefused(`No card "${before}" at that place`);
	return index;
}

export function rankBetween(lower = 0, upper = lower + 2 * RANK_GAP): number | null {
	const rank = Math.floor((lower + upper) / 2);
	return rank > lower && rank < upper ? rank : null;
}

export function renumbered<Card>(cards: Card[], moving: Card, index: number): Map<Card, number> {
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
