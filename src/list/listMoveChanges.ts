// Works out which files a drag in the product backlog list writes. The move rules: docs/product-backlog.md.

import type { Item } from '../backlog/cards.ts';
import { layerOf } from '../backlog/itemTypes.ts';
import {
	MoveRefused,
	type Write,
	changesFor,
	optionalText,
	ranksAfterInsert
} from '../map/moveChanges.ts';
import { sliceCardsInOrder } from '../map/storyMap.ts';
import type { Settings } from '../settings/settings.ts';

export interface ListMove {
	card: string;
	slice: string | null;
	before: string | null;
}

export function parseListMove(body: unknown): ListMove {
	if (typeof body !== 'object' || body === null) throw new MoveRefused('A move must be an object');
	const fields = body as Record<string, unknown>;
	if (typeof fields.card !== 'string') throw new MoveRefused('A move needs a card');
	return {
		card: fields.card,
		slice: optionalText(fields, 'slice'),
		before: optionalText(fields, 'before')
	};
}

function isAlreadyThere(slice: Item[], moving: Item, before: string | null): boolean {
	const position = slice.indexOf(moving);
	return position !== -1 && (slice[position + 1]?.id ?? null) === before;
}

export function changesForListMove(settings: Settings, items: Item[], move: ListMove): Write[] {
	const moving = items.find((item) => item.id === move.card && layerOf(item.type) === 'story');
	if (!moving) throw new MoveRefused(`No active story "${move.card}"`);
	if (move.slice !== null && !settings.slices.includes(move.slice)) {
		throw new MoveRefused(`Unknown slice "${move.slice}"`);
	}
	const slice = sliceCardsInOrder(items, move.slice);
	if (isAlreadyThere(slice, moving, move.before)) return [];
	const others = slice.filter((card) => card !== moving);
	return [...ranksAfterInsert(others, moving, move.before)].flatMap(([card, rank]) =>
		changesFor(card, card === moving ? { slice: move.slice, rank } : { rank })
	);
}
