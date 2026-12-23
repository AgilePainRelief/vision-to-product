// The story map built from the card files: activities, their steps, and the cards in the cell under each column.

import { type ActiveBacklogCard, activeBacklogCardsByRank } from '../cards/backlogCards.ts';
import { readCards } from '../cards/cards.ts';
import type { FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { layerOf } from '../cards/cardTypes.ts';
import { improvementsByStory } from '../engineering/engineeringMap.ts';
import { type Settings, readSettings, toSettings } from '../settings/settings.ts';

export interface ActivityColumns {
	activity: ActiveBacklogCard;
	steps: ActiveBacklogCard[];
}

export interface Column {
	activity: ActiveBacklogCard;
	step: ActiveBacklogCard | null;
}

export interface StoryMap {
	activities: ActivityColumns[];
	slices: (string | null)[];
	cellCards: ActiveBacklogCard[];
	improvementsByStory: Record<string, string[]>;
	settings: Settings;
}

export function childrenOf(
	activeCards: ActiveBacklogCard[],
	parent: string,
	type?: string
): ActiveBacklogCard[] {
	return activeCards.filter((card) => card.parent === parent && (!type || card.type === type));
}

export function cellCardsOf(activeCards: ActiveBacklogCard[], parent: string): ActiveBacklogCard[] {
	return activeCards.filter((card) => card.parent === parent && layerOf(card.type) === 'story');
}

export function parentOfColumn({ activity, step }: Column): ActiveBacklogCard {
	return step ?? activity;
}

export function columnsOf({ activities }: Pick<StoryMap, 'activities'>): Column[] {
	return activities.flatMap(({ activity, steps }): Column[] =>
		steps.length === 0 ? [{ activity, step: null }] : steps.map((step) => ({ activity, step }))
	);
}

function activitiesOf(activeCards: ActiveBacklogCard[]): ActivityColumns[] {
	return activeCards
		.filter((card) => card.type === 'activity')
		.map((activity) => ({ activity, steps: childrenOf(activeCards, activity.id, 'step') }));
}

// The cards of every cell, by rank. For two cards with the same rank, the one further left on the map comes first.
function cellCardsByRank(
	activeCards: ActiveBacklogCard[],
	activities: ActivityColumns[]
): ActiveBacklogCard[] {
	return columnsOf({ activities })
		.flatMap((column) => cellCardsOf(activeCards, parentOfColumn(column).id))
		.sort((first, second) => first.rank - second.rank);
}

export function sliceCardsInOrder(
	activeCards: ActiveBacklogCard[],
	slice: string | null
): ActiveBacklogCard[] {
	return cellCardsByRank(activeCards, activitiesOf(activeCards)).filter(
		(card) => card.slice === slice
	);
}

export function buildStoryMap(
	settings: Settings,
	activeCards: ActiveBacklogCard[],
	storyImprovements: Record<string, string[]> = {}
): StoryMap {
	const activities = activitiesOf(activeCards);
	const cellCards = cellCardsByRank(activeCards, activities);
	const hasCardWithNoSlice = cellCards.some((card) => card.slice === null);
	return {
		activities,
		slices: hasCardWithNoSlice ? [...settings.slices, null] : settings.slices,
		cellCards,
		improvementsByStory: storyImprovements,
		settings
	};
}

export function readStoryMap(
	product: ProductFolders,
	files: FileStore
): { storyMap: StoryMap | null; activeCards: ActiveBacklogCard[] } {
	const { backlogDir, engineeringDir } = product;
	if (!files.exists(backlogDir)) return { storyMap: null, activeCards: [] };
	const activeCards = activeBacklogCardsByRank(readCards(backlogDir, files));
	const settings = toSettings(readSettings(product, files));
	const storyMap = buildStoryMap(settings, activeCards, improvementsByStory(engineeringDir, files));
	return { storyMap, activeCards };
}
