import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NO_HORIZON } from '../src/backlog/cardFormat.ts';
import { memoryFileStore } from '../src/backlog/fileStore.ts';
import { BACKLOG_DIR_NAME, ENGINEERING_DIR_NAME } from '../src/backlog/folderNames.ts';
import { type EngineeringItem } from '../src/engineering/engineeringCards.ts';
import {
	buildEngineeringMap,
	improvementsByStory,
	readEngineeringMap
} from '../src/engineering/engineeringMap.ts';
import { parseEngineeringMove } from '../src/engineering/engineeringMoveChanges.ts';
import { renderEngineeringPage } from '../src/engineering/renderEngineeringPage.ts';
import { changeHistory } from '../src/map/changeHistory.ts';
import { EDIT_CARD_PATH, ENGINEERING_MOVE_PATH } from '../src/map/routes.ts';
import {
	ENGINEERING_MAP_SECTION,
	SETTINGS_FILE,
	STORY_MAP_SECTION,
	toSettings
} from '../src/settings/settings.ts';
import { EXAMPLES } from './support/backlogCopy.ts';

const READ_RECIPE_DATA = `${ENGINEERING_DIR_NAME}/read-recipe-data.md`;
const TEST_PARSING = `${ENGINEERING_DIR_NAME}/test-ingredient-parsing.md`;
const OLD_TIMER_CODE = `${ENGINEERING_DIR_NAME}/remove-old-timer-code.md`;
const MOBILE_APP = `${ENGINEERING_DIR_NAME}/mobile-app.md`;

function folderInMemory(folder: string): [string, string][] {
	const names = readdirSync(resolve(EXAMPLES, folder), { recursive: true, encoding: 'utf8' });
	return names
		.filter((name) => name.endsWith('.md'))
		.map((name) => [`${folder}/${name}`, readFileSync(resolve(EXAMPLES, folder, name), 'utf8')]);
}

function productInMemory(): Map<string, string> {
	return new Map([
		[SETTINGS_FILE, readFileSync(resolve(EXAMPLES, SETTINGS_FILE), 'utf8')],
		...folderInMemory(BACKLOG_DIR_NAME),
		...folderInMemory(ENGINEERING_DIR_NAME)
	]);
}

function exampleMap() {
	const map = readEngineeringMap(BACKLOG_DIR_NAME, memoryFileStore(productInMemory()));
	if (!map) throw new Error('The examples have no engineering folder');
	return map;
}

function cellOf(html: string, component: string, horizon: string | null): string {
	const horizonAttribute = horizon === null ? '' : ` data-horizon="${horizon}"`;
	const cell = new RegExp(
		`<div class="cell" data-parent="${component}"${horizonAttribute}>(.*?)</div>`
	);
	return cell.exec(html)?.[1] ?? '';
}

function noteOf(html: string, id: string): string {
	return new RegExp(`<a class="note[^>]*data-card="${id}"[^>]*>(.*?)</a>`).exec(html)?.[1] ?? '';
}

describe('readEngineeringMap', () => {
	it('reads the components in rank order, and the active improvements under them', () => {
		const map = exampleMap();
		expect(map.components.map(({ id }) => id)).toEqual([
			'recipe-import',
			'recipe-search',
			'mobile-app'
		]);
		expect(map.improvements.map(({ id }) => id).sort()).toEqual([
			'faster-start',
			'index-ingredients',
			'read-recipe-data',
			'remove-old-timer-code',
			'test-ingredient-parsing'
		]);
	});

	it(`takes the horizons from ${SETTINGS_FILE}, and adds No horizon when an improvement has none`, () => {
		expect(exampleMap().horizons).toEqual(['now', 'next', 'later', null]);
	});

	it('gives the title of each story an improvement links to', () => {
		expect(exampleMap().storyTitles).toEqual({
			'import-from-a-website': 'Import a recipe from a website',
			'search-by-ingredient': 'Search by ingredient'
		});
	});

	it('finds no map when there is no engineering folder', () => {
		const files = productInMemory();
		for (const path of files.keys()) {
			if (path.startsWith(`${ENGINEERING_DIR_NAME}/`)) files.delete(path);
		}
		expect(readEngineeringMap(BACKLOG_DIR_NAME, memoryFileStore(files))).toBeNull();
	});
});

