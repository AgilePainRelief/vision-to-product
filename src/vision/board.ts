// Reads and checks the Product Vision Board. Format: docs/vision-format.md

import { type FileChange, type FileStore, joinPath } from '../files/fileStore.ts';
import {
	type Section,
	beforeSections,
	headingsText,
	sectionHeading,
	splitSections,
	titleLineOf,
	withSectionTexts,
	withTitleLine
} from '../markdown/sections.ts';
import { oldProductBoxFileProblems, productBoxProblems, readProductBoxes } from './productBox.ts';

export const BOARD_FILE = 'board.md';

// Prompts adapt Roman Pichler's Product Vision Board template (01/2023), CC BY-SA 4.0.
export const BOARD_SECTIONS = [
	{
		name: 'Vision',
		prompt: 'What is the reason for creating the product? What positive change should it create?'
	},
	{
		name: 'Target Group',
		prompt: 'Who will use the product? Does someone else choose it or pay for it?'
	},
	{
		name: 'Needs',
		prompt: 'What problem does the product solve for these people?'
	},
	{
		name: 'Product',
		prompt:
			'In one sentence, what is the product? What can it do that other options cannot? What could stop you from building it?'
	},
	{
		name: 'Business Goals',
		prompt:
			'What do you, or your organisation, get from the product? How will you know it is working?'
	}
] as const;

export interface Board {
	path: string;
	title: string | null;
	sections: Section[];
}

export interface BoardSection {
	name: string;
	prompt: string;
	text: string;
}

export function readBoard(visionDir: string, files: FileStore): Board | null {
	const path = joinPath(visionDir, BOARD_FILE);
	if (!files.exists(path)) return null;
	const text = files.read(path);
	return { path, title: titleLineOf(beforeSections(text)), sections: splitSections(text) };
}

// Changes only the title line and the sections whose text changed, so the rest stays byte for byte.
export function withBoardText(text: string, title: string, sections: Section[]): string {
	const start = beforeSections(text);
	return withTitleLine(start, title) + withSectionTexts(text.slice(start.length), sections);
}

export interface BoardForEditing {
	title: string;
	sections: Section[];
	prompts: Record<string, string>;
	fileText: string;
}

export function boardForEditing(board: Board, fileText: string): BoardForEditing {
	return {
		title: board.title ?? '',
		sections: board.sections,
		prompts: Object.fromEntries(BOARD_SECTIONS.map(({ name, prompt }) => [name, prompt])),
		fileText
	};
}

export function boardSectionsOf(board: Board): BoardSection[] {
	return BOARD_SECTIONS.map(({ name, prompt }) => ({
		name,
		prompt,
		text: board.sections.find((section) => section.name === name)?.text ?? ''
	}));
}

export function boardProblems(board: Board): string[] {
	const names = board.sections.map((section) => section.name);
	const sectionNames: string[] = BOARD_SECTIONS.map((section) => section.name);
	const unknown = names
		.filter((name) => !sectionNames.includes(name))
		.map(
			(name) =>
				`heading "${sectionHeading(name)}" is not a section; the sections are ${sectionNames.join(', ')}`
		);
	const missing = sectionNames
		.filter((name) => !names.includes(name))
		.map((name) => `heading "${sectionHeading(name)}" is missing`);
	const twice = sectionNames
		.filter((name) => names.filter((candidate) => candidate === name).length > 1)
		.map((name) => `heading "${sectionHeading(name)}" is used twice`);
	return [...unknown, ...missing, ...twice];
}

export interface VisionCheckResult {
	hasBoard: boolean;
	productBoxCount: number;
	problems: string[];
}

export function checkVision(visionDir: string, files: FileStore): VisionCheckResult {
	const board = readBoard(visionDir, files);
	const productBoxes = readProductBoxes(visionDir, files);
	const located = (path: string) => (message: string) => `${path}: ${message}`;
	return {
		hasBoard: board !== null,
		productBoxCount: productBoxes.length,
		problems: [
			...(board === null ? [] : boardProblems(board).map(located(board.path))),
			...oldProductBoxFileProblems(visionDir, files),
			...productBoxes.flatMap((productBox) =>
				productBoxProblems(productBox).map(located(productBox.path))
			)
		]
	};
}

const TITLE_PLACEHOLDER = 'Product name';

export function productNameOn(board: Board | null): string | null {
	return board?.title === TITLE_PLACEHOLDER ? null : (board?.title ?? null);
}

export const BOARD_TEMPLATE = headingsText(
	BOARD_SECTIONS.map(({ name }) => name),
	TITLE_PLACEHOLDER
);

export function createBoard(visionDir: string, files: FileStore): FileChange[] {
	const path = joinPath(visionDir, BOARD_FILE);
	if (files.exists(path)) return [];
	files.write(path, BOARD_TEMPLATE);
	return [{ path, before: null, after: BOARD_TEMPLATE }];
}

export function visionStatement(board: Board | null): string {
	return board === null
		? ''
		: (boardSectionsOf(board).find(({ name }) => name === 'Vision')?.text ?? '');
}
