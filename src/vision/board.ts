// Reads and checks the Product Vision Board. Format: docs/vision-format.md

import { type Section, splitSections } from '../backlog/cards.ts';
import { type FileStore, joinPath } from '../backlog/fileStore.ts';
import { VISION_DIR_NAME } from '../backlog/folderNames.ts';
import { boxProblems, readBoxes } from './box.ts';

export const BOARD_FILE = 'board.md';
const TITLE = /^# (.+)$/m;

export const BOARD_BOXES = [
	{ name: 'Vision', prompt: 'Why build this product? What change should it bring about?' },
	{
		name: 'Target Group',
		prompt: 'Who are the customers and the users? Which market segment does the product serve?'
	},
	{ name: 'Needs', prompt: 'Which problem does the product solve? Which benefit does it give?' },
	{
		name: 'Product',
		prompt: 'What is the product? What makes it stand out? Can the team build it?'
	},
	{
		name: 'Business Goals',
		prompt:
			'How does the product help the company? For example: more revenue, lower cost, a new market.'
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
	return backlogDir.replace(/[\\/]+$/, '').replace(/[^\\/]*$/, VISION_DIR_NAME);
}

export function readBoard(visionDir: string, files: FileStore): Board | null {
	const path = joinPath(visionDir, BOARD_FILE);
	if (!files.exists(path)) return null;
	const text = files.read(path);
	const firstSection = text.search(/^## /m);
	const beforeSections = firstSection === -1 ? text : text.slice(0, firstSection);
	return {
		path,
		title: TITLE.exec(beforeSections)?.[1]?.trim() ?? null,
		sections: splitSections(text)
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

export const BOARD_TEMPLATE = `${['# Product name', ...BOARD_BOXES.map(({ name }) => `## ${name}`)].join('\n\n')}\n`;

export function createBoard(visionDir: string, files: FileStore): void {
	const path = joinPath(visionDir, BOARD_FILE);
	if (!files.exists(path)) files.write(path, BOARD_TEMPLATE);
}

export function visionStatement(board: Board | null): string {
	return board === null ? '' : (boxesOf(board).find(({ name }) => name === 'Vision')?.text ?? '');
}
