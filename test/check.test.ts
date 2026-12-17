import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkBacklog } from '../src/backlog/check.ts';
import { diskFileStore } from '../src/backlog/diskFileStore.ts';
import { SETTINGS_FILE } from '../src/settings/settings.ts';
import { copyFixtureBacklog } from './support/backlogCopy.ts';

const EXAMPLE_BACKLOG = resolve(import.meta.dirname, '../examples/backlog');
const SETTINGS = join('..', SETTINGS_FILE);

let backlog: ReturnType<typeof copyFixtureBacklog>;
afterEach(() => backlog?.remove());

function editCard(file: string, from: string, to: string): void {
	const path = join(backlog.dir, file);
	writeFileSync(path, readFileSync(path, 'utf8').replace(from, to));
}

function problemsAfter(file: string, from: string, to: string): string[] {
	backlog = copyFixtureBacklog();
	editCard(file, from, to);
	return checkBacklog(backlog.dir, diskFileStore).problems;
}

describe('checkBacklog', () => {
	it('passes the fixture backlog', () => {
		backlog = copyFixtureBacklog();
		expect(checkBacklog(backlog.dir, diskFileStore)).toEqual({ cardCount: 9, problems: [] });
	});

	it('passes the example backlog', () => {
		expect(checkBacklog(EXAMPLE_BACKLOG, diskFileStore).problems).toEqual([]);
	});

	it('finds no problems when there is no backlog folder yet', () => {
		const noBacklog = resolve(import.meta.dirname, 'no-backlog-here');
		expect(checkBacklog(noBacklog, diskFileStore)).toEqual({ cardCount: 0, problems: [] });
	});

	it(`gives the full path where it looked for a missing ${SETTINGS_FILE}`, () => {
		backlog = copyFixtureBacklog();
		rmSync(join(backlog.dir, SETTINGS));
		const relativeDir = relative(process.cwd(), backlog.dir);
		expect(checkBacklog(relativeDir, diskFileStore).problems).toEqual([
			`${SETTINGS_FILE} is missing. Looked for it at ${resolve(backlog.dir, SETTINGS)}`
		]);
	});

	it('tells a backlog with the old story-map.yml where its contents go', () => {
		backlog = copyFixtureBacklog();
		writeFileSync(join(backlog.dir, 'story-map.yml'), 'slices:\n  - first\n');
		expect(checkBacklog(backlog.dir, diskFileStore).problems).toEqual([
			`story-map.yml is no longer read. Move its statuses, and its slices under "story map", to ${SETTINGS_FILE}`
		]);
	});

	it.each([
		[
			'a parent that names no card',
			'pay-by-card.md',
			'parent: "[[pay]]"',
			'parent: "[[refund]]"',
			/parent "refund" names no card/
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
			`a status not in ${SETTINGS_FILE}`,
			'pay-by-card.md',
			'status: committed',
			'status: blokced',
			`status "blokced" is not in ${SETTINGS_FILE}`
		],
		['an unknown type', 'pay.md', 'type: activity', 'type: epic', /type "epic" must be one of/],
		[
			'a parent on an activity',
			'pay.md',
			'type: activity',
			'type: activity\nparent: "[[sign-up]]"',
			/"parent" is not allowed when the type is activity/
		],
		[
			'a slice on a step',
			'confirm-email.md',
			'parent: "[[sign-up]]"',
			'parent: "[[sign-up]]"\nslice: first',
			/"slice" is not allowed when the type is step/
		],
		[
			'a step whose parent is a step',
			'confirm-email.md',
			'parent: "[[sign-up]]"',
			'parent: "[[create-an-account]]"',
			/a step's parent must be an activity/
		],
		[
			'a story whose parent is a story',
			'pay-by-card.md',
			'parent: "[[pay]]"',
			'parent: "[[pay-by-invoice]]"',
			/parent must be a step or an activity/
		],
		[
			'a story under an activity that has steps',
			'pay-by-card.md',
			'parent: "[[pay]]"',
			'parent: "[[sign-up]]"',
			/has steps, so this story's parent must be one of them/
		],
		['a story with no parent', 'pay-by-card.md', 'parent: "[[pay]]"\n', '', /"parent" is missing/],
		[
			'a parent that is not a link',
			'pay-by-card.md',
			'parent: "[[pay]]"',
			'parent: pay',
			/must be a link/
		],
		[
			'a parent link with .md',
			'pay-by-card.md',
			'parent: "[[pay]]"',
			'parent: "[[pay.md]]"',
			/must be a link/
		],
		[
			'a rank another story in the cell uses',
			'sign-up-with-google.md',
			'rank: 20',
			'rank: 10',
			/also used by/
		],
		[
			'a rank another activity uses',
			'pay.md',
			'rank: 20',
			'rank: 10',
			/also used by .*\(activities \/ 10\)/
		]
	])('reports %s', (_name, file, from, to, expected) => {
		expect(problemsAfter(file, from, to)).toEqual([expect.stringMatching(expected)]);
	});

	it('accepts a story with no slice', () => {
		expect(problemsAfter('pay-by-card.md', 'slice: first\n', '')).toEqual([]);
	});

	it('reports a card with no type', () => {
		expect(problemsAfter('pay-by-card.md', 'type: story\n', '')).toEqual([
			expect.stringMatching(/pay-by-card\.md: property "type" is missing/)
		]);
	});

	it('reports a done card with no type', () => {
		expect(problemsAfter('done/welcome-email.md', 'type: story\n', '')).toEqual([
			expect.stringMatching(/welcome-email\.md: property "type" is missing/)
		]);
	});

	it('accepts a defect where a story can be, from the stock types', () => {
		expect(problemsAfter('pay-by-card.md', 'type: story', 'type: defect')).toEqual([]);
	});

	it(`accepts a type that ${SETTINGS_FILE} adds`, () => {
		backlog = copyFixtureBacklog();
		editCard(SETTINGS, 'statuses:', 'types:\n  - spike: yellow\nstatuses:');
		editCard('pay-by-card.md', 'type: story', 'type: spike');
		expect(checkBacklog(backlog.dir, diskFileStore).problems).toEqual([]);
	});

	it(`reports a stock type that the types in ${SETTINGS_FILE} leave out`, () => {
		backlog = copyFixtureBacklog();
		editCard(SETTINGS, 'statuses:', 'types:\n  - spike: yellow\nstatuses:');
		editCard('pay-by-card.md', 'type: story', 'type: defect');
		expect(checkBacklog(backlog.dir, diskFileStore).problems).toEqual([
			expect.stringMatching(/type "defect" must be one of activity, step, story, spike$/)
		]);
	});

	it('reports a story whose parent is a defect', () => {
		backlog = copyFixtureBacklog();
		editCard('pay-by-card.md', 'type: story', 'type: defect');
		editCard('pay-by-invoice.md', 'parent: "[[pay]]"', 'parent: "[[pay-by-card]]"');
		expect(checkBacklog(backlog.dir, diskFileStore).problems).toEqual([
			expect.stringMatching(/a story's parent must be a step or an activity, .* is a defect/)
		]);
	});

	it('accepts a colour for a listed status', () => {
		expect(problemsAfter(SETTINGS, '  - committed\n', '  - committed: dark blue\n')).toEqual([]);
	});

	it('accepts a colour of your own for a status', () => {
		const ownColour = 'colours:\n  - pink: "#f9c6d3"\nstatuses:\n  - committed: pink\n';
		expect(problemsAfter(SETTINGS, 'statuses:\n  - committed\n', ownColour)).toEqual([]);
	});

	it('reports a done item that still has active children', () => {
		expect(problemsAfter('pay.md', 'rank: 20', 'rank: 20\ndone: 2026-12-01')).toContainEqual(
			expect.stringMatching(/pay\.md: is done but has active children: pay-by-card, pay-by-invoice/)
		);
	});

	it('passes a done card outside a done folder', () => {
		expect(problemsAfter('pay-by-card.md', 'rank: 10', 'rank: 10\ndone: 2026-12-01')).toEqual([]);
	});

	it('does not report an active card in a done folder for its folder', () => {
		expect(problemsAfter('done/welcome-email.md', 'done: 2026-11-20\n', '')).not.toContainEqual(
			expect.stringMatching(/"done" folder/)
		);
	});

	it('reports two cards with the same filename in different folders', () => {
		backlog = copyFixtureBacklog();
		mkdirSync(join(backlog.dir, 'payments/done'), { recursive: true });
		cpSync(
			join(backlog.dir, 'done/welcome-email.md'),
			join(backlog.dir, 'payments/done/welcome-email.md')
		);
		expect(checkBacklog(backlog.dir, diskFileStore).problems).toContainEqual(
			expect.stringMatching(/welcome-email\.md: filename is also used by .*welcome-email\.md/)
		);
	});

	it('lets a done card keep its slice and a rank that an active card uses', () => {
		backlog = copyFixtureBacklog();
		editCard(
			'done/welcome-email.md',
			'parent: "[[confirm-email]]"',
			'parent: "[[create-an-account]]"'
		);
		editCard(
			'done/welcome-email.md',
			'done: 2026-11-20',
			'done: 2026-11-20\nslice: first\nrank: 10'
		);
		expect(checkBacklog(backlog.dir, diskFileStore).problems).toEqual([]);
	});

	it.each([
		['a done date that is not a date', 'done: someday', /"done" must be a date/],
		['a done date that does not exist', 'done: 2026-02-30', /"done" must be a date/],
		['a done date with no such month', 'done: 2026-13-45', /"done" must be a date/]
	])('reports %s', (_name, line, expected) => {
		expect(problemsAfter('done/welcome-email.md', 'done: 2026-11-20', line)).toEqual([
			expect.stringMatching(expected)
		]);
	});

	it('accepts a goal for a listed slice', () => {
		expect(problemsAfter(SETTINGS, '    - first\n', '    - first: Take a payment\n')).toEqual([]);
	});

	it('names the line of a goal that needs quotes, and nothing that follows from it', () => {
		expect(problemsAfter(SETTINGS, '    - first\n', '    - first: **Take** a payment\n')).toEqual([
			`${SETTINGS_FILE} is not valid YAML. Line 6 needs quotes around the text after "first:", as in - first: "**Take** a payment"`
		]);
	});

	it('accepts a story map with no slices yet', () => {
		const problems = problemsAfter(
			SETTINGS,
			'  slices:\n    - first\n    - later\n',
			'  slices:\n'
		);
		expect(problems.filter((problem) => problem.startsWith(SETTINGS_FILE))).toEqual([]);
	});

	it('accepts a goal with Markdown formatting, quoted when it starts with *', () => {
		expect(
			problemsAfter(SETTINGS, '    - first\n', '    - first: "**Take** a *card* payment"\n')
		).toEqual([]);
	});

	it.each([
		[
			'a section with a misspelt name',
			'statuses:',
			'colors:\n  - pink: "#f9c6d3"\nstatuses:',
			/"colors" is not a section. The sections are colours, types, statuses, story map/
		],
		['a slice listed twice', '    - later\n', '    - first\n', /"slices" lists a value twice/],
		['a status listed twice', '  - waiting\n', '  - committed\n', /"statuses" lists a value twice/],
		['an empty goal', '    - first\n', '    - first: ""\n', /goal for "first" must be text/],
		[
			'a slice with two goals',
			'    - first\n',
			'    - first: Pay\n      later: Ship\n',
			/each slice is a name, or a name and one goal/
		],
		[
			'no slices entry',
			'  slices:\n    - first\n    - later\n',
			'',
			/"story map" needs a "slices" entry. Leave it empty for no slices yet/
		],
		[
			'slices that are not a list',
			'  slices:\n    - first\n    - later\n',
			'  slices: first\n',
			/"slices" under "story map" must be a list/
		],
		[
			'something other than slices under story map',
			'  slices:',
			'  goals: []\n  slices:',
			/"story map" holds only "slices", not "goals"/
		],
		[
			'a status colour that no colour names',
			'  - committed\n',
			'  - committed: pink\n',
			/colour for "committed" must be one of green, teal, blue, dark blue/
		],
		[
			'a status with two colours',
			'  - committed\n',
			'  - committed: blue\n    waiting: grey\n',
			/each status is a name, or a name and one colour/
		],
		[
			'statuses that are not a list',
			'  - committed\n  - waiting\n',
			' committed\n',
			/"statuses" must be a list/
		],
		[
			'a colour code without quotes',
			'statuses:',
			'colours:\n  - pink: #f9c6d3\nstatuses:',
			/the code for "pink" must be a colour code in quotes/
		],
		[
			'a colour code that is not one',
			'statuses:',
			'colours:\n  - pink: "light pink"\nstatuses:',
			/the code for "pink" must be a colour code in quotes/
		],
		[
			'a type with no colour',
			'statuses:',
			'types:\n  - spike\nstatuses:',
			/the colour for "spike" must be one of green/
		],
		[
			'a type name that is not plain words',
			'statuses:',
			'types:\n  - "spike: big": yellow\nstatuses:',
			/"spike: big" in "types" is not plain words/
		]
	])(`reports %s in ${SETTINGS_FILE}`, (_name, from, to, expected) => {
		expect(problemsAfter(SETTINGS, from, to)).toContainEqual(expect.stringMatching(expected));
	});
});
