// Reads the cards of the engineering folder. Format: docs/card-format.md#the-engineering-folder

import { linkTarget, textOrNull } from '../cards/cardValues.ts';
import {
	type ActiveCard,
	type Card,
	type CardSource,
	activeCardsByRank,
	readCards
} from '../cards/cards.ts';
import type { FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';

export interface ActiveEngineeringCard extends ActiveCard {
	horizon: string | null;
	story: string | null;
}

export function readEveryCard(product: ProductFolders, files: FileStore): Card[] {
	return [...readCards(product.backlogDir, files), ...readCards(product.engineeringDir, files)];
}

export const ENGINEERING_CARDS: CardSource<ActiveEngineeringCard> = {
	dirOf: ({ engineeringDir }) => engineeringDir,
	activeByRank: activeEngineeringCardsByRank
};

export function activeEngineeringCardsByRank(cards: Card[]): ActiveEngineeringCard[] {
	return activeCardsByRank(cards, (frontMatter) => ({
		horizon: textOrNull(frontMatter.horizon),
		story: linkTarget(frontMatter.story)
	}));
}
