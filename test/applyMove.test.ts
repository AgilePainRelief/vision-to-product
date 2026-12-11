import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readCards } from '../src/backlog/cards.ts';
import { memoryFileStore } from '../src/backlog/fileStore.ts';
import { moveHistory } from '../src/map/moveHistory.ts';
import { MoveRefused } from '../src/map/planMove.ts';
import { BACKLOG_DIR_NAME } from '../src/backlog/folderNames.ts';
import { SETTINGS_FILE } from '../src/settings/settings.ts';
import { inBacklog } from './support/paths.ts';

const FIXTURES = resolve(import.meta.dirname, 'fixtures');
const FIXTURE_BACKLOG = resolve(FIXTURES, BACKLOG_DIR_NAME);

function fixtureInMemory(): Map<string, string> {
	const names = readdirSync(FIXTURE_BACKLOG, { recursive: true, encoding: 'utf8' });
	return new Map([
		[SETTINGS_FILE, readFileSync(resolve(FIXTURES, SETTINGS_FILE), 'utf8')],
		...names
			.filter((name) => name.endsWith('.md'))
			.map((name): [string, string] => [
				inBacklog(name),
				readFileSync(resolve(FIXTURE_BACKLOG, name), 'utf8')
			])
	]);
}

const TO_FIRST_STEP = { card: 'pay-by-card', type: 'step', parent: 'pay' };
const TO_LATER = { card: 'pay-by-card', type: 'story', parent: 'pay', slice: 'later' };

function historyOver(files: Map<string, string>) {
	return moveHistory(BACKLOG_DIR_NAME, memoryFileStore(files));
}

describe('moves on files in memory', () => {
	it('reads active and done cards', () => {
		const cards = readCards(BACKLOG_DIR_NAME, memoryFileStore(fixtureInMemory()));
		expect(cards.filter((card) => card.isDone)).toHaveLength(1);
	});

	it('writes the new placement into the moved card', () => {
		const files = fixtureInMemory();
		const moved = historyOver(files).move({
			card: 'pay-by-card',
			type: 'story',
			parent: 'pay',
			slice: 'later',
			before: null
		});
		expect(moved).toEqual(['pay-by-card.md']);
		expect(files.get(inBacklog('pay-by-card.md'))).toMatch(/^slice: later$/m);
	});

	it('refuses a move to an unknown slice and changes nothing', () => {
		const files = fixtureInMemory();
		const before = new Map(files);
		const move = { card: 'pay-by-card', type: 'story', parent: 'pay', slice: 'never' };
		expect(() => historyOver(files).move(move)).toThrow(MoveRefused);
		expect(files).toEqual(before);
	});

	it('creates the New step file and moves the other stories into it', () => {
		const files = fixtureInMemory();
		const moved = historyOver(files).move(TO_FIRST_STEP);
		expect(moved).toEqual(['pay-step.md', 'pay-by-card.md', 'pay-by-invoice.md']);
		expect(files.get(inBacklog('pay-step.md'))).toMatch(/^title: New step$/m);
		expect(files.get(inBacklog('pay-by-invoice.md'))).toMatch(/^parent: "\[\[pay-step\]\]"$/m);
	});
});

describe('undo', () => {
	it('puts back every file the move changed, and removes the New step it created', () => {
		const files = fixtureInMemory();
		const original = new Map(files);
		const history = historyOver(files);
		history.move(TO_FIRST_STEP);
		expect(history.undo()).toEqual(['pay-step.md', 'pay-by-card.md', 'pay-by-invoice.md']);
		expect(files).toEqual(original);
		expect(history.canUndo()).toBe(false);
	});

	it('undoes the moves in reverse order', () => {
		const files = fixtureInMemory();
		const original = new Map(files);
		const history = historyOver(files);
		history.move(TO_LATER);
		history.move(TO_FIRST_STEP);
		history.undo();
		history.undo();
		expect(files).toEqual(original);
	});

	it('refuses when a file changed after the move, and leaves the file as it is', () => {
		const files = fixtureInMemory();
		const history = historyOver(files);
		history.move(TO_LATER);
		files.set(inBacklog('pay-by-card.md'), 'edited');
		expect(() => history.undo()).toThrow('pay-by-card.md changed after the move');
		expect(files.get(inBacklog('pay-by-card.md'))).toBe('edited');
	});

	it('refuses when there is no move to undo', () => {
		const history = historyOver(fixtureInMemory());
		expect(history.canUndo()).toBe(false);
		expect(() => history.undo()).toThrow('There is no move to undo');
	});
});
