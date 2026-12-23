// Works out which files a drag on the engineering map writes. The move rules: docs/engineering-map.md.

import type { Write } from '../map/moveChanges.ts';
import { MoveRefused, optionalText, ranksAfterInsert } from '../map/moveChanges.ts';
import type { Settings } from '../settings/settings.ts';
import type { EngineeringItem } from './engineeringCards.ts';

export interface EngineeringMove {
	card: string;
	parent: string | null;
	horizon: string | null;
	before: string | null;
}

export function parseEngineeringMove(body: unknown): EngineeringMove {
	if (typeof body !== 'object' || body === null) throw new MoveRefused('A move must be an object');
	const fields = body as Record<string, unknown>;
	if (typeof fields.card !== 'string') throw new MoveRefused('A move needs a card');
	return {
		card: fields.card,
		parent: optionalText(fields, 'parent'),
		horizon: optionalText(fields, 'horizon'),
		before: optionalText(fields, 'before')
	};
}

function refuseBadDropPlace(
	settings: Settings,
	items: EngineeringItem[],
	moving: EngineeringItem,
	move: EngineeringMove
): void {
	if (moving.type === 'component') {
		if (move.parent !== null || move.horizon !== null) {
			throw new MoveRefused('A component has no parent and no horizon');
		}
		return;
	}
	const isOtherComponent = (item: EngineeringItem) =>
		item !== moving && item.id === move.parent && item.type === 'component';
	if (!items.some(isOtherComponent)) {
		throw new MoveRefused('An improvement must go under a component');
	}
	if (move.horizon !== null && !settings.horizons.includes(move.horizon)) {
		throw new MoveRefused(`Unknown horizon "${move.horizon}"`);
	}
}

function siblingsAt(
	items: EngineeringItem[],
	moving: EngineeringItem,
	move: EngineeringMove
): EngineeringItem[] {
	const others = items.filter((item) => item !== moving);
	if (moving.type === 'component') return others.filter((item) => item.type === 'component');
	return others.filter(
		(item) =>
			item.type === 'improvement' && item.parent === move.parent && item.horizon === move.horizon
	);
}

function changesFor(item: EngineeringItem, wanted: Partial<EngineeringItem>): Write[] {
	const changes = Object.fromEntries(
		Object.entries(wanted).filter(([key, value]) => item[key as keyof EngineeringItem] !== value)
	);
	return Object.keys(changes).length === 0 ? [] : [{ path: item.path, changes }];
}

export function changesForEngineeringMove(
	settings: Settings,
	items: EngineeringItem[],
	move: EngineeringMove
): Write[] {
	const moving = items.find((item) => item.id === move.card);
	if (!moving) throw new MoveRefused(`No active item "${move.card}"`);
	refuseBadDropPlace(settings, items, moving, move);
	const siblings = siblingsAt(items, moving, move);
	const ranks = ranksAfterInsert(siblings, moving, move.before);
	return [...ranks].flatMap(([item, rank]) =>
		item === moving && moving.type === 'improvement'
			? changesFor(item, { parent: move.parent, horizon: move.horizon, rank })
			: changesFor(item, { rank })
	);
}
