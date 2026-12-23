// The engineering map built from the engineering folder: components, horizons, and the improvements in each cell.

import { isRecord } from '../backlog/cardValues.ts';
import { type Card, idOf, readCards, titleOf } from '../backlog/cards.ts';
import type { FileStore } from '../backlog/fileStore.ts';
import { type Settings, readSettings, toSettings } from '../settings/settings.ts';
import {
	type ActiveEngineeringCard,
	activeEngineeringCardsByRank,
	engineeringDirOf
} from './engineeringCards.ts';

export interface EngineeringMap {
	components: ActiveEngineeringCard[];
	horizons: (string | null)[];
	improvements: ActiveEngineeringCard[];
	storyTitles: Record<string, string>;
	settings: Settings;
}

function titlesOf(cards: Card[], ids: Set<string>): Record<string, string> {
	return Object.fromEntries(
		cards.flatMap((card): [string, string][] => {
			const id = idOf(card.path);
			if (!ids.has(id) || !isRecord(card.frontMatter)) return [];
			return [[id, titleOf(card)]];
		})
	);
}

export function buildEngineeringMap(
	settings: Settings,
	activeCards: ActiveEngineeringCard[],
	storyTitles: Record<string, string> = {}
): EngineeringMap {
	const components = activeCards.filter((card) => card.type === 'component');
	const componentIds = new Set(components.map((component) => component.id));
	const improvements = activeCards.filter(
		(card) => card.type === 'improvement' && card.parent !== null && componentIds.has(card.parent)
	);
	const hasImprovementWithNoHorizon = improvements.some((card) => card.horizon === null);
	return {
		components,
		horizons: hasImprovementWithNoHorizon ? [...settings.horizons, null] : settings.horizons,
		improvements,
		storyTitles,
		settings
	};
}

function activeImprovements(backlogDir: string, files: FileStore): ActiveEngineeringCard[] {
	const activeCards = activeEngineeringCardsByRank(readCards(engineeringDirOf(backlogDir), files));
	return activeCards.filter((card) => card.type === 'improvement');
}

export function readEngineeringMap(backlogDir: string, files: FileStore): EngineeringMap | null {
	const engineeringDir = engineeringDirOf(backlogDir);
	if (!files.exists(engineeringDir)) return null;
	const activeCards = activeEngineeringCardsByRank(readCards(engineeringDir, files));
	const settings = toSettings(readSettings(backlogDir, files));
	const linkedStories = new Set(activeCards.flatMap((card) => (card.story ? [card.story] : [])));
	const storyTitles = titlesOf(readCards(backlogDir, files), linkedStories);
	return buildEngineeringMap(settings, activeCards, storyTitles);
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
