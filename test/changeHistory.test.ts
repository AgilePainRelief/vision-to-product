import { describe, expect, it } from 'vitest';
import { readCards } from '../src/cards/cards.ts';
import { memoryFileStore } from '../src/files/fileStore.ts';
import { changeHistory } from '../src/hosts/changeHistory.ts';
import { ChangeRefused } from '../src/page/changeRefused.ts';
import { CONFLICT } from '../src/page/httpStatus.ts';
import {
	CREATE_BOARD_PATH,
	EDIT_BOARD_PATH,
	EDIT_CARD_PATH,
	MOVE_PATH
} from '../src/page/routes.ts';
import { BOARD_TEMPLATE } from '../src/vision/board.ts';
import { MoveRefused } from '../src/cardPages/applyMove.ts';
import { BACKLOG_DIR_NAME } from '../src/files/folderNames.ts';
import { fixtureInMemory } from './support/productInMemory.ts';
import { BOARD_PATH, inBacklog } from './support/paths.ts';
import { PRODUCT } from './support/paths.ts';

const NO_BODY = undefined;
const TO_FIRST_STEP = { card: 'pay-by-card', type: 'step', parent: 'pay' };
const TO_LATER = { card: 'pay-by-card', type: 'story', parent: 'pay', slice: 'later' };

function historyOver(files: Map<string, string>) {
	return changeHistory(PRODUCT, memoryFileStore(files));
}

describe('moves on files in memory', () => {
	it('reads active and done cards', () => {
		const cards = readCards(BACKLOG_DIR_NAME, memoryFileStore(fixtureInMemory()));
		expect(cards.filter((card) => card.isDone)).toHaveLength(1);
	});

	it('writes the new placement into the moved card', () => {
		const files = fixtureInMemory();
		const moved = historyOver(files).change(MOVE_PATH, {
			card: 'pay-by-card',
			type: 'story',
			parent: 'pay',
			slice: 'later',
			before: null
		});
		expect(moved).toEqual(['pay-by-card.md']);
		expect(files.get(inBacklog('pay-by-card.md'))).toMatch(/^slice: later$/m);
	});

	it('refuses a move to an unknown slice and changes nothing', () => {
		const files = fixtureInMemory();
		const before = new Map(files);
		const move = { card: 'pay-by-card', type: 'story', parent: 'pay', slice: 'never' };
		expect(() => historyOver(files).change(MOVE_PATH, move)).toThrow(MoveRefused);
		expect(files).toEqual(before);
	});

	it('creates the New step file and moves the other stories into it', () => {
		const files = fixtureInMemory();
		const moved = historyOver(files).change(MOVE_PATH, TO_FIRST_STEP);
		expect(moved).toEqual(['pay-step.md', 'pay-by-card.md', 'pay-by-invoice.md']);
		expect(files.get(inBacklog('pay-step.md'))).toMatch(/^title: New step$/m);
		expect(files.get(inBacklog('pay-by-invoice.md'))).toMatch(/^parent: "\[\[pay-step\]\]"$/m);
	});
});

describe('undo', () => {
	it('puts back every file the move changed, and removes the New step it created', () => {
		const files = fixtureInMemory();
		const original = new Map(files);
		const history = historyOver(files);
		history.change(MOVE_PATH, TO_FIRST_STEP);
		expect(history.undo()).toEqual(['pay-step.md', 'pay-by-card.md', 'pay-by-invoice.md']);
		expect(files).toEqual(original);
		expect(history.undoLabel()).toBeNull();
	});

	it('undoes the moves in reverse order', () => {
		const files = fixtureInMemory();
		const original = new Map(files);
		const history = historyOver(files);
		history.change(MOVE_PATH, TO_LATER);
		history.change(MOVE_PATH, TO_FIRST_STEP);
		history.undo();
		history.undo();
		expect(files).toEqual(original);
	});

	it('refuses when a file changed after the move, and leaves the file as it is', () => {
		const files = fixtureInMemory();
		const history = historyOver(files);
		history.change(MOVE_PATH, TO_LATER);
		files.set(inBacklog('pay-by-card.md'), 'edited');
		expect(() => history.undo()).toThrow('pay-by-card.md changed after the move');
		expect(files.get(inBacklog('pay-by-card.md'))).toBe('edited');
	});

	it('refuses when there is nothing to undo', () => {
		const history = historyOver(fixtureInMemory());
		expect(history.undoLabel()).toBeNull();
		expect(() => history.undo()).toThrow('There is nothing to undo');
	});
});

const PAY_BY_CARD = inBacklog('pay-by-card.md');

