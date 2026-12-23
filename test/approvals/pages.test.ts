import { beforeAll, it, vi } from 'vitest';
import { type FileStore, memoryFileStore } from '../../src/backlog/fileStore.ts';
import { DIAGRAMS_DIR_NAME } from '../../src/backlog/folderNames.ts';
import { readDiagrams } from '../../src/diagrams/diagrams.ts';
import { renderDiagramsPage } from '../../src/diagrams/renderDiagramsPage.ts';
import { expectApproved, frames } from '../support/approve.ts';
import {
	SOURCE,
	TODAY,
	VERSION,
	backlogPage,
	engineeringPage,
	storyMapPage,
	visionPage
} from '../support/pages.ts';
import { contentText, partText, placeText, sidebarText } from '../support/pageText.ts';
import { inDiagrams, inVision } from '../support/paths.ts';
import { exampleInMemory, fixtureInMemory } from '../support/productInMemory.ts';

beforeAll(() => {
	vi.setSystemTime(TODAY);
	return () => vi.useRealTimers();
});

function diagramsPage(files: FileStore): string {
	const diagrams = readDiagrams(DIAGRAMS_DIR_NAME, files, (name) => `/diagrams/${name}`);
	return renderDiagramsPage(diagrams, DIAGRAMS_DIR_NAME, VERSION, SOURCE);
}

const PAGES = {
	'story map': storyMapPage,
	'product backlog': backlogPage,
	'engineering map': engineeringPage,
	'product vision': visionPage,
	diagrams: diagramsPage
};

type Products = Record<string, Map<string, string>>;

function withoutCardsOf(type: string): Map<string, string> {
	return new Map([...exampleInMemory()].filter(([, text]) => !text.includes(`type: ${type}`)));
}

function productOf(files: Record<string, string>): Map<string, string> {
	return new Map(Object.entries(files));
}

const example = { 'The example product': exampleInMemory() };
const empty = { 'An empty product folder': new Map<string, string>() };

const PRODUCTS: Record<keyof typeof PAGES, Products> = {
	'story map': {
		...example,
		'No vision, and nothing in the engineering folder': fixtureInMemory(),
		...empty
	},
	'product backlog': {
		...example,
		'Activities and steps, but no stories': withoutCardsOf('story'),
		...empty
	},
	'engineering map': {
		...example,
		'A folder with no components': withoutCardsOf('component'),
		...empty
	},
	'product vision': {
		...empty
	},
	diagrams: {
		'One of each kind of file': productOf({
			[inDiagrams('loop.md')]: '# A loop\n\nText.\n\n```mermaid\nflowchart LR\n```\n',
			[inDiagrams('strategy.mmd')]: 'flowchart LR\n  now --> next\n',
			[inDiagrams('team/people.svg')]: '<svg></svg>',
			[inDiagrams('notes.txt')]: 'The page leaves this out.'
		}),
		...empty
	}
};

it.each(Object.entries(PAGES))('shows the %s page', async (name, drawPage) => {
	const pictures = frames();
	for (const [caption, files] of Object.entries(PRODUCTS[name as keyof typeof PAGES])) {
		pictures.add(caption, contentText(drawPage(memoryFileStore(files))));
	}
	await expectApproved(pictures.text(), `page - ${name}`);
});

it('shows product boxes, with and without a photo', async () => {
	const product = productOf({
		[inVision('box.md')]: '# Dinner in a box\n\n![The front of the box](box.png)\n',
		[inVision('box.png')]: '',
		[inVision('box-blue.md')]: '# The blue box\n\n![](blue.jpg)\n',
		[inVision('blue.jpg')]: '',
		[inVision('box-sketch.md')]: '# The first sketch\n'
	});
	const page = visionPage(memoryFileStore(product));
	await expectApproved(`${partText(page, 'product-boxes')}\n`, 'product boxes');
});

it('frames each page with the sidebar, its breadcrumb and its credit', async () => {
	const pictures = frames();
	const files = memoryFileStore(exampleInMemory());
	pictures.add('sidebar', sidebarText(storyMapPage(files)));
	for (const [name, drawPage] of Object.entries(PAGES)) {
		pictures.add(name, placeText(drawPage(files)));
	}
	await expectApproved(pictures.text(), 'page frame');
});
