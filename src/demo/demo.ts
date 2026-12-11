// The editable demo: the example files live in this tab's sessionStorage.

import { MAP_PATH, VISION_PATH } from '../page/tools.ts';
import {
	type Site,
	filesFrom,
	editableHost,
	serveFromMemory,
	showSource,
	showStoryMap,
	showVisionPage,
	siteFiles
} from './browserPages.ts';

const SAVED_KEY = 'vision-to-product-demo-backlog';
const VISION_QUERY = 'vision';

const exampleFiles: Record<string, string> = import.meta.glob(
	['../../examples/{backlog,vision}/**/*.md', '../../examples/*.yml'],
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

function showDemoSource(): void {
	const reset = document.createElement('button');
	reset.type = 'button';
	reset.textContent = 'Reset';
	reset.addEventListener('click', () => {
		sessionStorage.removeItem(SAVED_KEY);
		location.reload();
	});
	showSource({
		name: 'Demo',
		note: 'Your changes stay in this browser tab until you close it.',
		action: reset
	});
}

function showDemoStoryMap(): void {
	showStoryMap(site);
	showDemoSource();
	serveFromMemory(site, editableHost(site.files, save));
	void import('../map/client/mapClient.ts');
}

function showDemoVisionPage(): void {
	showVisionPage(site);
	showDemoSource();
	serveFromMemory(site, editableHost(site.files, save));
	void import('../vision/client/visionClient.ts');
}

if (new URLSearchParams(location.search).has(VISION_QUERY)) showDemoVisionPage();
else showDemoStoryMap();
