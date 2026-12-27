// The rules that every card folder shares: the backlog folder and the engineering folder. Format: docs/card-format.md

import { DATE_PROPERTIES, REQUIRED_OF_ANY_CARD, SECTIONS } from './cardFormat.ts';
import { isDate, isRecord, isPlainWords, isSlug, linkTarget, typeOf } from './cardValues.ts';
import { type Card, activeChildCards, idOf } from './cards.ts';
import { sectionHeading } from '../markdown/sections.ts';
import { fileName } from '../files/fileStore.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';

export type Report = (message: string) => void;

export interface Entry {
	card: Card;
	frontMatter: Record<string, unknown>;
	type: string | null;
}

export interface FolderRules {
	properties: string[];
	textProperties: string[];
	linkProperties: string[];
	types: string[] | null;
	allowedBySettings: Record<string, string[]>;
	notAllowed(type: string): string[];
	requiredWhenActive(type: string): string[];
}

function checkPropertyNames({ frontMatter, type }: Entry, rules: FolderRules, report: Report) {
	for (const key of Object.keys(frontMatter)) {
		if (!rules.properties.includes(key)) report(`property "${key}" is not allowed`);
		else if (type && rules.notAllowed(type).includes(key)) {
			report(`property "${key}" is not allowed when the type is ${type}`);
		}
	}
}

function checkRequiredProperties(
	{ card, frontMatter, type }: Entry,
	rules: FolderRules,
	report: Report
) {
	const required = card.isDone || !type ? REQUIRED_OF_ANY_CARD : rules.requiredWhenActive(type);
	for (const key of required) {
		if (!(key in frontMatter)) report(`property "${key}" is missing`);
	}
}

interface ValueRule {
	properties: readonly string[];
	isValid: (value: unknown) => boolean;
	problem: (property: string) => string;
}

function valueRules(rules: FolderRules): ValueRule[] {
	return [
		{
			properties: rules.textProperties,
			isValid: isPlainWords,
			problem: (property) => `"${property}" must be plain words with no : # or quote marks`
		},
		{
			properties: rules.linkProperties,
			isValid: (value) => isSlug(linkTarget(value)),
			problem: (property) =>
				`"${property}" must be a link to a card, written as "[[filename]]" with no .md`
		},
		{
			properties: ['rank'],
			isValid: (value) => Number.isInteger(value),
			problem: () => '"rank" must be a whole number, written without quotes'
		},
		{
			properties: DATE_PROPERTIES,
			isValid: isDate,
			problem: (property) => `"${property}" must be a date, written as YYYY-MM-DD`
		}
	];
}

function checkPropertyValues(
	frontMatter: Record<string, unknown>,
	rules: FolderRules,
	report: Report
) {
	for (const { properties, isValid, problem } of valueRules(rules)) {
		for (const property of properties) {
			if (property in frontMatter && !isValid(frontMatter[property])) report(problem(property));
		}
	}
}

function checkProperties(entry: Entry, rules: FolderRules, report: Report) {
	checkPropertyNames(entry, rules, report);
	checkRequiredProperties(entry, rules, report);
	checkPropertyValues(entry.frontMatter, rules, report);
}

function checkAllowedPropertyValues(
	frontMatter: Record<string, unknown>,
	rules: FolderRules,
	report: Report
): void {
	const { type } = frontMatter;
	if (rules.types && 'type' in frontMatter && !rules.types.includes(String(type))) {
		report(`type "${String(type)}" must be one of ${rules.types.join(', ')}`);
	}
	for (const [key, allowed] of Object.entries(rules.allowedBySettings)) {
		if (key in frontMatter && !allowed.includes(String(frontMatter[key]))) {
			report(`${key} "${String(frontMatter[key])}" is not in ${SETTINGS_FILE}`);
		}
	}
}

function checkSections(card: Card, report: Report): void {
	const names = card.sections.map((section) => section.name);
	if (names.join('|') !== SECTIONS.join('|')) {
		report(`sections must be exactly ${SECTIONS.map(sectionHeading).join(', ')} in that order`);
		return;
	}
	if (!card.sections[0]?.text) report(`${sectionHeading(SECTIONS[0])} is empty`);
}

export function checkedEntries(cards: Card[], rules: FolderRules, problems: string[]): Entry[] {
	const entries: Entry[] = [];
	for (const card of cards) {
		const report: Report = (message) => problems.push(`${card.path}: ${message}`);
		if (!isSlug(idOf(card.path))) report('filename must be a lowercase slug');
		if (card.parseError) report(`front matter is not valid YAML: ${card.parseError}`);
		if (!isRecord(card.frontMatter)) {
			if (!card.parseError) report('front matter is missing or is not a set of properties');
			continue;
		}
		const { frontMatter } = card;
		const hasKnownType =
			rules.types === null ||
			!('type' in frontMatter) ||
			rules.types.includes(String(frontMatter.type));
		const entry = { card, frontMatter, type: hasKnownType ? typeOf(frontMatter) : null };
		checkProperties(entry, rules, report);
		checkAllowedPropertyValues(frontMatter, rules, report);
		checkSections(card, report);
		entries.push(entry);
	}
	return entries;
}

export function byId(entries: Entry[]): Map<string, Entry> {
	return new Map(entries.map((entry) => [idOf(entry.card.path), entry]));
}

export function activeChildren(entries: Entry[], parent: string, type?: string): Entry[] {
	const children = new Set(
		activeChildCards(
			entries.map(({ card }) => card),
			parent
		)
	);
	return entries.filter((entry) => children.has(entry.card) && (!type || entry.type === type));
}

export function checkDoneParent(entry: Entry, entries: Entry[], report: Report): void {
	if (!entry.card.isDone) return;
	const children = activeChildren(entries, idOf(entry.card.path));
	if (children.length > 0) {
		report(
			`is done but has active children: ${children.map((child) => idOf(child.card.path)).join(', ')}`
		);
	}
}

export function checkRanks(
	entries: Entry[],
	rankGroup: (entry: Entry) => string,
	problems: string[]
): void {
	const seen = new Map<string, string>();
	for (const entry of entries) {
		if (entry.card.isDone) continue;
		const rank = String(entry.frontMatter.rank);
		const group = `${rankGroup(entry)} / ${rank}`;
		const other = seen.get(group);
		if (other)
			problems.push(`${entry.card.path}: rank ${rank} is also used by ${other} (${group})`);
		else seen.set(group, entry.card.path);
	}
}

export function checkUniqueFilenames(cards: Card[], problems: string[]): void {
	const seen = new Map<string, string>();
	for (const card of cards) {
		const other = seen.get(fileName(card.path));
		if (other) problems.push(`${card.path}: filename is also used by ${other}`);
		else seen.set(fileName(card.path), card.path);
	}
}
