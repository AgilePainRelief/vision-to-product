import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readCards, statusFromBody, writePlacement } from '../src/backlog/cards.ts';
import { copyFixtureBacklog } from './support/backlogCopy.ts';

let backlog: ReturnType<typeof copyFixtureBacklog>;
afterEach(() => backlog?.remove());

describe('readCards', () => {
	it('reads active cards first, then done cards', () => {
		backlog = copyFixtureBacklog();
		const cards = readCards(backlog.dir);
		expect(cards.map((card) => card.isDone)).toEqual([false, false, false, false, true]);
	});

	it('derives the status from which sections have text', () => {
		backlog = copyFixtureBacklog();
		const statuses = Object.fromEntries(
			readCards(backlog.dir).map((card) => [card.path.split('/').pop(), statusFromBody(card)])
		);
		expect(statuses['sign-up-with-email.md']).toBe('raw');
		expect(statuses['sign-up-with-google.md']).toBe('refined');
		expect(statuses['pay-by-card.md']).toBe('ready');
	});
});

describe('writePlacement', () => {
	it('changes only the activity, release and rank lines', () => {
		backlog = copyFixtureBacklog();
		const path = join(backlog.dir, 'pay-by-card.md');
		const before = readFileSync(path, 'utf8');
		writePlacement(path, { activity: 'Sign up', release: 'later', rank: 15 });
		const expected = before
			.replace('activity: Pay', 'activity: Sign up')
			.replace('release: first', 'release: later')
			.replace('rank: 10', 'rank: 15');
		expect(readFileSync(path, 'utf8')).toBe(expected);
	});
});
