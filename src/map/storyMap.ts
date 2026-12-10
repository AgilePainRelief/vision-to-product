// The story map built from the item files: activities, their steps, and the stories and defects under each column.

import {
	type CardColour,
	type Item,
	type StoryMapConfig,
	activeItemsByRank,
	readCards,
	readStoryMapConfig,
	toStoryMapConfig
} from '../backlog/cards.ts';
import type { FileStore } from '../backlog/fileStore.ts';
import { type ItemType, inSliceRows } from '../backlog/itemTypes.ts';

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
	statuses: string[];
	goals: Record<string, string>;
	statusColours: Record<string, CardColour>;
	storiesAndDefects: Item[];
}

export function childrenOf(items: Item[], parent: string, type?: ItemType): Item[] {
	return items.filter((item) => item.parent === parent && (!type || item.type === type));
}

export function storiesAndDefectsOf(items: Item[], parent: string): Item[] {
	return items.filter((item) => item.parent === parent && inSliceRows(item.type));
}

export function parentOfColumn({ activity, step }: Column): Item {
	return step ?? activity;
}

export function columnsOf({ activities }: Pick<StoryMap, 'activities'>): Column[] {
	return activities.flatMap(({ activity, steps }): Column[] =>
		steps.length === 0 ? [{ activity, step: null }] : steps.map((step) => ({ activity, step }))
	);
}

export function buildStoryMap(config: StoryMapConfig, items: Item[]): StoryMap {
	const activities = items
		.filter((item) => item.type === 'activity')
		.map((activity) => ({ activity, steps: childrenOf(items, activity.id, 'step') }));
	const columnParents = new Set(
		columnsOf({ activities }).map((column) => parentOfColumn(column).id)
	);
	const storiesAndDefects = items.filter(
		(item) => inSliceRows(item.type) && item.parent !== null && columnParents.has(item.parent)
	);
	const hasCardWithNoSlice = storiesAndDefects.some((card) => card.slice === null);
	return {
		activities,
		slices: hasCardWithNoSlice ? [...config.slices, null] : config.slices,
		statuses: config.statuses,
		goals: config.goals,
		statusColours: config.statusColours,
		storiesAndDefects
	};
}

export function readStoryMap(
	backlogDir: string,
	files: FileStore
): { storyMap: StoryMap | null; items: Item[] } {
	if (!files.exists(backlogDir)) return { storyMap: null, items: [] };
	const items = activeItemsByRank(readCards(backlogDir, files));
	const config = toStoryMapConfig(readStoryMapConfig(backlogDir, files));
	return { storyMap: buildStoryMap(config, items), items };
}