describe('improvementsByStory', () => {
	it('names the improvements that link to each story', () => {
		expect(improvementsByStory(BACKLOG_DIR_NAME, memoryFileStore(productInMemory()))).toEqual({
			'import-from-a-website': ['Read recipe data, not the page layout'],
			'search-by-ingredient': ['Index ingredients']
		});
	});
});

describe('renderEngineeringPage', () => {
	const page = renderEngineeringPage(exampleMap(), '1.2.3');

	it('draws a column for each component, with its number of improvements', () => {
		expect(noteOf(page, 'recipe-import')).toContain(
			'<span class="improvement-count">2 improvements</span>'
		);
		expect(noteOf(page, 'recipe-search')).toContain(
			'<span class="improvement-count">1 improvement</span>'
		);
	});

	it('puts each improvement in the cell of its component and horizon', () => {
		expect(cellOf(page, 'recipe-import', 'now')).toContain('data-card="read-recipe-data"');
		expect(cellOf(page, 'recipe-import', 'next')).toContain('data-card="test-ingredient-parsing"');
		expect(cellOf(page, 'mobile-app', null)).toContain('data-card="remove-old-timer-code"');
		expect(cellOf(page, 'recipe-search', 'now')).toBe('');
	});

	it('shows each horizon with its goal, then No horizon', () => {
		const horizons = [...page.matchAll(/<span class="horizon-name">(.*?)<\/span>/g)].map(
			([, name]) => name
		);
		expect(horizons).toEqual(['now', 'next', 'later', NO_HORIZON]);
		expect(page).toContain('<span class="goal">Imports safe to change</span>');
	});

	it('leaves out No horizon when every improvement has a horizon', () => {
		const settings = toSettings({
			[STORY_MAP_SECTION]: { slices: [] },
			[ENGINEERING_MAP_SECTION]: { horizons: ['now'] }
		});
		const component: EngineeringItem = {
			id: 'recipe-import',
			path: `${ENGINEERING_DIR_NAME}/recipe-import.md`,
			type: 'component',
			title: 'Recipe import',
			parent: null,
			horizon: null,
			rank: 10,
			status: null,
			dueDate: null,
			story: null
		};
		const improvement = {
			...component,
			id: 'tidy',
			type: 'improvement',
			parent: 'recipe-import',
			horizon: 'now'
		};
		const html = renderEngineeringPage(
			buildEngineeringMap(settings, [component, improvement]),
			'1.2.3'
		);
		expect(html).not.toContain(NO_HORIZON);
	});

	it('names the story an improvement links to', () => {
		expect(noteOf(page, 'read-recipe-data')).toContain(
			'<span class="story-link">Story: Import a recipe from a website</span>'
		);
	});

	it('lets every card be dragged, and says so', () => {
		expect(page).not.toContain('draggable="false"');
		expect(page).toContain('<span class="drag-tip"> Drag any item to move it.</span>');
	});

	it('says how to start when there is no engineering folder', () => {
		expect(renderEngineeringPage(null, '1.2.3')).toContain('There is no engineering folder yet.');
	});

	it('says how to add a component when there is none', () => {
		const map = buildEngineeringMap(exampleMap().settings, []);
		expect(renderEngineeringPage(map, '1.2.3')).toContain('has no components yet');
	});
});

describe('an edit to an improvement', () => {
	it('writes the card in the engineering folder, and undo puts it back', () => {
		const files = productInMemory();
		const original = files.get(OLD_TIMER_CODE) ?? '';
		const history = changeHistory(BACKLOG_DIR_NAME, memoryFileStore(files));
		history.change(EDIT_CARD_PATH, {
			card: 'remove-old-timer-code',
			before: original,
			title: 'Remove the timer code',
			sections: [
				{ name: 'Card', text: 'Remove the timer code that the new timers replace.' },
				{ name: 'Conversation', text: '' },
				{ name: 'Confirmation', text: '' }
			]
		});
		expect(files.get(OLD_TIMER_CODE)).toBe(
			original
				.replace('title: Remove the old timer code', 'title: Remove the timer code')
				.replace('the new cooking timers replace', 'the new timers replace')
		);
		history.undo();
		expect(files.get(OLD_TIMER_CODE)).toBe(original);
	});
});

