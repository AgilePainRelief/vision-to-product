import { describe, expect, it } from 'vitest';
import type { ActiveBacklogCard } from '../src/cards/backlogCards.ts';
import { MoveRefused } from '../src/cardPages/applyMove.ts';
import {
	type Move,
	parentWhenDroppedInOwnColumn,
	parseMove,
	changesForMove
} from '../src/map/moveChanges.ts';
import { toSettings, STORY_MAP_SECTION } from '../src/settings/settings.ts';
import { activeBacklogCard as builtCard } from './support/activeCards.ts';
import { inBacklog } from './support/paths.ts';

const STORY_MAP = { [STORY_MAP_SECTION]: { slices: ['first', 'later'] } };
const settings = toSettings(STORY_MAP);

function activeBacklogCard(
	id: string,
	type: string,
	parent: string | null,
	rank: number,
	slice: string | null = null
): ActiveBacklogCard {
	return builtCard(id, { type, parent, rank, slice });
}

const activeCards = [
	activeBacklogCard('sign-up', 'activity', null, 10),
	activeBacklogCard('pay', 'activity', null, 20),
	activeBacklogCard('plan', 'activity', null, 30),
	activeBacklogCard('create-an-account', 'step', 'sign-up', 10),
	activeBacklogCard('confirm-email', 'step', 'sign-up', 20),
	activeBacklogCard('one', 'story', 'pay', 10, 'first'),
	activeBacklogCard('two', 'story', 'pay', 20, 'first'),
	activeBacklogCard('three', 'story', 'pay', 21, 'first'),
	activeBacklogCard('four', 'story', 'confirm-email', 10, 'later'),
	activeBacklogCard('five', 'story', 'create-an-account', 10, 'first')
];

const takenIds = new Set(activeCards.map(({ id }) => id));

function plan(move: Partial<Move> & Pick<Move, 'card' | 'type'>, taken = takenIds) {
	return changesForMove(
		settings,
		activeCards,
		{ parent: null, slice: null, before: null, ...move },
		taken
	);
}

const toPay = { type: 'story', parent: 'pay', slice: 'first' } as const;

describe('changesForMove inside one layer', () => {
	it('takes the rank halfway between the neighbours', () => {
		expect(plan({ card: 'four', ...toPay, before: 'two' })).toEqual({
			writes: [
				{ path: inBacklog('four.md'), changes: { parent: 'pay', slice: 'first', rank: 15 } }
			],
			newFiles: []
		});
	});

	it('puts a card dropped at the end one gap after the last one', () => {
		expect(plan({ card: 'four', ...toPay }).writes[0]?.changes.rank).toBe(31);
	});

	it('renumbers the whole slice when no whole number is left between the neighbours', () => {
		const ranks = plan({ card: 'four', ...toPay, before: 'three' }).writes.map(
			({ path, changes }) => `${path}=${String(changes.rank)}`
		);
		expect(ranks).toEqual([
			`${inBacklog('one.md')}=20`,
			`${inBacklog('two.md')}=30`,
			`${inBacklog('four.md')}=40`,
			`${inBacklog('three.md')}=50`
		]);
	});

	it('writes nothing when a card is dropped where it already is', () => {
		expect(plan({ card: 'one', ...toPay, before: 'two' }).writes).toEqual([]);
	});

	it('removes the slice of a story dropped in the No slice row', () => {
		expect(plan({ card: 'one', ...toPay, slice: null }).writes[0]?.changes).toEqual({
			slice: null
		});
	});

	it('writes a slice for a story dragged out of the No slice row', () => {
		const loose = activeBacklogCard('loose', 'story', 'pay', 40);
		const move: Move = {
			card: 'loose',
			type: 'story',
			parent: 'pay',
			slice: 'later',
			before: null
		};
		expect(
			changesForMove(settings, [...activeCards, loose], move, takenIds).writes[0]?.changes
		).toEqual({
			slice: 'later',
			rank: 20
		});
	});

	it('keeps the rank of a card dropped in an empty cell of its slice', () => {
		const move = { card: 'three', type: 'story', parent: 'plan', slice: 'first' } as const;
		expect(plan(move).writes).toEqual([
			{ path: inBacklog('three.md'), changes: { parent: 'plan' } }
		]);
	});

	it('puts a card dropped in an empty cell of another slice at the bottom of that slice', () => {
		const move = { card: 'four', type: 'story', parent: 'plan', slice: 'first' } as const;
		expect(plan(move).writes[0]?.changes).toEqual({ parent: 'plan', slice: 'first', rank: 31 });
	});

	it('puts a card just above the one it is dropped on, not above the rest of the slice', () => {
		const late = activeBacklogCard('late', 'story', 'plan', 100, 'first');
		const move: Move = {
			card: 'four',
			type: 'story',
			parent: 'plan',
			slice: 'first',
			before: 'late'
		};
		expect(
			changesForMove(settings, [...activeCards, late], move, takenIds).writes[0]?.changes.rank
		).toBe(60);
	});

	it('puts a card dropped below another just after it in the slice', () => {
		expect(plan({ card: 'one', ...toPay }).writes).toEqual([
			{ path: inBacklog('one.md'), changes: { rank: 31 } }
		]);
	});

	it('reorders activities', () => {
		expect(plan({ card: 'plan', type: 'activity', before: 'sign-up' }).writes).toEqual([
			{ path: inBacklog('plan.md'), changes: { rank: 5 } }
		]);
	});
});