function editOf(
	files: Map<string, string>,
	changes: { title?: string; card?: string; properties?: Record<string, string> }
) {
	return {
		card: 'pay-by-card',
		before: files.get(PAY_BY_CARD),
		title: changes.title ?? 'Pay by card',
		properties: changes.properties ?? {},
		sections: [
			{ name: 'Card', text: changes.card ?? 'Pay by card.' },
			{ name: 'Conversation', text: 'Stripe.' },
			{ name: 'Confirmation', text: 'A test card is charged.' }
		]
	};
}

describe('edits', () => {
	it('writes the title and the changed section, and undo puts the card back', () => {
		const files = fixtureInMemory();
		const original = files.get(PAY_BY_CARD);
		const history = historyOver(files);
		history.change(
			EDIT_CARD_PATH,
			editOf(files, { title: 'Pay with a card', card: 'Pay with any card.' })
		);
		expect(files.get(PAY_BY_CARD)).toBe(
			original
				?.replace('title: Pay by card', 'title: Pay with a card')
				.replace('Pay by card.', 'Pay with any card.')
		);
		expect(history.undoLabel()).toBe('Undo edit of Pay with a card');
		expect(history.undo()).toEqual(['pay-by-card.md']);
		expect(files.get(PAY_BY_CARD)).toBe(original);
	});

	it('names the moved card in the Undo label', () => {
		const history = historyOver(fixtureInMemory());
		history.change(MOVE_PATH, TO_LATER);
		expect(history.undoLabel()).toBe('Undo move of Pay by card');
	});

	it('adds nothing to undo when the edit changes nothing', () => {
		const files = fixtureInMemory();
		const history = historyOver(files);
		expect(history.change(EDIT_CARD_PATH, editOf(files, {}))).toEqual([]);
		expect(history.undoLabel()).toBeNull();
	});

	it('refuses with a conflict when the card changed after the page read it', () => {
		const files = fixtureInMemory();
		const edit = editOf(files, { title: 'Pay with a card' });
		files.set(PAY_BY_CARD, `${files.get(PAY_BY_CARD) ?? ''}\nEdited outside.\n`);
		expect(() => historyOver(files).change(EDIT_CARD_PATH, edit)).toThrow(
			expect.objectContaining({ status: CONFLICT })
		);
	});

	it.each([
		['a title that is not plain words', { title: 'Pay: by card' }],
		['an empty Card section', { card: '  ' }],
		['a line that would start a new section', { card: 'Pay by card.\n## Notes' }],
		['a due date that is not a real date', { properties: { due_date: '2027-02-30' } }],
		['a status that is not in the settings', { properties: { status: 'blokced' } }],
		['a property that dragging sets', { properties: { rank: '20' } }]
	])('refuses %s and leaves the file as it is', (_name, changes) => {
		const files = fixtureInMemory();
		const original = files.get(PAY_BY_CARD);
		expect(() => historyOver(files).change(EDIT_CARD_PATH, editOf(files, changes))).toThrow(
			ChangeRefused
		);
		expect(files.get(PAY_BY_CARD)).toBe(original);
	});

	it('writes the changed properties, and undo puts them back', () => {
		const files = fixtureInMemory();
		const original = files.get(PAY_BY_CARD);
		const history = historyOver(files);
		history.change(
			EDIT_CARD_PATH,
			editOf(files, { properties: { status: '', due_date: '2027-01-15' } })
		);
		expect(files.get(PAY_BY_CARD)).toBe(
			original?.replace('status: committed', 'due_date: 2027-01-15')
		);
		history.undo();
		expect(files.get(PAY_BY_CARD)).toBe(original);
	});

	it('fills in a due date that the file has with no value', () => {
		const files = fixtureInMemory();
		const original = files.get(PAY_BY_CARD) ?? '';
		files.set(PAY_BY_CARD, original.replace('status: committed', 'status: committed\ndue_date:'));
		historyOver(files).change(
			EDIT_CARD_PATH,
			editOf(files, { properties: { due_date: '2027-01-15' } })
		);
		expect(files.get(PAY_BY_CARD)).toBe(
			original.replace('status: committed', 'status: committed\ndue_date: 2027-01-15')
		);
	});

	it.each([
		['text', 'An edit must be an object'],
		[null, 'An edit must be an object'],
		[{ card: 'pay' }, 'An edit needs the text before, a title and sections'],
		[{ before: '', title: 'Pay', sections: [] }, 'An edit to a card needs the card'],
		[
			{ card: 'pay', before: '', title: 'Pay', sections: [], properties: { rank: 10 } },
			'Each property in an edit must be text'
		],
		[
			{ card: 'pay', before: '', title: 'Pay', sections: ['Card'] },
			'An edit needs the text before, a title and sections'
		]
	])('refuses the edit %o', (edit, message) => {
		expect(() => historyOver(fixtureInMemory()).change(EDIT_CARD_PATH, edit)).toThrow(message);
	});

	it('refuses to finish a card that has active children', () => {
		const files = fixtureInMemory();
		const edit = {
			card: 'pay',
			before: files.get(inBacklog('pay.md')),
			title: 'Pay',
			properties: { done: '2026-12-23' },
			sections: readCards(BACKLOG_DIR_NAME, memoryFileStore(files)).find(({ path }) =>
				path.endsWith('/pay.md')
			)?.sections
		};
		expect(() => historyOver(files).change(EDIT_CARD_PATH, edit)).toThrow(
			'This card has active children. Finish or move them first: Pay by card'
		);
	});

	it('refuses an edit that adds or renames a section', () => {
		const files = fixtureInMemory();
		const edit = editOf(files, {});
		edit.sections[2] = { name: 'Notes', text: 'A test card is charged.' };
		expect(() => historyOver(files).change(EDIT_CARD_PATH, edit)).toThrow(
			'An edit keeps the sections the file has'
		);
	});

	it('refuses undo when the card changed after the edit', () => {
		const files = fixtureInMemory();
		const history = historyOver(files);
		history.change(EDIT_CARD_PATH, editOf(files, { title: 'Pay with a card' }));
		files.set(PAY_BY_CARD, 'edited');
		expect(() => history.undo()).toThrow('pay-by-card.md changed after the edit');
	});
});

