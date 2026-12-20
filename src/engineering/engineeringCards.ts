// Reads the cards of the engineering folder. Format: docs/card-format.md#the-engineering-folder

import { linkTarget, textOrNull } from '../backlog/cardValues.ts';
import { type Card, type MapItem, activeMapItemsByRank, readCards } from '../backlog/cards.ts';
import type { FileStore } from '../backlog/fileStore.ts';
import { ENGINEERING_DIR_NAME } from '../backlog/folderNames.ts';

export interface EngineeringItem extends MapItem {
	horizon: string | null;
	story: string | null;
}

export function engineeringDirOf(backlogDir: string): string {
	return backlogDir.replace(/[\\/]+$/, '').replace(/[^\\/]*$/, ENGINEERING_DIR_NAME);
}

export function readEveryCard(backlogDir: string, files: FileStore): Card[] {
	return [...readCards(backlogDir, files), ...readCards(engineeringDirOf(backlogDir), files)];
}

export function activeEngineeringItemsByRank(cards: Card[]): EngineeringItem[] {
	return activeMapItemsByRank(cards, (frontMatter) => ({
		horizon: textOrNull(frontMatter.horizon),
		story: linkTarget(frontMatter.story)
	}));
}
