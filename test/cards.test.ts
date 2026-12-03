import { cpSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readCards, writePlacement } from '../src/backlog/cards.ts';
import { diskFileStore } from '../src/backlog/diskFileStore.ts';
import { copyFixtureBacklog } from './support/backlogCopy.ts';

let backlog: ReturnType<typeof copyFixtureBacklog>;
afterEach(() => backlog?.remove());

describe('readCards', () => {
	it('reads a card with a done date as done', () => {
		backlog = copyFixtureBacklog();
		const cards = readCards(backlog.dir, diskFileStore);
		expect(cards.map((card) => card.isDone)).toEqual([false, false, false, false, true]);
	});

	it('reads cards in subfolders, and a folder name does not make a card done', () => {
		backlog = copyFixtureBacklog();
		mkdirSync(join(backlog.dir, 'payments/done'), { recursive: true });
		renameSync(join(backlog.dir, 'pay-by-card.md'), join(backlog.dir, 'payments/pay-by-card.md'));
		renameSync(
			join(backlog.dir, 'welcome-email.md'),
			join(backlog.dir, 'payments/done/welcome-email.md')
		);
		renameSync(
			join(backlog.dir, 'pay-by-invoice.md'),
			join(backlog.dir, 'payments/done/pay-by-invoice.md')
		);
		const cards = readCards(backlog.dir, diskFileStore);
		const doneByPath = cards.map((card) => [card.path.slice(backlog.dir.length + 1), card.isDone]);
		expect(doneByPath).toEqual([
			['payments/done/pay-by-invoice.md', false],
			['payments/done/welcome-email.md', true],
			['payments/pay-by-card.md', false],
			['sign-up-with-email.md', false],
			['sign-up-with-google.md', false]
		]);
	});

	it('skips hidden folders', () => {
		backlog = copyFixtureBacklog();
		mkdirSync(join(backlog.dir, '.trash'));
		cpSync(join(backlog.dir, 'pay-by-card.md'), join(backlog.dir, '.trash/old-card.md'));
		expect(readCards(backlog.dir, diskFileStore)).toHaveLength(5);
	});
});

describe('writePlacement', () => {
	it('changes only the activity, slice and rank lines, and adds a step line', () => {
		backlog = copyFixtureBacklog();
		const path = join(backlog.dir, 'pay-by-card.md');
		const before = readFileSync(path, 'utf8');
		writePlacement(
			path,
			{ activity: 'Sign up', step: 'Confirm email', slice: 'later', rank: 15 },
			diskFileStore
		);
		const expected = before
			.replace('activity: Pay', 'activity: Sign up\nstep: Confirm email')
			.replace('slice: first', 'slice: later')
			.replace('rank: 10', 'rank: 15');
		expect(readFileSync(path, 'utf8')).toBe(expected);
	});

	it('removes the step line when the card moves to an activity with no steps', () => {
		backlog = copyFixtureBacklog();
		const path = join(backlog.dir, 'sign-up-with-email.md');
		const before = readFileSync(path, 'utf8');
		writePlacement(path, { activity: 'Pay', step: null, slice: 'first', rank: 10 }, diskFileStore);
		const expected = before.replace('activity: Sign up\nstep: Create an account', 'activity: Pay');
		expect(readFileSync(path, 'utf8')).toBe(expected);
	});
});
