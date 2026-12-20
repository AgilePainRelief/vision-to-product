// Reads the cards of the engineering folder. Format: docs/card-format.md#the-engineering-folder

import { isPlainObject, linkTarget, textOrNull, typeOf } from '../backlog/cardValues.ts';
import { type Card, idOf, readCards } from '../backlog/cards.ts';
import type { FileStore } from '../backlog/fileStore.ts';
import { ENGINEERING_DIR_NAME } from '../backlog/folderNames.ts';

export interface EngineeringItem {
	id: string;
	path: string;
	type: string;
	title: string;
	parent: string | null;
	horizon: string | null;
	rank: number;
	status: string | null;
	story: string | null;
}

export function engineeringDirOf(backlogDir: string): string {
	return backlogDir.replace(/[\\/]+$/, '').replace(/[^\\/]*$/, ENGINEERING_DIR_NAME);
}

export function readEveryCard(backlogDir: string, files: FileStore): Card[] {
	return [...readCards(backlogDir, files), ...readCards(engineeringDirOf(backlogDir), files)];
}

// Trusts the card format; vision-to-product check reports what breaks it.
function toEngineeringItem(card: Card): EngineeringItem | null {
	if (card.isDone || !isPlainObject(card.frontMatter)) return null;
	const { frontMatter } = card;
	return {
		id: idOf(card.path),
		path: card.path,
		type: typeOf(frontMatter),
		title: String(frontMatter.title ?? idOf(card.path)),
		parent: linkTarget(frontMatter.parent),
		horizon: textOrNull(frontMatter.horizon),
		rank: Number(frontMatter.rank ?? 0),
		status: textOrNull(frontMatter.status),
		story: linkTarget(frontMatter.story)
	};
}

export function activeEngineeringItemsByRank(cards: Card[]): EngineeringItem[] {
	return cards
		.map(toEngineeringItem)
		.filter((item) => item !== null)
		.sort((first, second) => first.rank - second.rank);
}
