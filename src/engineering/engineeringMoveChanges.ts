// Works out which files a drag on the engineering map writes. The move rules: docs/engineering-map.md.

import { isRecord } from '../backlog/cardValues.ts';
import type { Write } from '../map/moveChanges.ts';
import { MoveRefused, optionalText, ranksAfterInsert } from '../map/moveChanges.ts';
import type { Settings } from '../settings/settings.ts';
import type { ActiveEngineeringCard } from './engineeringCards.ts';

export interface EngineeringMove {
	card: string;
	parent: string | null;
	horizon: string | null;
	before: string | null;
}

export function parseEngineeringMove(body: unknown): EngineeringMove {
	if (!isRecord(body)) throw new MoveRefused('A move must be an object');
	if (typeof body.card !== 'string') throw new MoveRefused('A move needs a card');
	return {
		card: body.card,
		parent: optionalText(body, 'parent'),
		horizon: optionalText(body, 'horizon'),
		before: optionalText(body, 'before')
	};
}

function refuseBadDropTarget(
	settings: Settings,
	activeCards: ActiveEngineeringCard[],
	moving: ActiveEngineeringCard,
	move: EngineeringMove
): void {
	if (moving.type === 'component') {
		if (move.parent !== null || move.horizon !== null) {
			throw new MoveRefused('A component has no parent and no horizon');
		}
		return;
	}
	const isOtherComponent = (card: ActiveEngineeringCard) =>
		card !== moving && card.id === move.parent && card.type === 'component';
	if (!activeCards.some(isOtherComponent)) {
		throw new MoveRefused('An improvement must go under a component');
	}
	if (move.horizon !== null && !settings.horizons.includes(move.horizon)) {
		throw new MoveRefused(`Unknown horizon "${move.horizon}"`);
	}
}

function siblingsAt(
	activeCards: ActiveEngineeringCard[],
	moving: ActiveEngineeringCard,
	move: EngineeringMove
): ActiveEngineeringCard[] {
	const others = activeCards.filter((card) => card !== moving);
	if (moving.type === 'component') return others.filter((card) => card.type === 'component');
	return others.filter(
		(card) =>
			card.type === 'improvement' && card.parent === move.parent && card.horizon === move.horizon
	);
}

function changesFor(card: ActiveEngineeringCard, wanted: Partial<ActiveEngineeringCard>): Write[] {
	const changes = Object.fromEntries(
		Object.entries(wanted).filter(
			([key, value]) => card[key as keyof ActiveEngineeringCard] !== value
		)
	);
	return Object.keys(changes).length === 0 ? [] : [{ path: card.path, changes }];
}

export function changesForEngineeringMove(
	settings: Settings,
	activeCards: ActiveEngineeringCard[],
	move: EngineeringMove
): Write[] {
	const moving = activeCards.find((card) => card.id === move.card);
	if (!moving) throw new MoveRefused(`No active card "${move.card}"`);
	refuseBadDropTarget(settings, activeCards, moving, move);
	const siblings = siblingsAt(activeCards, moving, move);
	const ranks = ranksAfterInsert(siblings, moving, move.before);
	return [...ranks].flatMap(([card, rank]) =>
		card === moving && moving.type === 'improvement'
			? changesFor(card, { parent: move.parent, horizon: move.horizon, rank })
			: changesFor(card, { rank })
	);
}
