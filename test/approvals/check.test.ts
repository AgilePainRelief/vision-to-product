import { expect, it } from 'vitest';
import { checkBacklog } from '../../src/cards/check.ts';
import { memoryFileStore } from '../../src/files/fileStore.ts';
import { ENGINEERING_DIR_NAME, VISION_DIR_NAME } from '../../src/files/folderNames.ts';
import { SETTINGS_FILE } from '../../src/settings/settings.ts';
import { checkVision } from '../../src/vision/board.ts';
import { expectApproved, frames } from '../support/approve.ts';
import { changedLines } from '../support/changedLines.ts';
import { BOARD_PATH, CHOSEN_PRODUCT_BOX_PATH, inBacklog, inVision } from '../support/paths.ts';
import { exampleInMemory } from '../support/productInMemory.ts';
import { PRODUCT } from '../support/paths.ts';

const STORY = inBacklog('import-from-a-website.md');
const STEP = inBacklog('search.md');
const ACTIVITY = inBacklog('cook.md');
const inEngineering = (name: string) => `${ENGINEERING_DIR_NAME}/${name}`;
const COMPONENT = inEngineering('recipe-import.md');
const IMPROVEMENT = inEngineering('read-recipe-data.md');

type Fault = [caption: string, path: string, from: string, to: string];
type NewFile = [caption: string, path: string, text: string];

const CARD_FAULTS: Fault[] = [
	['A property the format does not have', STORY, 'rank: 10', 'rank: 10\nowner: Sam'],
	['No title', STORY, 'title: Import a recipe from a website\n', ''],
	['No type', STORY, 'type: story\n', ''],
	['No parent', STORY, 'parent: "[[import-from-the-web]]"\n', ''],
	['No rank', STORY, 'rank: 10\n', ''],
	['A title that needs quotes', STORY, 'Import a recipe from a website', '"Import: a recipe"'],
	['A type that is not in the settings', STORY, 'type: story', 'type: epic'],
	['A status that is not in the settings', STORY, 'status: blocked', 'status: blokced'],
	['A slice that is not in the settings', STORY, 'slice: first', 'slice: someday'],
	['A rank in quotes', STORY, 'rank: 10', 'rank: "10"'],
	['A due date that does not exist', STORY, '2027-09-30', '2027-02-30'],
	['A parent that is not a link', STORY, '"[[import-from-the-web]]"', 'import-from-the-web'],
	['A parent link with .md', STORY, '[[import-from-the-web]]', '[[import-from-the-web.md]]'],
	['A parent that names no card', STORY, '[[import-from-the-web]]', '[[print]]'],
	['A story under a story', STORY, '[[import-from-the-web]]', '[[scale-servings]]'],
	['A story under an activity that has steps', STORY, '[[import-from-the-web]]', '[[cook]]'],
	['A step under a step', STEP, '[[find-a-recipe]]', '[[browse]]'],
	['A slice on a step', STEP, 'rank: 10', 'rank: 10\nslice: first'],
	['A parent on an activity', ACTIVITY, 'rank: 30', 'rank: 30\nparent: "[[plan-meals]]"'],
	['Two activities with one rank', ACTIVITY, 'rank: 30', 'rank: 20'],
	['Two steps with one rank', STEP, 'rank: 10', 'rank: 20'],
	['A done card with active children', ACTIVITY, 'rank: 30', 'rank: 30\ndone: 2027-10-01'],
	['A section with another name', STORY, '## Conversation', '## Notes'],
	['An empty Card section', ACTIVITY, 'A cook makes a recipe.\n', ''],
	['Front matter that is not valid YAML', STORY, 'title: Import', 'title: [Import'],
	['No front matter', ACTIVITY, '---\ntitle: Cook\ntype: activity\nrank: 30\n---\n', '']
];

const CARD_FILES: NewFile[] = [
	[
		'A filename with capital letters',
		inBacklog('Print-A-Recipe.md'),
		'title: Print\ntype: activity\nrank: 90'
	],
	[
		'One filename in both folders',
		inEngineering('cook.md'),
		'title: Cook\ntype: component\nrank: 90'
	],
	[
		'One filename in two subfolders',
		inBacklog('later/cook.md'),
		'title: Cook\ntype: activity\nrank: 90'
	]
];

const ENGINEERING_FAULTS: Fault[] = [
	['A story map type', COMPONENT, 'type: component', 'type: story'],
	['A horizon on a component', COMPONENT, 'rank: 10', 'rank: 10\nhorizon: now'],
	['A slice on an improvement', IMPROVEMENT, 'horizon: now', 'slice: first'],
	['A horizon that is not in the settings', IMPROVEMENT, 'horizon: now', 'horizon: soon'],
	['A parent that names no card', IMPROVEMENT, '[[recipe-import]]', '[[recipe-export]]'],
	['An improvement under an improvement', IMPROVEMENT, '[[recipe-import]]', '[[faster-start]]'],
	['A story that names no card', IMPROVEMENT, '[[import-from-a-website]]', '[[print]]'],
	['A story link to a step', IMPROVEMENT, '[[import-from-a-website]]', '[[search]]'],
	['Two components with one rank', COMPONENT, 'rank: 10', 'rank: 20'],
	['A done component with active improvements', COMPONENT, 'rank: 10', 'rank: 10\ndone: 2027-10-01']
];