describe('board edits', () => {
	const BOARD = '# Recipe Box\n\n## Vision\n\nCook at home.\n\n## Needs\n';

	function boardEdit(files: Map<string, string>, vision: string) {
		return {
			before: files.get(BOARD_PATH),
			title: 'Recipe Box',
			sections: [
				{ name: 'Vision', text: vision },
				{ name: 'Needs', text: '' }
			]
		};
	}

	function filesWithBoard(): Map<string, string> {
		return new Map([...fixtureInMemory(), [BOARD_PATH, BOARD]]);
	}

	it('writes the changed section, and undo puts the board back', () => {
		const files = filesWithBoard();
		const history = historyOver(files);
		history.change(EDIT_BOARD_PATH, boardEdit(files, 'Cook at home, fast.'));
		expect(files.get(BOARD_PATH)).toBe(BOARD.replace('Cook at home.', 'Cook at home, fast.'));
		expect(history.undoLabel()).toBe('Undo edit of the vision board');
		history.undo();
		expect(files.get(BOARD_PATH)).toBe(BOARD);
	});

	it('creates the board from the template, and undo removes it', () => {
		const files = fixtureInMemory();
		files.delete(BOARD_PATH);
		const history = historyOver(files);
		history.change(CREATE_BOARD_PATH, NO_BODY);
		expect(files.get(BOARD_PATH)).toBe(BOARD_TEMPLATE);
		expect(history.undoLabel()).toBe('Undo creation of the vision board');
		history.undo();
		expect(files.has(BOARD_PATH)).toBe(false);
	});

	it('leaves an existing board alone, with nothing to undo', () => {
		const files = filesWithBoard();
		const history = historyOver(files);
		history.change(CREATE_BOARD_PATH, NO_BODY);
		expect(files.get(BOARD_PATH)).toBe(BOARD);
		expect(history.undoLabel()).toBeNull();
	});

	it('refuses with a conflict when the board changed after the page read it', () => {
		const files = filesWithBoard();
		const edit = boardEdit(files, 'Cook at home, fast.');
		files.set(BOARD_PATH, `${BOARD}\nMore needs.\n`);
		expect(() => historyOver(files).change(EDIT_BOARD_PATH, edit)).toThrow(
			expect.objectContaining({ status: CONFLICT })
		);
	});

	it('refuses a section with a line that would start a new section', () => {
		const files = filesWithBoard();
		expect(() =>
			historyOver(files).change(EDIT_BOARD_PATH, boardEdit(files, 'Cook.\n## Extra'))
		).toThrow('Vision has a line that starts with "## ", which would start a new section.');
		expect(files.get(BOARD_PATH)).toBe(BOARD);
	});

	it('refuses when there is no board', () => {
		const files = fixtureInMemory();
		const edit = { ...boardEdit(files, 'Cook.'), before: '' };
		expect(() => historyOver(files).change(EDIT_BOARD_PATH, edit)).toThrow(
			'There is no vision board'
		);
	});
});
