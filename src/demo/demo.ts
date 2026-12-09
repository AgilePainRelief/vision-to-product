// The editable demo: the example files live in this tab's sessionStorage.

import { applyMove } from '../map/applyMove.ts';
import { MoveRefused } from '../map/planMove.ts';
import { MAP_PATH, VISION_PATH } from '../map/render.ts';
import { createBoard } from '../vision/board.ts';
import {
	BACKLOG_DIR,
	type Site,
	VISION_DIR,
	filesFrom,
	serveFromMemory,
	showStoryMap,
	showVisionPage,
	siteFiles
} from './browserPages.ts';

const SAVED_KEY = 'vision-to-product-demo-backlog';
const VISION_QUERY = 'vision';

const exampleFiles: Record<string, string> = import.meta.glob(
	'../../examples/{backlog,vision}/**/*.{md,yml}',
	{ query: '?raw', import: 'default', eager: true }
);

function loadFiles(): Map<string, string> {
	const saved = sessionStorage.getItem(SAVED_KEY);
	if (saved) return new Map(JSON.parse(saved) as [string, string][]);
	return filesFrom(exampleFiles, '../../examples/');
}

const fileMap = loadFiles();
const site: Site = {
	files: siteFiles(fileMap, {}),
	pageHrefs: { [MAP_PATH]: '?', [VISION_PATH]: `?${VISION_QUERY}` },
	photoUrls: {}
};

function save(): void {
	sessionStorage.setItem(SAVED_KEY, JSON.stringify([...fileMap]));
}

function moveResponse(body: string): Response {
	try {
		const moved = applyMove(BACKLOG_DIR, site.files, JSON.parse(body));
		save();
		return Response.json({ written: moved.length });
	} catch (error) {
		const status = error instanceof MoveRefused || error instanceof SyntaxError ? 400 : 500;
		return new Response(error instanceof Error ? error.message : String(error), { status });
	}
}

function demoBanner(): HTMLElement {
	const banner = document.createElement('p');
	banner.className = 'legend';
	banner.innerHTML =
		'<span><strong>Demo.</strong> Your moves stay in this browser tab until you close it.</span>' +
		' <button type="button">Reset</button>' +
		' <a href="https://github.com/AgilePainRelief/vision-to-product">Get Vision to Product</a>';
	banner.querySelector('button')?.addEventListener('click', () => {
		sessionStorage.removeItem(SAVED_KEY);
		location.reload();
	});
	return banner;
}

function showDemoStoryMap(): void {
	showStoryMap(site);
	document.querySelector('h1')?.after(demoBanner());
	serveFromMemory(site.files, moveResponse);
	void import('../map/client/mapClient.ts');
}

function showDemoVisionPage(): void {
	showVisionPage(site);
	document.querySelector('h1')?.after(demoBanner());
	document.querySelector('.create-board')?.addEventListener('click', () => {
		createBoard(VISION_DIR, site.files);
		save();
		showDemoVisionPage();
	});
}

if (new URLSearchParams(location.search).has(VISION_QUERY)) showDemoVisionPage();
else showDemoStoryMap();
