// Works out which files a drag in the product backlog list writes. The move rules: docs/product-backlog.md.

import { isRecord } from '../cards/cardValues.ts';
import type { ActiveBacklogCard } from '../cards/backlogCards.ts';
import { layerOf } from '../cards/cardTypes.ts';
import { type Write, changesFor } from '../cards/cards.ts';
import { MoveRefused, optionalText } from '../cardPages/applyMove.ts';
import { ranksAfterInsert } from '../cardPages/ranks.ts';
import { sliceCardsInOrder } from '../map/storyMap.ts';
import type { Settings } from '../settings/settings.ts';

export interface ListMove {
	card: string;
	slice: string | null;
	before: string | null;
}

export function parseListMove(body: unknown): ListMove {
	if (!isRecord(body)) throw new MoveRefused('A move must be an object');
	if (typeof body.card !== 'string') throw new MoveRefused('A move needs a card');
	return {
		card: body.card,
		slice: optionalText(body, 'slice'),
		before: optionalText(body, 'before')
	};
}

function isAlreadyThere(
	slice: ActiveBacklogCard[],
	moving: ActiveBacklogCard,
	before: string | null
): boolean {
	const position = slice.indexOf(moving);
	return position !== -1 && (slice[position + 1]?.id ?? null) === before;
}

export function changesForListMove(
	settings: Settings,
	activeCards: ActiveBacklogCard[],
	move: ListMove
): Write[] {
	const moving = activeCards.find(
		(card) => card.id === move.card && layerOf(card.type) === 'story'
	);
	if (!moving) throw new MoveRefused(`No active story "${move.card}"`);
	if (move.slice !== null && !settings.slices.includes(move.slice)) {
		throw new MoveRefused(`Unknown slice "${move.slice}"`);
	}
	const slice = sliceCardsInOrder(activeCards, move.slice);
	if (isAlreadyThere(slice, moving, move.before)) return [];
	const others = slice.filter((card) => card !== moving);
	return [...ranksAfterInsert(others, moving, move.before)].flatMap(([card, rank]) =>
		changesFor(card, card === moving ? { slice: move.slice, rank } : { rank })
	);
}