describe('changesForMove to another layer', () => {
	it('makes a story a step', () => {
		const move = {
			card: 'four',
			type: 'step',
			parent: 'sign-up',
			before: 'confirm-email'
		} as const;
		expect(plan(move).writes[0]?.changes).toEqual({
			type: 'step',
			parent: 'sign-up',
			slice: null,
			rank: 15
		});
	});

	it('makes a story an activity', () => {
		expect(plan({ card: 'four', type: 'activity' }).writes[0]?.changes).toEqual({
			type: 'activity',
			parent: null,
			slice: null,
			rank: 40
		});
	});

	it('makes a step with stories an activity, and its stories keep their parent', () => {
		const { writes } = plan({ card: 'confirm-email', type: 'activity', before: 'pay' });
		expect(writes).toEqual([
			{
				path: inBacklog('confirm-email.md'),
				changes: { type: 'activity', parent: null, rank: 15 }
			}
		]);
	});

	it('makes an activity with no steps a step of another activity', () => {
		const move = {
			card: 'plan',
			type: 'step',
			parent: 'sign-up',
			before: 'confirm-email'
		} as const;
		expect(plan(move).writes[0]?.changes).toEqual({ type: 'step', parent: 'sign-up', rank: 15 });
	});

	it('makes a step with no stories a story', () => {
		const stepless = activeCards.filter(({ id }) => id !== 'four');
		const move = { card: 'confirm-email', ...toPay, before: null };
		expect(changesForMove(settings, stepless, move, takenIds).writes[0]?.changes).toEqual({
			type: 'story',
			parent: 'pay',
			slice: 'first',
			rank: 31
		});
	});

	it('creates a New step for the other stories when a card becomes the first step of a story-only activity', () => {
		expect(plan({ card: 'five', type: 'step', parent: 'pay' })).toEqual({
			writes: [
				{ path: inBacklog('five.md'), changes: { type: 'step', parent: 'pay', slice: null } },
				{ path: inBacklog('one.md'), changes: { parent: 'pay-step' } },
				{ path: inBacklog('two.md'), changes: { parent: 'pay-step' } },
				{ path: inBacklog('three.md'), changes: { parent: 'pay-step' } }
			],
			newFiles: [
				{
					path: inBacklog('pay-step.md'),
					text: expect.stringMatching(
						/^---\ntitle: New step\ntype: step\nparent: "\[\[pay\]\]"\nrank: 20\n---\n/
					) as string
				}
			]
		});
	});

	it('gives the New step a filename no other card uses', () => {
		const taken = new Set([...takenIds, 'pay-step']);
		const { newFiles } = plan({ card: 'five', type: 'step', parent: 'pay' }, taken);
		expect(newFiles[0]?.path).toBe(inBacklog('pay-step-2.md'));
	});
});

