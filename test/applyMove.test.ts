import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readCards } from '../src/backlog/cards.ts';
import { memoryFileStore } from '../src/backlog/fileStore.ts';
import { applyMove } from '../src/map/applyMove.ts';
import { MoveRefused } from '../src/map/planMove.ts';

const FIXTURE = resolve(import.meta.dirname, 'fixtures/backlog');

function fixtureInMemory(): Map<string, string> {
	const names = readdirSync(FIXTURE, { recursive: true, encoding: 'utf8' });
	return new Map(
		names
			.filter((name) => /\.(md|yml)$/.test(name))
			.map((name) => [`backlog/${name}`, readFileSync(resolve(FIXTURE, name), 'utf8')])
	);
}

describe('applyMove on files in memory', () => {
	it('reads active and done cards', () => {
		const cards = readCards('backlog', memoryFileStore(fixtureInMemory()));
		expect(cards.filter((card) => card.isDone)).toHaveLength(1);
	});

	it('writes the new placement into the moved card', () => {
		const files = fixtureInMemory();
		const moved = applyMove('backlog', memoryFileStore(files), {
			card: 'pay-by-card',
			type: 'story',
			parent: 'pay',
			slice: 'later',
			before: null
		});
		expect(moved).toEqual(['pay-by-card.md']);
		expect(files.get('backlog/pay-by-card.md')).toMatch(/^slice: later$/m);
	});

	it('refuses a move to an unknown slice and changes nothing', () => {
		const files = fixtureInMemory();
		const before = new Map(files);
		const move = { card: 'pay-by-card', type: 'story', parent: 'pay', slice: 'never' };
		expect(() => applyMove('backlog', memoryFileStore(files), move)).toThrow(MoveRefused);
		expect(files).toEqual(before);
	});

	it('creates the New step file and moves the other stories into it', () => {
		const files = fixtureInMemory();
		const moved = applyMove('backlog', memoryFileStore(files), {
			card: 'pay-by-card',
			type: 'step',
			parent: 'pay'
		});
		expect(moved).toEqual(['pay-step.md', 'pay-by-card.md', 'pay-by-invoice.md']);
		expect(files.get('backlog/pay-step.md')).toMatch(/^title: New step$/m);
		expect(files.get('backlog/pay-by-invoice.md')).toMatch(/^parent: "\[\[pay-step\]\]"$/m);
	});
});
