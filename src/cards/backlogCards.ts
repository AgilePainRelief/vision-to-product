// Reads the cards of the backlog folder. Format: docs/card-format.md

import { textOrNull } from './cardValues.ts';
import { type ActiveCard, type Card, activeCardsByRank } from './cards.ts';

export interface ActiveBacklogCard extends ActiveCard {
	slice: string | null;
}

export function activeBacklogCardsByRank(cards: Card[]): ActiveBacklogCard[] {
	return activeCardsByRank(cards, (frontMatter) => ({ slice: textOrNull(frontMatter.slice) }));
}
