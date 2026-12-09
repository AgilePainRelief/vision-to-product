// The story map built from the item files: activities, their steps, and the stories under each column.

import {
	type Item,
	type ItemType,
	type StoryMapConfig,
	activeItemsByRank,
	readCards,
	readStoryMapConfig,
	toStoryMapConfig
} from '../backlog/cards.ts';
import type { FileStore } from '../backlog/fileStore.ts';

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
	stories: Item[];
}

export function childrenOf(items: Item[], parent: string, type?: ItemType): Item[] {
	return items.filter((item) => item.parent === parent && (!type || item.type === type));
}

export function parentOfColumn({ activity, step }: Column): Item {
	return step ?? activity;
}

export function columnsOf(storyMap: StoryMap): Column[] {
	return storyMap.activities.flatMap(({ activity, steps }): Column[] =>
		steps.length === 0 ? [{ activity, step: null }] : steps.map((step) => ({ activity, step }))
	);
}

export function buildStoryMap(config: StoryMapConfig, items: Item[]): StoryMap {
	const activities = items
		.filter((item) => item.type === 'activity')
		.map((activity) => ({ activity, steps: childrenOf(items, activity.id, 'step') }));
	const columnParents = new Set(
		columnsOf({ activities, slices: [], statuses: [], goals: {}, stories: [] }).map(
			(column) => parentOfColumn(column).id
		)
	);
	const stories = items.filter(
		(item) => item.type === 'story' && item.parent !== null && columnParents.has(item.parent)
	);
	const hasStoryWithNoSlice = stories.some((story) => story.slice === null);
	return {
		activities,
		slices: hasStoryWithNoSlice ? [...config.slices, null] : config.slices,
		statuses: config.statuses,
		goals: config.goals,
		stories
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
