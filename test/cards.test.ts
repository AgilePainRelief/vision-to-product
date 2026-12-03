import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readCards, statusFromBody, writePlacement } from '../src/backlog/cards.ts';
import { diskFileStore } from '../src/backlog/diskFileStore.ts';
import { copyFixtureBacklog } from './support/backlogCopy.ts';

let backlog: ReturnType<typeof copyFixtureBacklog>;
afterEach(() => backlog?.remove());

describe('readCards', () => {
	it('reads active cards first, then done cards', () => {
		backlog = copyFixtureBacklog();
		const cards = readCards(backlog.dir, diskFileStore);
		expect(cards.map((card) => card.isDone)).toEqual([false, false, false, false, true]);
	});

	it('derives the status from which sections have text', () => {
		backlog = copyFixtureBacklog();
		const statuses = Object.fromEntries(
			readCards(backlog.dir, diskFileStore).map((card) => [
				card.path.split('/').pop(),
				statusFromBody(card)
			])
		);
		expect(statuses['sign-up-with-email.md']).toBe('raw');
		expect(statuses['sign-up-with-google.md']).toBe('refined');
		expect(statuses['pay-by-card.md']).toBe('ready');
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
