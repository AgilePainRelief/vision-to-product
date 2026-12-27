// Lists every way the engineering folder breaks the card format in docs/card-format.md.

import {
	ENGINEERING_LINK_PROPERTIES,
	ENGINEERING_PROPERTIES,
	ENGINEERING_TEXT_PROPERTIES,
	ENGINEERING_TYPES,
	NOT_ALLOWED_ON_A_COMPONENT,
	REQUIRED_WITHOUT_PARENT,
	REQUIRED_WITH_PARENT
} from '../cards/cardFormat.ts';
import { isSlug, linkTarget } from '../cards/cardValues.ts';
import { type Card } from '../cards/cards.ts';
import {
	type Entry,
	type FolderRules,
	type Report,
	byId,
	checkDoneParent,
	checkRanks,
	checkedEntries
} from '../cards/cardRules.ts';
import { layerOf } from '../cards/cardTypes.ts';
import type { SettingsLists } from '../settings/checkSettings.ts';

const TYPES: string[] = [...ENGINEERING_TYPES];

function engineeringRules(lists: SettingsLists | null): FolderRules {
	return {
		properties: ENGINEERING_PROPERTIES,
		textProperties: ENGINEERING_TEXT_PROPERTIES,
		linkProperties: ENGINEERING_LINK_PROPERTIES,
		types: TYPES,
		allowedBySettings: lists ? { horizon: lists.horizons, status: lists.statuses } : {},
		notAllowed: (type) => (type === 'component' ? NOT_ALLOWED_ON_A_COMPONENT : []),
		requiredWhenActive: (type) =>
			type === 'component' ? REQUIRED_WITHOUT_PARENT : REQUIRED_WITH_PARENT
	};
}

function linkedId(entry: Entry, property: string): string | null {
	const id = linkTarget(entry.frontMatter[property]);
	return isSlug(id) ? id : null;
}

function checkParentLink(entry: Entry, entriesById: Map<string, Entry>, report: Report): void {
	const parentId = linkedId(entry, 'parent');
	if (parentId === null) return;
	const parent = entriesById.get(parentId);
	if (!parent) {
		report(`parent "${parentId}" names no card in the engineering folder`);
	} else if (!parent.card.isDone && parent.type === 'improvement') {
		report(`an improvement's parent must be a component, and "${parentId}" is an improvement`);
	}
}

function checkStoryLink(entry: Entry, backlogById: Map<string, Entry>, report: Report): void {
	const storyId = linkedId(entry, 'story');
	if (storyId === null) return;
	const story = backlogById.get(storyId);
	if (!story) {
		report(`story "${storyId}" names no card in the backlog folder`);
	} else if (story.type && layerOf(story.type) !== 'story') {
		report(`"story" must link to a story, and "${storyId}" is a ${story.type}`);
	}
}

function checkImprovementLinks(
	entry: Entry,
	entriesById: Map<string, Entry>,
	backlogById: Map<string, Entry>,
	report: Report
): void {
	if (entry.card.isDone || entry.type !== 'improvement') return;
	checkParentLink(entry, entriesById, report);
	checkStoryLink(entry, backlogById, report);
}

function rankGroup({ frontMatter, type }: Entry): string {
	if (type === 'component') return 'components';
	const parent = linkTarget(frontMatter.parent) ?? 'no parent';
	const horizon = 'horizon' in frontMatter ? String(frontMatter.horizon) : 'no horizon';
	return `improvements of ${parent} in ${horizon}`;
}

export function checkEngineeringCards(
	cards: Card[],
	backlogEntries: Entry[],
	lists: SettingsLists | null,
	problems: string[]
): void {
	const entries = checkedEntries(cards, engineeringRules(lists), problems);
	const entriesById = byId(entries);
	const backlogById = byId(backlogEntries);
	for (const entry of entries) {
		const report: Report = (message) => problems.push(`${entry.card.path}: ${message}`);
		checkImprovementLinks(entry, entriesById, backlogById, report);
		checkDoneParent(entry, entries, report);
	}
	checkRanks(entries, rankGroup, problems);
}
