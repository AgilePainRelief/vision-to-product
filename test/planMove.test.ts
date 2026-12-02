import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { PlacedCard, Status, StoryMap } from '../src/backlog/cards.ts';
import { MoveRefused, parseMove, planMove } from '../src/map/planMove.ts';

const storyMap: StoryMap = {
	activities: [
		{ name: 'Sign up', steps: ['Create an account', 'Confirm email'] },
		{ name: 'Pay', steps: [] }
	],
	slices: ['first', 'later']
};

function placed(
	file: string,
	activity: string,
	slice: string,
	rank: number,
	step?: string
): PlacedCard {
	const status: Status = 'raw';
	return {
		path: join('backlog', file),
		isDone: false,
		sections: [],
		frontMatter: { title: file, activity, slice, rank, status, ...(step ? { step } : {}) }
	};
}

const cards = [
	placed('one.md', 'Pay', 'first', 10),
	placed('two.md', 'Pay', 'first', 20),
	placed('three.md', 'Pay', 'first', 21),
	placed('four.md', 'Sign up', 'later', 10, 'Confirm email'),
	placed('five.md', 'Sign up', 'first', 10, 'Create an account')
];

const toPay = { slice: 'first', activity: 'Pay', step: null };

describe('planMove', () => {
	it('takes the rank halfway between the neighbours', () => {
		const move = { card: 'four.md', ...toPay, before: 'two.md' };
		expect(planMove(storyMap, cards, move)).toEqual([
			{
				path: join('backlog', 'four.md'),
				placement: { activity: 'Pay', step: null, slice: 'first', rank: 15 }
			}
		]);
	});

	it('puts a card dropped at the end one gap below the last card', () => {
		const move = { card: 'four.md', ...toPay, before: null };
		expect(planMove(storyMap, cards, move)[0]?.placement.rank).toBe(31);
	});

	it('renumbers the cell when no whole number is left between the neighbours', () => {
		const move = { card: 'four.md', ...toPay, before: 'three.md' };
		const ranks = planMove(storyMap, cards, move).map(
			({ path, placement }) => `${path.split('/').pop()}=${placement.rank}`
		);
		expect(ranks).toEqual(['four.md=30', 'three.md=40']);
	});

	it('writes nothing when a card is dropped where it already is', () => {
		const move = { card: 'one.md', ...toPay, before: 'two.md' };
		expect(planMove(storyMap, cards, move)).toEqual([]);
	});

	it('writes the step of the cell the card is dropped in', () => {
		const move = {
			card: 'one.md',
			slice: 'first',
			activity: 'Sign up',
			step: 'Create an account',
			before: null
		};
		expect(planMove(storyMap, cards, move)[0]?.placement).toEqual({
			activity: 'Sign up',
			step: 'Create an account',
			slice: 'first',
			rank: 20
		});
	});

	it('keeps cards in another step of the same activity out of the cell', () => {
		const move = {
			card: 'one.md',
			slice: 'first',
			activity: 'Sign up',
			step: 'Confirm email',
			before: null
		};
		expect(planMove(storyMap, cards, move)[0]?.placement.rank).toBe(10);
	});

	it.each([
		[{ card: 'one.md', ...toPay, slice: 'never', before: null }, /Unknown slice/],
		[{ card: 'one.md', ...toPay, activity: 'Ship', before: null }, /Unknown activity/],
		[{ card: 'one.md', ...toPay, step: 'Card', before: null }, /has no steps/],
		[{ card: 'one.md', ...toPay, activity: 'Sign up', before: null }, /Unknown step/],
		[{ card: 'gone.md', ...toPay, before: null }, /No active card/],
		[{ card: 'one.md', ...toPay, before: 'gone.md' }, /No card "gone.md"/]
	])('refuses %o', (move, message) => {
		expect(() => planMove(storyMap, cards, move)).toThrow(message);
	});
});

describe('parseMove', () => {
	it('refuses a move with a missing field', () => {
		expect(() => parseMove({ card: 'one.md', slice: 'first' })).toThrow(MoveRefused);
	});
});
