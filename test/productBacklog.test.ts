import { describe, expect, it } from 'vitest';
import { NO_SLICE } from '../src/cards/cardFormat.ts';
import type { ActiveBacklogCard } from '../src/cards/backlogCards.ts';
import { checkBacklog } from '../src/cards/check.ts';
import { diskFileStore } from '../src/files/diskFileStore.ts';
import { type ListMove, parseListMove, changesForListMove } from '../src/list/listMoveChanges.ts';
import { renderListPage } from '../src/list/renderListPage.ts';
import { changeHistory } from '../src/hosts/changeHistory.ts';
import { LIST_MOVE_PATH } from '../src/page/routes.ts';
import { buildStoryMap, readStoryMap } from '../src/map/storyMap.ts';
import { STORY_MAP_SECTION, toSettings } from '../src/settings/settings.ts';
import { copyExampleProduct } from './support/backlogCopy.ts';
import { inBacklog } from './support/paths.ts';
import { ANY_VERSION } from './support/pageValues.ts';

const settings = toSettings({
	statuses: ['blocked'],
	[STORY_MAP_SECTION]: { slices: [{ first: 'Take a payment' }, 'later'] }
});

function activeBacklogCard(
	id: string,
	type: string,
	parent: string | null,
	rank: number,
	overrides: Partial<ActiveBacklogCard> = {}
): ActiveBacklogCard {
	const unset = { slice: null, status: null, dueDate: null };
	return { id, path: inBacklog(`${id}.md`), type, title: id, parent, rank, ...unset, ...overrides };
}

const first = { slice: 'first' };
const activeCards = [
	activeBacklogCard('sign-up', 'activity', null, 10),
	activeBacklogCard('pay', 'activity', null, 20),
	activeBacklogCard('plan', 'activity', null, 30),
	activeBacklogCard('create-an-account', 'step', 'sign-up', 10),
	activeBacklogCard('pay-by-card', 'story', 'pay', 10, {
		...first,
		dueDate: '2020-01-15',
		status: 'blocked'
	}),
	activeBacklogCard('email', 'story', 'create-an-account', 10, first),
	activeBacklogCard('google', 'story', 'create-an-account', 20, first),
	activeBacklogCard('bug', 'defect', 'pay', 30, first),
	activeBacklogCard('invoice', 'story', 'pay', 10, { slice: 'later' }),
	activeBacklogCard('loose', 'story', 'pay', 10)
];

const html = renderListPage(buildStoryMap(settings, activeCards), ANY_VERSION);

function rowsBySlice(page: string): Record<string, string[]> {
	const sections = [...page.matchAll(/<section class="slice-list"[^>]*>(.*?)<\/section>/gs)];
	return Object.fromEntries(
		sections.map(([, section = '']): [string, string[]] => [
			/<h2 class="slice-name">(.*?)</.exec(section)?.[1] ?? '',
			[...section.matchAll(/data-card="([^"]+)"/g)].map(([, id = '']) => id)
		])
	);
}

function rowOf(id: string): string {
	return new RegExp(`<li class="row"[^>]*data-card="${id}".*?</li>`).exec(html)?.[0] ?? '';
}

describe('renderListPage', () => {
	it('lists each story and extra type once: by slice, by rank, then from left to right on the map', () => {
		expect(rowsBySlice(html)).toEqual({
			first: ['email', 'pay-by-card', 'google', 'bug'],
			later: ['invoice'],
			[NO_SLICE]: ['loose']
		});
	});

	it('shows the goal of a slice', () => {
		expect(html).toContain('<span class="goal markdown">Take a payment</span>');
	});

	it('shows the activity and step of a story, linked to its card on the story map', () => {
		expect(rowOf('email')).toMatch(/href="\/#card=email"[^>]*>sign-up › create-an-account</);
		expect(rowOf('invoice')).toMatch(/href="\/#card=invoice"[^>]*>pay</);
	});

	it('shows the due date and the status', () => {
		expect(rowOf('pay-by-card')).toContain('Past due Jan 15, 2020');
		expect(rowOf('pay-by-card')).toContain('>blocked<');
	});

	it('names the type on a defect, and not on a story', () => {
		expect(rowOf('bug')).toContain('<span class="type-name small-label">Defect</span>');
		expect(rowOf('email')).not.toContain('type-name');
	});

	it('says when there is no backlog folder, and when there are no stories', () => {
		expect(renderListPage(null, ANY_VERSION)).toContain('This list is blank');
		const noStories = buildStoryMap(settings, activeCards.slice(0, 1));
		expect(renderListPage(noStories, ANY_VERSION)).toContain('There are no stories yet');
	});
});

