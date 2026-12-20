// Lists every way the engineering folder breaks the card format in docs/card-format.md.

import {
	ENGINEERING_LINK_PROPERTIES,
	ENGINEERING_PROPERTY_ORDER,
	ENGINEERING_TEXT_PROPERTIES,
	ENGINEERING_TYPES,
	NOT_ALLOWED_ON_A_COMPONENT,
	REQUIRED_WITHOUT_PARENT,
	REQUIRED_WITH_PARENT
} from '../backlog/cardFormat.ts';
import { isSlug, linkTarget } from '../backlog/cardValues.ts';
import { type Card } from '../backlog/cards.ts';
import {
	type Entry,
	type FolderRules,
	type Report,
	byId,
	checkDoneParent,
	checkRanks,
	checkedEntries
} from '../backlog/cardRules.ts';
import { layerOf } from '../backlog/itemTypes.ts';
import type { SettingsLists } from '../settings/checkSettings.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';

const TYPES: string[] = [...ENGINEERING_TYPES];

function engineeringRules(lists: SettingsLists | null): FolderRules {
	return {
		properties: ENGINEERING_PROPERTY_ORDER,
		textProperties: ENGINEERING_TEXT_PROPERTIES,
		linkProperties: ENGINEERING_LINK_PROPERTIES,
		types: TYPES,
		notAllowed: (type) => (type === 'component' ? NOT_ALLOWED_ON_A_COMPONENT : []),
		requiredWhenActive: (type) =>
			type === 'component' ? REQUIRED_WITHOUT_PARENT : REQUIRED_WITH_PARENT,
		checkValues(frontMatter, report) {
			const { type, horizon, status } = frontMatter;
			if ('type' in frontMatter && !TYPES.includes(String(type))) {
				report(`type "${String(type)}" must be one of ${TYPES.join(', ')}`);
			}
			if (!lists) return;
			if ('horizon' in frontMatter && !lists.horizons.includes(String(horizon))) {
				report(`horizon "${String(horizon)}" is not in ${SETTINGS_FILE}`);
			}
			if ('status' in frontMatter && !lists.statuses.includes(String(status))) {
				report(`status "${String(status)}" is not in ${SETTINGS_FILE}`);
			}
		}
	};
}

function linkedId(entry: Entry, property: string): string | null {
	const id = linkTarget(entry.frontMatter[property]);
	return isSlug(id) ? id : null;
}

function checkImprovementLinks(
	entry: Entry,
	entriesById: Map<string, Entry>,
	backlogById: Map<string, Entry>,
	report: Report
): void {
	if (entry.card.isDone || entry.type !== 'improvement') return;
	const parentId = linkedId(entry, 'parent');
	const parent = parentId === null ? undefined : entriesById.get(parentId);
	if (parentId !== null && !parent) {
		report(`parent "${parentId}" names no card in the engineering folder`);
	} else if (parent && !parent.card.isDone && parent.type === 'improvement') {
		report(`an improvement's parent must be a component, and "${parentId}" is an improvement`);
	}
	const storyId = linkedId(entry, 'story');
	const story = storyId === null ? undefined : backlogById.get(storyId);
	if (storyId !== null && !story) {
		report(`story "${storyId}" names no card in the backlog folder`);
	} else if (story?.type && layerOf(story.type) !== 'story') {
		report(`"story" must link to a story, and "${storyId}" is a ${story.type}`);
	}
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
