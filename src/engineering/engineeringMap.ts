// The engineering map built from the engineering folder: components, horizons, and the improvements in each cell.

import { isRecord } from '../cards/cardValues.ts';
import { type Card, idOf, readCards, titleOf } from '../cards/cards.ts';
import type { FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { type Settings, readSettings, toSettings } from '../settings/settings.ts';
import { type ActiveEngineeringCard, activeEngineeringCardsByRank } from './engineeringCards.ts';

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

function activeImprovements(engineeringDir: string, files: FileStore): ActiveEngineeringCard[] {
	const activeCards = activeEngineeringCardsByRank(readCards(engineeringDir, files));
	return activeCards.filter((card) => card.type === 'improvement');
}

export function readEngineeringMap(
	product: ProductFolders,
	files: FileStore
): EngineeringMap | null {
	const { backlogDir, engineeringDir } = product;
	if (!files.exists(engineeringDir)) return null;
	const activeCards = activeEngineeringCardsByRank(readCards(engineeringDir, files));
	const settings = toSettings(readSettings(product, files));
	const linkedStories = new Set(activeCards.flatMap((card) => (card.story ? [card.story] : [])));
	const storyTitles = titlesOf(readCards(backlogDir, files), linkedStories);
	return buildEngineeringMap(settings, activeCards, storyTitles);
}

export function improvementsByStory(
	engineeringDir: string,
	files: FileStore
): Record<string, string[]> {
	const byStory: Record<string, string[]> = {};
	for (const improvement of activeImprovements(engineeringDir, files)) {
		if (improvement.story === null) continue;
		byStory[improvement.story] = [...(byStory[improvement.story] ?? []), improvement.title];
	}
	return byStory;
}
