// The engineering map built from the engineering folder: components, horizons, and the improvements in each cell.

import { isPlainObject } from '../backlog/cardValues.ts';
import { type Card, idOf, readCards } from '../backlog/cards.ts';
import type { FileStore } from '../backlog/fileStore.ts';
import { type Settings, readSettings, toSettings } from '../settings/settings.ts';
import {
	type EngineeringItem,
	activeEngineeringItemsByRank,
	engineeringDirOf
} from './engineeringCards.ts';

export interface EngineeringMap {
	components: EngineeringItem[];
	horizons: (string | null)[];
	improvements: EngineeringItem[];
	storyTitles: Record<string, string>;
	settings: Settings;
}

function titlesOf(cards: Card[], ids: Set<string>): Record<string, string> {
	return Object.fromEntries(
		cards.flatMap((card): [string, string][] => {
			const id = idOf(card.path);
			if (!ids.has(id) || !isPlainObject(card.frontMatter)) return [];
			return [[id, String(card.frontMatter.title ?? id)]];
		})
	);
}

export function buildEngineeringMap(
	settings: Settings,
	items: EngineeringItem[],
	storyTitles: Record<string, string> = {}
): EngineeringMap {
	const components = items.filter((item) => item.type === 'component');
	const componentIds = new Set(components.map((component) => component.id));
	const improvements = items.filter(
		(item) => item.type === 'improvement' && item.parent !== null && componentIds.has(item.parent)
	);
	const hasImprovementWithNoHorizon = improvements.some((item) => item.horizon === null);
	return {
		components,
		horizons: hasImprovementWithNoHorizon ? [...settings.horizons, null] : settings.horizons,
		improvements,
		storyTitles,
		settings
	};
}

function activeImprovements(backlogDir: string, files: FileStore): EngineeringItem[] {
	const items = activeEngineeringItemsByRank(readCards(engineeringDirOf(backlogDir), files));
	return items.filter((item) => item.type === 'improvement');
}

export function readEngineeringMap(backlogDir: string, files: FileStore): EngineeringMap | null {
	const engineeringDir = engineeringDirOf(backlogDir);
	if (!files.exists(engineeringDir)) return null;
	const items = activeEngineeringItemsByRank(readCards(engineeringDir, files));
	const settings = toSettings(readSettings(backlogDir, files));
	const linkedStories = new Set(items.flatMap((item) => (item.story ? [item.story] : [])));
	const storyTitles = titlesOf(readCards(backlogDir, files), linkedStories);
	return buildEngineeringMap(settings, items, storyTitles);
}

export function improvementsByStory(
	backlogDir: string,
	files: FileStore
): Record<string, string[]> {
	const byStory: Record<string, string[]> = {};
	for (const improvement of activeImprovements(backlogDir, files)) {
		if (improvement.story === null) continue;
		byStory[improvement.story] = [...(byStory[improvement.story] ?? []), improvement.title];
	}
	return byStory;
}
