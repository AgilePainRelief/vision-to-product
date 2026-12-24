import { describe, expect, it } from 'vitest';
import { memoryFileStore } from '../src/files/fileStore.ts';
import {
	BOARD_TEMPLATE,
	type Board,
	boardProblems,
	boardSectionsOf,
	checkVision,
	createBoard,
	productNameOn,
	readBoard,
	visionStatement,
	withBoardText
} from '../src/vision/board.ts';
import { BOARD_PATH } from './support/paths.ts';
import { VISION_DIR_NAME } from '../src/files/folderNames.ts';

const FULL_BOARD = `# Recipe Box

## Vision

Cooking at home is easy.

## Target Group

Busy parents.

## Needs

Plan a week of meals in minutes.

## Product

A recipe app.

## Business Goals

Grow a paying audience.
`;

function boardFrom(text: string): Board {
	const board = readBoard(VISION_DIR_NAME, memoryFileStore(new Map([[BOARD_PATH, text]])));
	if (board === null) throw new Error('The board file was not read');
	return board;
}

describe('readBoard', () => {
	it('returns null when there is no board file', () => {
		expect(readBoard(VISION_DIR_NAME, memoryFileStore(new Map()))).toBeNull();
	});

	it('reads the title and the text of each section', () => {
		const board = boardFrom(FULL_BOARD);
		expect(board.title).toBe('Recipe Box');
		expect(boardSectionsOf(board).map(({ name, text }) => [name, text])).toEqual([
			['Vision', 'Cooking at home is easy.'],
			['Target Group', 'Busy parents.'],
			['Needs', 'Plan a week of meals in minutes.'],
			['Product', 'A recipe app.'],
			['Business Goals', 'Grow a paying audience.']
		]);
	});

	it('gives a missing or empty section no text, and keeps its prompt', () => {
		const sections = boardSectionsOf(boardFrom('## Vision\n\n## Needs\n\nFast.\n'));
		expect(sections.find((section) => section.name === 'Vision')?.text).toBe('');
		expect(sections.find((section) => section.name === 'Product')?.text).toBe('');
		expect(sections.every((section) => section.prompt.length > 0)).toBe(true);
	});

	it('has no title when the file has no level-one heading', () => {
		expect(boardFrom('## Vision\n').title).toBeNull();
	});
});

describe('boardProblems', () => {
	it('passes a board with every section', () => {
		expect(boardProblems(boardFrom(FULL_BOARD))).toEqual([]);
	});

	it('passes a board whose sections are empty', () => {
		const empty = '## Vision\n## Target Group\n## Needs\n## Product\n## Business Goals\n';
		expect(boardProblems(boardFrom(empty))).toEqual([]);
	});

	it('reports a missing section', () => {
		const text = FULL_BOARD.replace('## Product\n\nA recipe app.\n\n', '');
		expect(boardProblems(boardFrom(text))).toEqual(['heading "## Product" is missing']);
	});

	it('reports a misspelled section and names the sections', () => {
		const problems = boardProblems(
			boardFrom(FULL_BOARD.replace('## Target Group', '## Target group'))
		);
		expect(problems).toContain(
			'heading "## Target group" is not a section; the sections are Vision, Target Group, Needs, Product, Business Goals'
		);
		expect(problems).toContain('heading "## Target Group" is missing');
	});

	it('reports a section used twice', () => {
		expect(boardProblems(boardFrom(`${FULL_BOARD}\n## Needs\n\nMore.\n`))).toEqual([
			'heading "## Needs" is used twice'
		]);
	});
});

describe('checkVision', () => {
	it('passes a backlog with no vision board', () => {
		expect(checkVision(VISION_DIR_NAME, memoryFileStore(new Map()))).toEqual({
			hasBoard: false,
			productBoxCount: 0,
			problems: []
		});
	});

	it('reports a board problem with the path of the board', () => {
		const files = memoryFileStore(new Map([[BOARD_PATH, '## Vision\n## Target group\n']]));
		const { hasBoard, problems } = checkVision(VISION_DIR_NAME, files);
		expect(hasBoard).toBe(true);
		expect(problems).toContainEqual(
			expect.stringMatching(/^vision\/board\.md: heading "## Target group" is not a section/)
		);
	});
});

describe('productNameOn', () => {
	it('is the title of the board', () => {
		expect(productNameOn(boardFrom(FULL_BOARD))).toBe('Recipe Box');
	});

	it('is null with no board, no title or the title from the template', () => {
		expect(productNameOn(null)).toBeNull();
		expect(productNameOn(boardFrom(FULL_BOARD.replace('# Recipe Box\n\n', '')))).toBeNull();
		expect(productNameOn(boardFrom(BOARD_TEMPLATE))).toBeNull();
	});
});

describe('createBoard', () => {
	it('writes a board from the template that follows the rules', () => {
		const fileMap = new Map<string, string>();
		createBoard(VISION_DIR_NAME, memoryFileStore(fileMap));
		expect(fileMap.get(BOARD_PATH)).toBe(BOARD_TEMPLATE);
		expect(boardProblems(boardFrom(BOARD_TEMPLATE))).toEqual([]);
	});

	it('leaves an existing board alone', () => {
		const fileMap = new Map([[BOARD_PATH, FULL_BOARD]]);
		createBoard(VISION_DIR_NAME, memoryFileStore(fileMap));
		expect(fileMap.get(BOARD_PATH)).toBe(FULL_BOARD);
	});
});

describe('visionStatement', () => {
	it('is the text of the Vision section', () => {
		expect(visionStatement(boardFrom(FULL_BOARD))).toBe('Cooking at home is easy.');
	});

	it('is empty when there is no board', () => {
		expect(visionStatement(null)).toBe('');
	});
});

describe('withBoardText', () => {
	const sectionsOf = (text: string) => boardFrom(text).sections;

	it('keeps the file byte for byte when nothing changed', () => {
		expect(withBoardText(FULL_BOARD, 'Recipe Box', sectionsOf(FULL_BOARD))).toBe(FULL_BOARD);
	});

	it('changes only the title line and the edited section', () => {
		const sections = sectionsOf(FULL_BOARD).map((section) =>
			section.name === 'Needs' ? { ...section, text: 'Plan a week in $& minutes.' } : section
		);
		expect(withBoardText(FULL_BOARD, 'Recipe Box Plus', sections)).toBe(
			FULL_BOARD.replace('# Recipe Box', '# Recipe Box Plus').replace(
				'Plan a week of meals in minutes.',
				() => 'Plan a week in $& minutes.'
			)
		);
	});

	it('adds the title line to a board with none, and removes it when the title is emptied', () => {
		const untitled = FULL_BOARD.replace('# Recipe Box\n\n', '');
		expect(withBoardText(untitled, 'Recipe Box', sectionsOf(untitled))).toBe(FULL_BOARD);
		expect(withBoardText(FULL_BOARD, '', sectionsOf(FULL_BOARD))).toBe(untitled);
	});
});
