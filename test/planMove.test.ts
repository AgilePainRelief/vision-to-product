import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { PlacedCard, Status, StoryMap } from '../src/backlog/cards.ts';
import { MoveRefused, parseMove, planMove } from '../src/map/planMove.ts';

const storyMap: StoryMap = { activities: ['Sign up', 'Pay'], releases: ['first', 'later'] };

function placed(file: string, activity: string, release: string, rank: number): PlacedCard {
	const status: Status = 'raw';
	return {
		path: join('backlog', file),
		isDone: false,
		sections: [],
		frontMatter: { title: file, activity, release, rank, status }
	};
}

const cards = [
	placed('one.md', 'Pay', 'first', 10),
	placed('two.md', 'Pay', 'first', 20),
	placed('three.md', 'Pay', 'first', 21),
	placed('four.md', 'Sign up', 'later', 10)
];

describe('planMove', () => {
	it('takes the rank halfway between the neighbours', () => {
		const move = { card: 'four.md', release: 'first', activity: 'Pay', before: 'two.md' };
		expect(planMove(storyMap, cards, move)).toEqual([
			{
				path: join('backlog', 'four.md'),
				placement: { activity: 'Pay', release: 'first', rank: 15 }
			}
		]);
	});

	it('puts a card dropped at the end one gap below the last card', () => {
		const move = { card: 'four.md', release: 'first', activity: 'Pay', before: null };
		expect(planMove(storyMap, cards, move)[0]?.placement.rank).toBe(31);
	});

	it('renumbers the cell when no whole number is left between the neighbours', () => {
		const move = { card: 'four.md', release: 'first', activity: 'Pay', before: 'three.md' };
		const ranks = planMove(storyMap, cards, move).map(
			({ path, placement }) => `${path.split('/').pop()}=${placement.rank}`
		);
		expect(ranks).toEqual(['four.md=30', 'three.md=40']);
	});

	it('writes nothing when a card is dropped where it already is', () => {
		const move = { card: 'one.md', release: 'first', activity: 'Pay', before: 'two.md' };
		expect(planMove(storyMap, cards, move)).toEqual([]);
	});

	it.each([
		[{ card: 'one.md', release: 'never', activity: 'Pay', before: null }, /Unknown release/],
		[{ card: 'one.md', release: 'first', activity: 'Ship', before: null }, /Unknown activity/],
		[{ card: 'gone.md', release: 'first', activity: 'Pay', before: null }, /No active card/],
		[{ card: 'one.md', release: 'first', activity: 'Pay', before: 'gone.md' }, /No card "gone.md"/]
	])('refuses %o', (move, message) => {
		expect(() => planMove(storyMap, cards, move)).toThrow(message);
	});
});

describe('parseMove', () => {
	it('refuses a move with a missing field', () => {
		expect(() => parseMove({ card: 'one.md', release: 'first' })).toThrow(MoveRefused);
	});
});