function plan(move: Partial<ListMove> & Pick<ListMove, 'card'>, planned = activeCards) {
	return changesForListMove(settings, planned, { slice: 'first', before: null, ...move });
}

function orderAfter(move: Partial<ListMove> & Pick<ListMove, 'card'>, slice = 'first'): string[] {
	const writes = plan(move);
	const moved = activeCards
		.map((before) => ({
			...before,
			...writes.find(({ path }) => path === before.path)?.changes
		}))
		.sort((one, other) => one.rank - other.rank) as ActiveBacklogCard[];
	return rowsBySlice(renderListPage(buildStoryMap(settings, moved), ANY_VERSION))[slice] ?? [];
}

describe('changesForListMove', () => {
	it('takes the rank halfway between the neighbours', () => {
		expect(plan({ card: 'bug', before: 'google' })).toEqual([
			{ path: inBacklog('bug.md'), changes: { rank: 15 } }
		]);
	});

	it('puts a story above one from another column with the same rank', () => {
		expect(orderAfter({ card: 'google', before: 'pay-by-card' })).toEqual([
			'email',
			'google',
			'pay-by-card',
			'bug'
		]);
	});

	it('changes the slice, and never the parent, when a story moves to another slice', () => {
		expect(plan({ card: 'invoice' })).toEqual([
			{ path: inBacklog('invoice.md'), changes: { slice: 'first', rank: 40 } }
		]);
	});

	it('removes the slice of a story dropped in No slice', () => {
		expect(plan({ card: 'invoice', slice: null })).toEqual([
			{ path: inBacklog('invoice.md'), changes: { slice: null, rank: 20 } }
		]);
	});

	it.each([
		{ card: 'pay-by-card', before: 'google' },
		{ card: 'bug', before: null }
	])('writes nothing when $card is dropped where it already is', (move) => {
		expect(plan(move)).toEqual([]);
	});

	it.each([
		[{ card: 'pay' }, /No active story "pay"/],
		[{ card: 'bug', slice: 'never' }, /Unknown slice/],
		[{ card: 'bug', before: 'invoice' }, /No card "invoice"/]
	])('refuses %o', (move, message) => {
		expect(() => plan(move)).toThrow(message);
	});

	it.each(['text', null, 7])('refuses the body %o', (body) => {
		expect(() => parseListMove(body)).toThrow('A move must be an object');
	});

	it('refuses a move with no card', () => {
		expect(() => parseListMove({ slice: 'first' })).toThrow('A move needs a card');
	});
});

describe('a drag in the product backlog', () => {
	it('writes a valid backlog that the map shows in the same order, and can be undone', () => {
		const product = copyExampleProduct();
		try {
			const order = () =>
				readStoryMap(product.folders, diskFileStore)
					.storyMap?.cellCards.filter(({ slice }) => slice === 'first')
					.map(({ id }) => id) ?? [];
			const original = order();
			const history = changeHistory(product.folders, diskFileStore);
			history.change(LIST_MOVE_PATH, {
				card: 'scale-servings',
				slice: 'first',
				before: 'search-by-ingredient'
			});
			expect(order()).toEqual([
				'import-from-a-website',
				'scale-servings',
				'search-by-ingredient',
				'step-by-step-cooking-view',
				'weekly-meal-plan',
				'browse-by-category'
			]);
			expect(checkBacklog(product.folders, diskFileStore).problems).toEqual([]);
			expect(history.undoLabel()).toBe('Undo move of Scale servings');
			history.undo();
			expect(order()).toEqual(original);
		} finally {
			product.remove();
		}
	});
});
