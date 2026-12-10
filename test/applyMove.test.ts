import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readCards } from '../src/backlog/cards.ts';
import { memoryFileStore } from '../src/backlog/fileStore.ts';
import { applyMove } from '../src/map/applyMove.ts';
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

describe('applyMove on files in memory', () => {
	it('reads active and done cards', () => {
		const cards = readCards(BACKLOG_DIR_NAME, memoryFileStore(fixtureInMemory()));
		expect(cards.filter((card) => card.isDone)).toHaveLength(1);
	});

	it('writes the new placement into the moved card', () => {
		const files = fixtureInMemory();
		const moved = applyMove(BACKLOG_DIR_NAME, memoryFileStore(files), {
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
		expect(() => applyMove(BACKLOG_DIR_NAME, memoryFileStore(files), move)).toThrow(MoveRefused);
		expect(files).toEqual(before);
	});

	it('creates the New step file and moves the other stories into it', () => {
		const files = fixtureInMemory();
		const moved = applyMove(BACKLOG_DIR_NAME, memoryFileStore(files), {
			card: 'pay-by-card',
			type: 'step',
			parent: 'pay'
		});
		expect(moved).toEqual(['pay-step.md', 'pay-by-card.md', 'pay-by-invoice.md']);
		expect(files.get(inBacklog('pay-step.md'))).toMatch(/^title: New step$/m);
		expect(files.get(inBacklog('pay-by-invoice.md'))).toMatch(/^parent: "\[\[pay-step\]\]"$/m);
	});
});
