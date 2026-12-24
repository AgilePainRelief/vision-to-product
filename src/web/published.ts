// This repository's own tool pages, read-only, as published from main.

import '../styles/tools.css';
import { FORBIDDEN } from '../page/httpStatus.ts';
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
	showPageAt,
	showSource,
	siteFiles
} from './browserPages.ts';
import { VISION_QUERY, pageNamed } from './queryPages.ts';
import { SITE_DEMO } from './sitePaths.ts';
import { DRAG_TIP_CLASS, byClass } from '../cardPages/pageClasses.ts';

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
	tryDemo.href = SITE_DEMO;
	tryDemo.textContent = 'Try the demo';
	showSource({ name: 'Vision to Product', note: 'The current plan, read-only.', action: tryDemo });
}

function readOnly(): Response {
	return new Response('This copy is read-only.', { status: FORBIDDEN });
}

function stopDragging(): void {
	document.querySelector(byClass(DRAG_TIP_CLASS))?.remove();
	document.querySelectorAll('[draggable="true"]').forEach((note) => {
		note.setAttribute('draggable', 'false');
	});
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

const page = pageNamed((name) => name === document.body.dataset.page);
showPageAt(page.path, site);
if (page.query === VISION_QUERY) {
	document.querySelectorAll('.create-board, .board-buttons').forEach((shown) => {
		shown.remove();
	});
} else {
	stopDragging();
	serveReadOnly();
	void page.startScript();
}
showPublishedSource();