describe('a drag on the engineering map', () => {
	function drag(move: Record<string, unknown>) {
		const files = productInMemory();
		const original = new Map(files);
		const history = changeHistory(BACKLOG_DIR_NAME, memoryFileStore(files));
		const written = history.change(ENGINEERING_MOVE_PATH, {
			parent: null,
			horizon: null,
			before: null,
			...move
		});
		return { files, original, history, written };
	}

	it('moves an improvement to the cell of another component and horizon', () => {
		const { files, original } = drag({
			card: 'test-ingredient-parsing',
			parent: 'recipe-search',
			horizon: 'now'
		});
		expect(files.get(TEST_PARSING)).toBe(
			(original.get(TEST_PARSING) ?? '')
				.replace('parent: "[[recipe-import]]"', 'parent: "[[recipe-search]]"')
				.replace('horizon: next', 'horizon: now')
		);
	});

	it('writes a new horizon after the parent', () => {
		const { files, original } = drag({
			card: 'remove-old-timer-code',
			parent: 'mobile-app',
			horizon: 'now'
		});
		expect(files.get(OLD_TIMER_CODE)).toBe(
			(original.get(OLD_TIMER_CODE) ?? '').replace(
				'parent: "[[mobile-app]]"\n',
				'parent: "[[mobile-app]]"\nhorizon: now\n'
			)
		);
	});

	it('removes the horizon when the improvement goes to No horizon', () => {
		const { files, original } = drag({ card: 'read-recipe-data', parent: 'recipe-import' });
		expect(files.get(READ_RECIPE_DATA)).toBe(
			(original.get(READ_RECIPE_DATA) ?? '').replace('horizon: now\n', '')
		);
	});

	it('ranks an improvement between its new neighbours', () => {
		const { files, written } = drag({
			card: 'test-ingredient-parsing',
			parent: 'recipe-import',
			horizon: 'now',
			before: 'read-recipe-data'
		});
		expect(written).toEqual(['test-ingredient-parsing.md']);
		expect(files.get(TEST_PARSING)).toContain('horizon: now\nrank: 5\n');
	});

	it('reorders the components', () => {
		const { files, written } = drag({ card: 'mobile-app', before: 'recipe-import' });
		expect(written).toEqual(['mobile-app.md']);
		expect(files.get(MOBILE_APP)).toContain('rank: 5\n');
	});

	it('refuses a move the map cannot show', () => {
		expect(() => drag({ card: 'recipe-import', parent: 'recipe-search', horizon: 'now' })).toThrow(
			'A component has no parent and no horizon'
		);
		expect(() =>
			drag({ card: 'test-ingredient-parsing', parent: 'read-recipe-data', horizon: 'now' })
		).toThrow('An improvement must go under a component');
		expect(() =>
			drag({ card: 'test-ingredient-parsing', parent: 'recipe-import', horizon: 'soon' })
		).toThrow('Unknown horizon "soon"');
		expect(() => drag({ card: 'retry-a-failed-import', parent: 'recipe-import' })).toThrow(
			'No active item "retry-a-failed-import"'
		);
	});

	it.each(['text', null, 7])('refuses the body %o', (body) => {
		expect(() => parseEngineeringMove(body)).toThrow('A move must be an object');
	});

	it('refuses a move with no card', () => {
		expect(() => parseEngineeringMove({ parent: 'recipe-import' })).toThrow('A move needs a card');
	});

	it('can be undone', () => {
		const { files, original, history } = drag({
			card: 'test-ingredient-parsing',
			parent: 'recipe-search',
			horizon: 'now'
		});
		expect(history.undoLabel()).toBe('Undo move of Test ingredient parsing');
		history.undo();
		expect(files).toEqual(original);
	});
});
