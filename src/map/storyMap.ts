// The story map built from the item files: activities, their steps, and the cards in the cell under each column.

import { type Item, activeItemsByRank, readCards } from '../backlog/cards.ts';
import type { FileStore } from '../backlog/fileStore.ts';
import { layerOf } from '../backlog/itemTypes.ts';
import { improvementsByStory } from '../engineering/engineeringMap.ts';
import { type Settings, readSettings, toSettings } from '../settings/settings.ts';

export interface ActivityColumns {
	activity: Item;
	steps: Item[];
}

export interface Column {
	activity: Item;
	step: Item | null;
}

export interface StoryMap {
	activities: ActivityColumns[];
	slices: (string | null)[];
	cellCards: Item[];
	improvementsByStory: Record<string, string[]>;
	settings: Settings;
}

export function childrenOf(items: Item[], parent: string, type?: string): Item[] {
	return items.filter((item) => item.parent === parent && (!type || item.type === type));
}

export function cellCardsOf(items: Item[], parent: string): Item[] {
	return items.filter((item) => item.parent === parent && layerOf(item.type) === 'story');
}

export function parentOfColumn({ activity, step }: Column): Item {
	return step ?? activity;
}

export function columnsOf({ activities }: Pick<StoryMap, 'activities'>): Column[] {
	return activities.flatMap(({ activity, steps }): Column[] =>
		steps.length === 0 ? [{ activity, step: null }] : steps.map((step) => ({ activity, step }))
	);
}

function activitiesOf(items: Item[]): ActivityColumns[] {
	return items
		.filter((item) => item.type === 'activity')
		.map((activity) => ({ activity, steps: childrenOf(items, activity.id, 'step') }));
}

// The cards of every cell, by rank. For two cards with the same rank, the one further left on the map comes first.
function cellCardsByRank(items: Item[], activities: ActivityColumns[]): Item[] {
	return columnsOf({ activities })
		.flatMap((column) => cellCardsOf(items, parentOfColumn(column).id))
		.sort((first, second) => first.rank - second.rank);
}

export function sliceCardsInOrder(items: Item[], slice: string | null): Item[] {
	return cellCardsByRank(items, activitiesOf(items)).filter((card) => card.slice === slice);
}

export function buildStoryMap(
	settings: Settings,
	items: Item[],
	storyImprovements: Record<string, string[]> = {}
): StoryMap {
	const activities = activitiesOf(items);
	const cellCards = cellCardsByRank(items, activities);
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
	backlogDir: string,
	files: FileStore
): { storyMap: StoryMap | null; items: Item[] } {
	if (!files.exists(backlogDir)) return { storyMap: null, items: [] };
	const items = activeItemsByRank(readCards(backlogDir, files));
	const settings = toSettings(readSettings(backlogDir, files));
	const storyMap = buildStoryMap(settings, items, improvementsByStory(backlogDir, files));
	return { storyMap, items };
}
