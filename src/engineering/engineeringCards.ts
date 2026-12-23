// Reads the cards of the engineering folder. Format: docs/card-format.md#the-engineering-folder

import { linkTarget, textOrNull } from '../backlog/cardValues.ts';
import { type Card, type ActiveCard, activeCardsByRank, readCards } from '../backlog/cards.ts';
import { type FileStore, folderBeside } from '../backlog/fileStore.ts';
import { ENGINEERING_DIR_NAME } from '../backlog/folderNames.ts';

export interface ActiveEngineeringCard extends ActiveCard {
	horizon: string | null;
	story: string | null;
}

export function engineeringDirOf(backlogDir: string): string {
	return folderBeside(backlogDir, ENGINEERING_DIR_NAME);
}

export function readEveryCard(backlogDir: string, files: FileStore): Card[] {
	return [...readCards(backlogDir, files), ...readCards(engineeringDirOf(backlogDir), files)];
}

export function activeEngineeringCardsByRank(cards: Card[]): ActiveEngineeringCard[] {
	return activeCardsByRank(cards, (frontMatter) => ({
		horizon: textOrNull(frontMatter.horizon),
		story: linkTarget(frontMatter.story)
	}));
}
