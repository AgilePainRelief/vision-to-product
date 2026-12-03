import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkBacklog } from '../src/backlog/check.ts';
import { copyFixtureBacklog } from './support/backlogCopy.ts';

const EXAMPLE_BACKLOG = resolve(import.meta.dirname, '../examples/backlog');

let backlog: ReturnType<typeof copyFixtureBacklog>;
afterEach(() => backlog?.remove());

function editCard(file: string, from: string, to: string): void {
	const path = join(backlog.dir, file);
	writeFileSync(path, readFileSync(path, 'utf8').replace(from, to));
}

function problemsAfter(file: string, from: string, to: string): string[] {
	backlog = copyFixtureBacklog();
	editCard(file, from, to);
	return checkBacklog(backlog.dir).problems;
}

describe('checkBacklog', () => {
	it('passes the fixture backlog', () => {
		backlog = copyFixtureBacklog();
		expect(checkBacklog(backlog.dir)).toEqual({ cardCount: 5, problems: [] });
	});

	it('passes the example backlog', () => {
		expect(checkBacklog(EXAMPLE_BACKLOG).problems).toEqual([]);
	});

	it.each([
		[
			'an activity not in story-map.yml',
			'pay-by-card.md',
			'activity: Pay',
			'activity: Refund',
			/activity "Refund"/
		],
		['a quoted rank', 'pay-by-card.md', 'rank: 10', 'rank: "10"', /whole number/],
		[
			'an unknown property',
			'pay-by-card.md',
			'status: committed',
			'status: committed\nowner: Sam',
			/"owner" is not allowed/
		],
		[
			'a value in quotes',
			'pay-by-card.md',
			'title: Pay by card',
			'title: "Pay # card"',
			/plain words/
		],
		[
			'a status not in story-map.yml',
			'pay-by-card.md',
			'status: committed',
			'status: blokced',
			/status "blokced" is not in story-map.yml/
		],
		[
			'a step that is not in its activity',
			'sign-up-with-email.md',
			'step: Create an account',
			'step: Pay later',
			/step "Pay later" is not a step of "Sign up"/
		],
		[
			'a missing step when the activity has steps',
			'sign-up-with-email.md',
			'step: Create an account\n',
			'',
			/has steps, so "step" is missing/
		],
		[
			'a step on an activity with no steps',
			'pay-by-card.md',
			'activity: Pay',
			'activity: Pay\nstep: Card',
			/has no steps, so "step" is not allowed/
		],
		[
			'a rank another card in the cell uses',
			'sign-up-with-google.md',
			'rank: 20',
			'rank: 10',
			/also used by/
		]
	])('reports %s', (_name, file, from, to, expected) => {
		expect(problemsAfter(file, from, to)).toEqual([expect.stringMatching(expected)]);
	});

	it('reports two cards with the same filename in different folders', () => {
		backlog = copyFixtureBacklog();
		mkdirSync(join(backlog.dir, 'payments'));
		cpSync(join(backlog.dir, 'welcome-email.md'), join(backlog.dir, 'payments/welcome-email.md'));
		expect(checkBacklog(backlog.dir).problems).toContainEqual(
			expect.stringMatching(/welcome-email\.md: filename is also used by .*welcome-email\.md/)
		);
	});

	it('lets a done card keep its slice and a rank that an active card uses', () => {
		backlog = copyFixtureBacklog();
		editCard('welcome-email.md', 'step: Confirm email', 'step: Create an account');
		editCard('welcome-email.md', 'done: 2026-11-20', 'done: 2026-11-20\nslice: first\nrank: 10');
		expect(checkBacklog(backlog.dir).problems).toEqual([]);
	});

	it.each([
		['a done date that is not a date', 'done: someday', /"done" must be a date/],
		['a done date that does not exist', 'done: 2026-02-30', /"done" must be a date/],
		['a done date with no such month', 'done: 2026-13-45', /"done" must be a date/]
	])('reports %s', (_name, line, expected) => {
		expect(problemsAfter('welcome-email.md', 'done: 2026-11-20', line)).toEqual([
			expect.stringMatching(expected)
		]);
	});

	it.each([
		['an activity with an empty list of steps', '  - Pay\n', '  - Pay: []\n', /non-empty list/],
		['a step listed twice', 'Confirm email', 'Create an account', /lists a value twice/],
		['a status listed twice', '  - waiting\n', '  - committed\n', /lists a value twice/],
		[
			'statuses that are not a list',
			'  - committed\n  - waiting\n',
			' committed\n',
			/must be a list/
		]
	])('reports %s in story-map.yml', (_name, from, to, expected) => {
		expect(problemsAfter('story-map.yml', from, to)).toContainEqual(
			expect.stringMatching(expected)
		);
	});

	it('reports an Obsidian base whose columns differ from story-map.yml', () => {
		backlog = copyFixtureBacklog();
		const base =
			'views:\n  - type: kanban\n    name: First\n    groupOrder:\n      - Pay\n      - Sign up\n';
		writeFileSync(join(backlog.dir, 'backlog.base'), base);
		expect(checkBacklog(backlog.dir).problems).toEqual([expect.stringMatching(/view "First"/)]);
	});
});
