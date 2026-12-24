import { beforeAll, it, vi } from 'vitest';
import { idOf } from '../../src/cards/cards.ts';
import type { FileStore } from '../../src/files/fileStore.ts';
import { memoryFileStore } from '../../src/files/fileStore.ts';
import { VISION_DIR_NAME } from '../../src/files/folderNames.ts';
import { readEveryCard } from '../../src/engineering/engineeringCards.ts';
import {
	EDIT_BOARD_PATH,
	EDIT_CARD_PATH,
	ENGINEERING_MOVE_PATH,
	LIST_MOVE_PATH,
	MOVE_PATH
} from '../../src/page/routes.ts';
import { boardForEditing, readBoard } from '../../src/vision/board.ts';
import { expectApproved } from '../support/approve.ts';
import { TODAY, backlogPage, engineeringPage, storyMapPage, visionPage } from '../support/pages.ts';
import { inBacklog } from '../support/paths.ts';
import { exampleInMemory, fixtureInMemory } from '../support/productInMemory.ts';
import { changedSectionsText } from '../support/pageText.ts';
import { storyboard } from '../support/storyboard.ts';
import { PRODUCT } from '../support/paths.ts';

beforeAll(() => {
	vi.setSystemTime(TODAY);
	return () => vi.useRealTimers();
});

it('moves cards on the story map', async () => {
	const board = storyboard(fixtureInMemory(), storyMapPage);
	const abovePayByCard = { type: 'story', parent: 'pay', slice: 'first', before: 'pay-by-card' };

	board.start();
	board.change('Drag "Pay by invoice" to the first slice, above "Pay by card"', MOVE_PATH, {
		card: 'pay-by-invoice',
		...abovePayByCard
	});
	board.change('Drag "Sign up with Google" to Pay, above "Pay by card"', MOVE_PATH, {
		card: 'sign-up-with-google',
		...abovePayByCard
	});
	board.change('Drag "Pay by card" to the step row, under Pay', MOVE_PATH, {
		card: 'pay-by-card',
		type: 'step',
		parent: 'pay'
	});
	board.undo();
	board.undo();
	board.undo();
	await expectApproved(board.text(), 'storyboard - story map');
});

it('renumbers the cards when no rank is free', async () => {
	const files = fixtureInMemory();
	const google = inBacklog('sign-up-with-google.md');
	files.set(google, (files.get(google) ?? '').replace('rank: 20', 'rank: 11'));
	const board = storyboard(files, storyMapPage);

	board.start();
	board.change('Drag "Pay by card" between two cards with ranks 10 and 11', MOVE_PATH, {
		card: 'pay-by-card',
		type: 'story',
		parent: 'create-an-account',
		slice: 'first',
		before: 'sign-up-with-google'
	});
	board.undo();
	await expectApproved(board.text(), 'storyboard - no rank free');
});

it('moves stories in the product backlog', async () => {
	const board = storyboard(fixtureInMemory(), backlogPage);

	board.start();
	board.change('Drag "Sign up with Google" to the top of the first slice', LIST_MOVE_PATH, {
		card: 'sign-up-with-google',
		slice: 'first',
		before: 'sign-up-with-email'
	});
	board.change('Drag "Pay by card" to the later slice, below "Pay by invoice"', LIST_MOVE_PATH, {
		card: 'pay-by-card',
		slice: 'later'
	});
	board.change('Drag "Pay by invoice" to No slice', LIST_MOVE_PATH, { card: 'pay-by-invoice' });
	board.undo();
	await expectApproved(board.text(), 'storyboard - product backlog');
});

it('moves improvements and components on the engineering map', async () => {
	const board = storyboard(exampleInMemory(), engineeringPage);

	board.start();
	board.change(
		'Drag "Test ingredient parsing" to now, above "Read recipe data"',
		ENGINEERING_MOVE_PATH,
		{
			card: 'test-ingredient-parsing',
			parent: 'recipe-import',
			horizon: 'now',
			before: 'read-recipe-data'
		}
	);
	board.change('Drag "Index ingredients" to No horizon, under Mobile app', ENGINEERING_MOVE_PATH, {
		card: 'index-ingredients',
		parent: 'mobile-app'
	});
	board.change('Drag "Mobile app" to the left of "Recipe import"', ENGINEERING_MOVE_PATH, {
		card: 'mobile-app',
		before: 'recipe-import'
	});
	board.undo();
	await expectApproved(board.text(), 'storyboard - engineering map');
});

interface CardChanges {
	title?: string;
	conversation?: string;
	properties?: Record<string, string>;
}

function cardEdit(files: FileStore, id: string, { title, conversation, properties }: CardChanges) {
	const card = readEveryCard(PRODUCT, files).find(({ path }) => idOf(path) === id);
	if (!card) throw new Error(`No card "${id}"`);
	const { title: titleNow } = card.frontMatter as { title: string };
	const sections = card.sections.map(({ name, text }) => ({
		name,
		text: name === 'Conversation' ? (conversation ?? text) : text
	}));
	return {
		card: id,
		before: files.read(card.path),
		title: title ?? titleNow,
		sections,
		properties
	};
}

it('edits and finishes a card', async () => {
	const product = fixtureInMemory();
	const files = memoryFileStore(product);
	const board = storyboard(product, storyMapPage);

	board.start();
	board.change(
		'Edit "Pay by invoice": a new title, a decision, a status and a due date',
		EDIT_CARD_PATH,
		cardEdit(files, 'pay-by-invoice', {
			title: 'Pay by monthly invoice',
			conversation: '### 2027-10-05\n\nCompanies only.',
			properties: { status: 'waiting', due_date: '2027-10-01' }
		})
	);
	board.change(
		'Edit "Pay by card": no status, and done',
		EDIT_CARD_PATH,
		cardEdit(files, 'pay-by-card', { properties: { status: '', done: '2027-10-05' } })
	);
	board.undo();
	board.undo();
	await expectApproved(board.text(), 'storyboard - edit a card');
});

it('edits the vision board', async () => {
	const product = exampleInMemory();
	const files = memoryFileStore(product);
	const storyboardOfBoard = storyboard(product, visionPage, changedSectionsText);
	const boardNow = readBoard(VISION_DIR_NAME, files);
	if (!boardNow) throw new Error('The example has no vision board');
	const { title, sections, fileText } = boardForEditing(boardNow, files.read(boardNow.path));

	storyboardOfBoard.change('Edit the title and Needs, and empty Business Goals', EDIT_BOARD_PATH, {
		before: fileText,
		title: `${title} for families`,
		sections: sections.map(({ name, text }) => {
			if (name === 'Needs') return { name, text: `${text}\n- Waste **less** food.` };
			return { name, text: name === 'Business Goals' ? '' : text };
		})
	});
	storyboardOfBoard.undo();
	await expectApproved(storyboardOfBoard.text(), 'storyboard - edit the vision board');
});