const SLICES = '  slices:\n    - first: Cook a recipe found online\n    - next\n    - later\n';
const HORIZONS = '  horizons:\n    - now: Imports safe to change\n    - next\n    - later\n';

const settingsFault = (caption: string, from: string, to: string): Fault => [
	caption,
	SETTINGS_FILE,
	from,
	to
];

const SETTINGS_FAULTS: Fault[] = [
	settingsFault('A section with a misspelt name', 'statuses:', 'colors: []\nstatuses:'),
	settingsFault('A status listed twice', '  - waiting', '  - blocked'),
	settingsFault(
		'Statuses that are not a list',
		'  - waiting\n  - committed\n  - blocked\n',
		'  waiting\n'
	),
	settingsFault(
		'A status with two colours',
		'  - waiting\n',
		'  - waiting: blue\n    ready: grey\n'
	),
	settingsFault('A status with a colour that has no code', '  - waiting', '  - waiting: pink'),
	settingsFault(
		'A colour code without quotes',
		'statuses:',
		'colours:\n  - pink: #f9c6d3\nstatuses:'
	),
	settingsFault('A type with no colour', 'statuses:', 'types:\n  - spike\nstatuses:'),
	settingsFault(
		'A type that is not plain words',
		'statuses:',
		'types:\n  - "spike: big": yellow\nstatuses:'
	),
	settingsFault('No slices entry', SLICES, '  \n'),
	settingsFault('Slices that are not a list', SLICES, '  slices: first\n'),
	settingsFault('Something else under story map', '  slices:', '  goals: []\n  slices:'),
	settingsFault('An empty goal', 'Cook a recipe found online', '""'),
	settingsFault('A goal that needs quotes', 'Cook a recipe', '**Cook** a recipe'),
	settingsFault('Horizons that are not a list', HORIZONS, '  horizons: now\n')
];

const VISION_FAULTS: Fault[] = [
	['A section that is missing', BOARD_PATH, '## Needs', 'Needs'],
	['A heading that is not a section', BOARD_PATH, '## Needs', '## Wants'],
	['A section used twice', BOARD_PATH, '## Needs', '## Vision\n\n## Needs']
];

const VISION_FILES: NewFile[] = [
	['A photo that is missing', CHOSEN_PRODUCT_BOX_PATH, '![The box](box.png)'],
	['A photo in another folder', CHOSEN_PRODUCT_BOX_PATH, '![The box](../photos/box.png)'],
	['An image that is not a photo', CHOSEN_PRODUCT_BOX_PATH, '![The box](box.pdf)'],
	['Two images', inVision('product-box-blue.md'), '![Front](front.png) ![Back](back.png)']
];

function problemsIn(files: Map<string, string>): string {
	const store = memoryFileStore(files);
	const problems = [
		...checkBacklog(PRODUCT, store).problems,
		...checkVision(VISION_DIR_NAME, store).problems
	];
	return (
		problems.map((problem) => `  ✗ ${problem.replaceAll('\n', '\n    ')}`).join('\n') ||
		'  (no problem reported)'
	);
}

function reportFault([caption, path, from, to]: Fault): string {
	const files = exampleInMemory();
	const before = files.get(path);
	if (!before?.includes(from)) throw new Error(`${caption}: ${path} does not hold "${from}"`);
	const after = before.replace(from, () => to);
	files.set(path, after);
	return `${caption}\n  ${path}\n${changedLines(before, after)}\n${problemsIn(files)}`;
}

function reportNewFile([caption, path, text]: NewFile): string {
	const isCard = text.startsWith('title:');
	const card = `---\n${text}\n---\n\n## Card\n\nText.\n\n## Conversation\n\n## Confirmation\n`;
	const files = exampleInMemory().set(path, isCard ? card : text);
	return `${caption}\n  ${path} (new)\n${changedLines('', text)}\n${problemsIn(files)}`;
}

it('passes the example product', () => {
	expect(problemsIn(exampleInMemory())).toBe('  (no problem reported)');
});

it('explains each problem it finds', async () => {
	const pictures = frames();
	const add = (caption: string, reports: string[]) => {
		pictures.add(caption, reports.join('\n\n'));
	};
	const withoutSettings = exampleInMemory();
	withoutSettings.delete(SETTINGS_FILE);

	add('Cards', [...CARD_FAULTS.map(reportFault), ...CARD_FILES.map(reportNewFile)]);
	add('Engineering cards', ENGINEERING_FAULTS.map(reportFault));
	add('Settings', [
		...SETTINGS_FAULTS.map(reportFault),
		`No settings file\n${problemsIn(withoutSettings)}`,
		reportNewFile(['The old story map file', inBacklog('story-map.yml'), 'slices: []'])
	]);
	add('Vision', [...VISION_FAULTS.map(reportFault), ...VISION_FILES.map(reportNewFile)]);
	await expectApproved(pictures.text(), 'check');
});
