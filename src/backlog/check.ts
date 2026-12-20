// Lists every way the product folder's cards break the card format in docs/card-format.md.

import {
	LINK_PROPERTIES,
	NOT_ALLOWED_BY_LAYER,
	PROPERTY_ORDER,
	REQUIRED_WITHOUT_PARENT,
	REQUIRED_WITH_PARENT,
	TEXT_PROPERTIES
} from './cardFormat.ts';
import { isSlug, linkTarget } from './cardValues.ts';
import { readCards } from './cards.ts';
import {
	type Entry,
	type FolderRules,
	type Report,
	activeChildren,
	byId,
	checkDoneParent,
	checkRanks,
	checkUniqueFilenames,
	checkedEntries
} from './cardRules.ts';
import { type FileStore, joinPath } from './fileStore.ts';
import { layerOf } from './itemTypes.ts';
import { checkEngineeringCards } from '../engineering/checkEngineering.ts';
import { engineeringDirOf } from '../engineering/engineeringCards.ts';
import { type SettingsLists, checkSettingsFile } from '../settings/checkSettings.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';

const OLD_STORY_MAP_FILE = 'story-map.yml';

export interface CheckResult {
	cardCount: number;
	engineeringCardCount: number;
	problems: string[];
}

function checkSettingsValues(
	frontMatter: Record<string, unknown>,
	lists: SettingsLists,
	report: Report
): void {
	const { type, slice, status } = frontMatter;
	if ('type' in frontMatter && !lists.types.includes(String(type))) {
		report(`type "${String(type)}" must be one of ${lists.types.join(', ')}`);
	}
	if ('slice' in frontMatter && !lists.slices.includes(String(slice))) {
		report(`slice "${String(slice)}" is not in ${SETTINGS_FILE}`);
	}
	if ('status' in frontMatter && !lists.statuses.includes(String(status))) {
		report(`status "${String(status)}" is not in ${SETTINGS_FILE}`);
	}
}

function backlogRules(lists: SettingsLists | null): FolderRules {
	return {
		properties: PROPERTY_ORDER,
		textProperties: TEXT_PROPERTIES,
		linkProperties: LINK_PROPERTIES,
		types: lists?.types ?? null,
		notAllowed: (type) => NOT_ALLOWED_BY_LAYER[layerOf(type)],
		requiredWhenActive: (type) =>
			type === 'activity' ? REQUIRED_WITHOUT_PARENT : REQUIRED_WITH_PARENT,
		checkValues(frontMatter, report) {
			if (lists) checkSettingsValues(frontMatter, lists, report);
		}
	};
}

function checkParent(
	entry: Entry,
	entriesById: Map<string, Entry>,
	entries: Entry[],
	report: Report
): void {
	const parentId = linkTarget(entry.frontMatter.parent);
	if (entry.card.isDone || !isSlug(parentId)) return;
	if (entry.type === null || entry.type === 'activity') return;
	const parent = entriesById.get(parentId);
	if (!parent) return report(`parent "${parentId}" names no card`);
	if (parent.card.isDone || parent.type === null) return;
	if (entry.type === 'step' && parent.type !== 'activity') {
		report(`a step's parent must be an activity, and "${parentId}" is a ${parent.type}`);
	}
	if (layerOf(entry.type) !== 'story') return;
	if (layerOf(parent.type) === 'story') {
		report(
			`a ${entry.type}'s parent must be a step or an activity, and "${parentId}" is a ${parent.type}`
		);
	}
	if (parent.type === 'activity' && activeChildren(entries, parentId, 'step').length > 0) {
		report(`activity "${parentId}" has steps, so this ${entry.type}'s parent must be one of them`);
	}
}

function rankGroup({ frontMatter, type }: Entry): string {
	if (type === 'activity') return 'activities';
	const parent = linkTarget(frontMatter.parent) ?? 'no parent';
	if (type === 'step') return `steps of ${parent}`;
	const slice = 'slice' in frontMatter ? String(frontMatter.slice) : 'no slice';
	return `cards of ${parent} in ${slice}`;
}

export function checkBacklog(backlogDir: string, files: FileStore): CheckResult {
	const engineeringDir = engineeringDirOf(backlogDir);
	if (!files.exists(backlogDir) && !files.exists(engineeringDir)) {
		return { cardCount: 0, engineeringCardCount: 0, problems: [] };
	}
	const problems: string[] = [];
	const lists = checkSettingsFile(backlogDir, files, problems);
	if (files.exists(joinPath(backlogDir, OLD_STORY_MAP_FILE))) {
		problems.push(
			`${OLD_STORY_MAP_FILE} is no longer read. Move its statuses, and its slices under "story map", to ${SETTINGS_FILE}`
		);
	}

	const cards = readCards(backlogDir, files);
	const entries = checkedEntries(cards, backlogRules(lists), problems);
	const entriesById = byId(entries);
	for (const entry of entries) {
		const report: Report = (message) => problems.push(`${entry.card.path}: ${message}`);
		checkParent(entry, entriesById, entries, report);
		checkDoneParent(entry, entries, report);
	}
	checkRanks(entries, rankGroup, problems);

	const engineeringCards = readCards(engineeringDir, files);
	checkEngineeringCards(engineeringCards, entries, lists, problems);
	checkUniqueFilenames([...cards, ...engineeringCards], problems);
	return { cardCount: cards.length, engineeringCardCount: engineeringCards.length, problems };
}