describe('changesForMove with a defect', () => {
	const bug = activeBacklogCard('bug', 'defect', 'pay', 40, 'first');
	const withBug = [...activeCards, bug];

	function planWithBug(move: Partial<Move> & Pick<Move, 'card' | 'type'>) {
		const fullMove = { parent: null, slice: null, before: null, ...move };
		return changesForMove(settings, withBug, fullMove, new Set([...takenIds, 'bug']));
	}

	it('lets a defect move to another cell', () => {
		const move = { card: 'bug', type: 'defect', parent: 'confirm-email', slice: 'later' } as const;
		expect(planWithBug(move).writes).toEqual([
			{
				path: inBacklog('bug.md'),
				changes: { parent: 'confirm-email', slice: 'later', rank: 20 }
			}
		]);
	});

	it('ranks a story among the defects in its cell', () => {
		expect(planWithBug({ card: 'four', ...toPay }).writes[0]?.changes.rank).toBe(50);
	});

	it('moves the defects of an activity into its New step', () => {
		const { writes } = planWithBug({ card: 'five', type: 'step', parent: 'pay' });
		expect(writes).toContainEqual({ path: inBacklog('bug.md'), changes: { parent: 'pay-step' } });
	});

	it('lets a defect become a step', () => {
		expect(planWithBug({ card: 'bug', type: 'step', parent: 'sign-up' }).writes).toEqual([
			{
				path: inBacklog('bug.md'),
				changes: { type: 'step', parent: 'sign-up', slice: null, rank: 30 }
			}
		]);
	});

	it('lets a defect become an activity', () => {
		expect(planWithBug({ card: 'bug', type: 'activity' }).writes).toEqual([
			{
				path: inBacklog('bug.md'),
				changes: { type: 'activity', parent: null, slice: null }
			}
		]);
	});

	it('refuses to make a defect another extra type', () => {
		const withSpikes = toSettings({
			types: [{ spike: 'yellow' }, { defect: 'red' }],
			...STORY_MAP
		});
		const move = { card: 'bug', type: 'spike', parent: 'pay', slice: 'first', before: null };
		expect(() => changesForMove(withSpikes, withBug, move, takenIds)).toThrow(
			'A drag cannot make a card a spike'
		);
	});

	it.each([
		[
			{ card: 'one', type: 'defect', parent: 'pay', slice: 'first' },
			'A drag cannot make a card a defect'
		],
		[
			{ card: 'pay', type: 'story', parent: 'create-an-account', slice: 'first' },
			"Move this activity's 3 stories and 1 defect first"
		]
	] as const)('refuses %o', (move, message) => {
		expect(() => planWithBug(move)).toThrow(message);
	});

	it('refuses a defect when the settings list other extra types', () => {
		const spikesOnly = toSettings({ types: [{ spike: 'yellow' }], ...STORY_MAP });
		const move = { card: 'bug', type: 'defect', parent: 'pay', slice: 'later', before: null };
		expect(() => changesForMove(spikesOnly, withBug, move, takenIds)).toThrow(
			'A move needs a type: activity, step, story, spike'
		);
	});
});

describe('parentWhenDroppedInOwnColumn', () => {
	const byId = (id: string) =>
		activeCards.find((candidate) => candidate.id === id) as ActiveBacklogCard;

	it('gives the step before it', () => {
		expect(parentWhenDroppedInOwnColumn(activeCards, byId('confirm-email'))?.id).toBe(
			'create-an-account'
		);
	});

	it('gives the step after it when it is the first step', () => {
		expect(parentWhenDroppedInOwnColumn(activeCards, byId('create-an-account'))?.id).toBe(
			'confirm-email'
		);
	});

	it('gives the activity when it is the only step', () => {
		const only = activeBacklogCard('choose', 'step', 'plan', 10);
		expect(parentWhenDroppedInOwnColumn([...activeCards, only], only)?.id).toBe('plan');
	});
});

describe('changesForMove refuses', () => {
	it.each([
		[{ card: 'sign-up', type: 'step', parent: 'pay' }, "Move this activity's 2 steps first"],
		[{ card: 'confirm-email', ...toPay }, "Move this step's 1 story first"],
		[
			{ card: 'pay', type: 'story', parent: 'create-an-account', slice: 'first' },
			"Move this activity's 3 stories first"
		],
		[{ card: 'plan', type: 'step', parent: 'plan' }, /its own parent/],
		[{ card: 'plan', type: 'activity', parent: 'pay' }, /An activity has no parent and no slice/],
		[{ card: 'plan', type: 'activity', slice: 'first' }, /An activity has no parent and no slice/],
		[{ card: 'one', type: 'step', parent: 'sign-up', slice: 'first' }, /A step has no slice/],
		[
			{ card: 'one', type: 'story', parent: 'sign-up', slice: 'first' },
			/a step, or an activity with no steps/
		],
		[{ card: 'one', ...toPay, slice: 'never' }, /Unknown slice/],
		[{ card: 'one', type: 'step', parent: 'ship' }, /No activity "ship"/],
		[{ card: 'gone', ...toPay }, /No active card/],
		[{ card: 'one', ...toPay, before: 'gone' }, /No card "gone"/]
	] as const)('%o', (move, message) => {
		expect(() => plan(move)).toThrow(message);
	});
});

describe('parseMove', () => {
	it.each(['text', null, 7])('refuses the body %o', (body) => {
		expect(() => parseMove(body)).toThrow('A move must be an object');
	});

	it('refuses a move with no type', () => {
		expect(() => parseMove({ card: 'one', parent: 'pay' })).toThrow(MoveRefused);
	});
});
