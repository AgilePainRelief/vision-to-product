// This repository's own tool pages, read-only, as published from main.

import { FORBIDDEN } from '../map/httpStatus.ts';
import {
	DIAGRAMS_PATH,
	ENGINEERING_PATH,
	LIST_PATH,
	MAP_PATH,
	VISION_PATH
} from '../page/tools.ts';
import {
	type Site,
	byProductPath,
	serveFromMemory,
	showBacklogList,
	showDiagrams,
	showEngineeringMap,
	showSource,
	showStoryMap,
	showVisionPage,
	siteFiles
} from './browserPages.ts';

const PRODUCT = '../../product/';
const ownFiles: Record<string, string> = import.meta.glob(
	[
		'../../product/{backlog,engineering,vision,diagrams}/**/*.md',
		'../../product/diagrams/**/*.mmd',
		'../../product/*.yml'
	],
	{ query: '?raw', import: 'default', eager: true }
);
const ownImages: Record<string, string> = import.meta.glob(
	['../../product/vision/*.{png,jpg,jpeg,gif,webp}', '../../product/diagrams/**/*.{svg,png}'],
	{ query: '?url', import: 'default', eager: true }
);

const imageUrls = byProductPath(ownImages, PRODUCT);
const site: Site = {
	files: siteFiles(new Map(Object.entries(byProductPath(ownFiles, PRODUCT))), imageUrls),
	pageHrefs: {
		[MAP_PATH]: '../map/',
		[LIST_PATH]: '../backlog/',
		[VISION_PATH]: '../vision/',
		[ENGINEERING_PATH]: '../engineering/',
		[DIAGRAMS_PATH]: '../diagrams/'
	},
	imageUrls
};

function showPublishedSource(): void {
	const tryDemo = document.createElement('a');
	tryDemo.href = '../demo/';
	tryDemo.textContent = 'Try the demo';
	showSource({ name: 'Vision to Product', note: 'The current plan, read-only.', action: tryDemo });
}

function readOnly(): Response {
	return new Response('This copy is read-only.', { status: FORBIDDEN });
}

function stopDragging(): void {
	document.querySelector('.drag-tip')?.remove();
	document
		.querySelectorAll('[draggable="true"]')
		.forEach((note) => note.setAttribute('draggable', 'false'));
}

function serveReadOnly(): void {
	serveFromMemory(site, {
		change: readOnly,
		undo: readOnly,
		undoLabel: () => null,
		createBoard: readOnly
	});
	document.body.dataset.readOnly = '';
}

if (document.body.dataset.page === 'vision') {
	showVisionPage(site);
	document.querySelectorAll('.no-board button, .board-buttons').forEach((shown) => shown.remove());
} else if (document.body.dataset.page === 'backlog') {
	showBacklogList(site);
	stopDragging();
	serveReadOnly();
	void import('../list/client/listClient.ts');
} else if (document.body.dataset.page === 'engineering') {
	showEngineeringMap(site);
	stopDragging();
	serveReadOnly();
	void import('../engineering/client/engineeringClient.ts');
} else if (document.body.dataset.page === 'diagrams') {
	showDiagrams(site);
	serveReadOnly();
	void import('../diagrams/client/diagramsClient.ts');
} else {
	showStoryMap(site);
	stopDragging();
	serveReadOnly();
	void import('../map/client/mapClient.ts');
}
showPublishedSource();
