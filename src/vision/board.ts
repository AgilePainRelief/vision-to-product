// Reads and checks the Product Vision Board. Format: docs/vision-format.md

import { type Section, splitSections, withSectionTexts } from '../backlog/cards.ts';
import { type FileStore, folderBeside, joinPath } from '../backlog/fileStore.ts';
import { VISION_DIR_NAME } from '../backlog/folderNames.ts';
import { TITLE_HEADING, boxProblems, readBoxes } from './box.ts';

export const BOARD_FILE = 'board.md';
const TITLE_LINE = /^# .+\n*/m;
const FIRST_SECTION = /^## /m;

// Prompts adapt Roman Pichler's Product Vision Board template (01/2023), CC BY-SA 4.0.
export const BOARD_BOXES = [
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

export interface Box {
	name: string;
	prompt: string;
	text: string;
}

export function visionDirOf(backlogDir: string): string {
	return folderBeside(backlogDir, VISION_DIR_NAME);
}

export function readBoard(visionDir: string, files: FileStore): Board | null {
	const path = joinPath(visionDir, BOARD_FILE);
	if (!files.exists(path)) return null;
	const text = files.read(path);
	return { path, title: titleOf(beforeSections(text)), sections: splitSections(text) };
}

function beforeSections(text: string): string {
	const firstSection = text.search(FIRST_SECTION);
	return firstSection === -1 ? text : text.slice(0, firstSection);
}

function titleOf(textBeforeSections: string): string | null {
	return TITLE_HEADING.exec(textBeforeSections)?.[1]?.trim() ?? null;
}

function withTitle(textBeforeSections: string, title: string): string {
	const trimmed = title.trim();
	if (trimmed === (titleOf(textBeforeSections) ?? '')) return textBeforeSections;
	if (!trimmed) return textBeforeSections.replace(TITLE_LINE, '');
	if (TITLE_HEADING.test(textBeforeSections))
		return textBeforeSections.replace(TITLE_HEADING, () => `# ${trimmed}`);
	return `# ${trimmed}\n\n${textBeforeSections}`;
}

// Changes only the title line and the boxes whose text changed, so the rest stays byte for byte.
export function withBoardText(text: string, title: string, sections: Section[]): string {
	const start = beforeSections(text);
	return withTitle(start, title) + withSectionTexts(text.slice(start.length), sections);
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
		prompts: Object.fromEntries(BOARD_BOXES.map(({ name, prompt }) => [name, prompt])),
		fileText
	};
}

export function boxesOf(board: Board): Box[] {
	return BOARD_BOXES.map(({ name, prompt }) => ({
		name,
		prompt,
		text: board.sections.find((section) => section.name === name)?.text ?? ''
	}));
}

export function boardProblems(board: Board): string[] {
	const names = board.sections.map((section) => section.name);
	const boxNames: string[] = BOARD_BOXES.map((box) => box.name);
	const unknown = names
		.filter((name) => !boxNames.includes(name))
		.map((name) => `heading "## ${name}" is not a box; the boxes are ${boxNames.join(', ')}`);
	const missing = boxNames
		.filter((name) => !names.includes(name))
		.map((name) => `heading "## ${name}" is missing`);
	const twice = boxNames
		.filter((name) => names.filter((candidate) => candidate === name).length > 1)
		.map((name) => `heading "## ${name}" is used twice`);
	return [...unknown, ...missing, ...twice];
}

export interface VisionCheckResult {
	hasBoard: boolean;
	boxCount: number;
	problems: string[];
}

export function checkVision(visionDir: string, files: FileStore): VisionCheckResult {
	const board = readBoard(visionDir, files);
	const boxes = readBoxes(visionDir, files);
	const located = (path: string) => (message: string) => `${path}: ${message}`;
	return {
		hasBoard: board !== null,
		boxCount: boxes.length,
		problems: [
			...(board === null ? [] : boardProblems(board).map(located(board.path))),
			...boxes.flatMap((box) => boxProblems(box).map(located(box.path)))
		]
	};
}

const TITLE_PLACEHOLDER = 'Product name';

export function productNameOn(board: Board | null): string | null {
	return board?.title === TITLE_PLACEHOLDER ? null : (board?.title ?? null);
}

export const BOARD_TEMPLATE = `${[`# ${TITLE_PLACEHOLDER}`, ...BOARD_BOXES.map(({ name }) => `## ${name}`)].join('\n\n')}\n`;

export function createBoard(visionDir: string, files: FileStore): void {
	const path = joinPath(visionDir, BOARD_FILE);
	if (!files.exists(path)) files.write(path, BOARD_TEMPLATE);
}

export function visionStatement(board: Board | null): string {
	return board === null ? '' : (boxesOf(board).find(({ name }) => name === 'Vision')?.text ?? '');
}
