import { cpSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readCards, writeProperties } from '../src/backlog/cards.ts';
import { diskFileStore } from '../src/backlog/diskFileStore.ts';
import { copyFixtureBacklog } from './support/backlogCopy.ts';

let backlog: ReturnType<typeof copyFixtureBacklog>;
afterEach(() => backlog?.remove());

describe('readCards', () => {
	it('reads a card with a done date as done', () => {
		backlog = copyFixtureBacklog();
		const cards = readCards(backlog.dir, diskFileStore);
		expect(cards.filter((card) => card.isDone).map((card) => card.path.split('/').pop())).toEqual([
			'welcome-email.md'
		]);
	});

	it('reads cards in subfolders, and a folder name does not make a card done', () => {
		backlog = copyFixtureBacklog();
		mkdirSync(join(backlog.dir, 'payments/done'), { recursive: true });
		renameSync(join(backlog.dir, 'pay-by-card.md'), join(backlog.dir, 'payments/pay-by-card.md'));
		renameSync(
			join(backlog.dir, 'done/welcome-email.md'),
			join(backlog.dir, 'payments/done/welcome-email.md')
		);
		renameSync(
			join(backlog.dir, 'pay-by-invoice.md'),
			join(backlog.dir, 'payments/done/pay-by-invoice.md')
		);
		const cards = readCards(backlog.dir, diskFileStore);
		const doneByPath = cards
			.map((card) => [card.path.slice(backlog.dir.length + 1), card.isDone])
			.filter(([path]) => String(path).startsWith('payments/'));
		expect(doneByPath).toEqual([
			['payments/done/pay-by-invoice.md', false],
			['payments/done/welcome-email.md', true],
			['payments/pay-by-card.md', false]
		]);
	});

	it('skips hidden folders', () => {
		backlog = copyFixtureBacklog();
		mkdirSync(join(backlog.dir, '.trash'));
		cpSync(join(backlog.dir, 'pay-by-card.md'), join(backlog.dir, '.trash/old-card.md'));
		expect(readCards(backlog.dir, diskFileStore)).toHaveLength(9);
	});
});

describe('writeProperties', () => {
	it('changes only the named lines, and adds a missing line in property order', () => {
		backlog = copyFixtureBacklog();
		const path = join(backlog.dir, 'pay-by-card.md');
		const before = readFileSync(path, 'utf8');
		writeProperties(path, { type: 'step', parent: 'sign-up', rank: 15 }, diskFileStore);
		const expected = before
			.replace('parent: "[[pay]]"', 'type: step\nparent: "[[sign-up]]"')
			.replace('rank: 10', 'rank: 15');
		expect(readFileSync(path, 'utf8')).toBe(expected);
	});

	it('removes a line whose new value is null', () => {
		backlog = copyFixtureBacklog();
		const path = join(backlog.dir, 'pay-by-card.md');
		const before = readFileSync(path, 'utf8');
		writeProperties(path, { slice: null }, diskFileStore);
		expect(readFileSync(path, 'utf8')).toBe(before.replace('slice: first\n', ''));
	});
});
