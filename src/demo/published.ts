// This repository's own vision and story map, read-only, as published from main.

import { FORBIDDEN } from '../map/httpStatus.ts';
import { ENGINEERING_PATH, MAP_PATH, VISION_PATH } from '../page/tools.ts';
import {
	type Site,
	filesFrom,
	photosFrom,
	serveFromMemory,
	showEngineeringMap,
	showSource,
	showStoryMap,
	showVisionPage,
	siteFiles
} from './browserPages.ts';

const ownFiles: Record<string, string> = import.meta.glob(
	['../../product/{backlog,engineering,vision}/**/*.md', '../../product/*.yml'],
	{ query: '?raw', import: 'default', eager: true }
);
const ownPhotos: Record<string, string> = import.meta.glob(
	'../../product/vision/*.{png,jpg,jpeg,gif,webp}',
	{ query: '?url', import: 'default', eager: true }
);

const photoUrls = photosFrom(ownPhotos);
const site: Site = {
	files: siteFiles(filesFrom(ownFiles, '../../product/'), photoUrls),
	pageHrefs: {
		[MAP_PATH]: '../map/',
		[VISION_PATH]: '../vision/',
		[ENGINEERING_PATH]: '../engineering/'
	},
	photoUrls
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
		move: readOnly,
		moveEngineering: readOnly,
		editCard: readOnly,
		editBoard: readOnly,
		undo: readOnly,
		undoLabel: () => null,
		createBoard: readOnly
	});
	document.body.dataset.readOnly = '';
}

if (document.body.dataset.page === 'vision') {
	showVisionPage(site);
	document.querySelectorAll('.no-board button, .board-buttons').forEach((shown) => shown.remove());
} else if (document.body.dataset.page === 'engineering') {
	showEngineeringMap(site);
	stopDragging();
	serveReadOnly();
	void import('../engineering/client/engineeringClient.ts');
} else {
	showStoryMap(site);
	stopDragging();
	serveReadOnly();
	void import('../map/client/mapClient.ts');
}
showPublishedSource();
