// The editable demo: the example files live in this tab's sessionStorage.

import '../styles/tools.css';
import { type Site, byProductPath, editableHost, showSource, siteFiles } from './browserPages.ts';
import { QUERY_HREFS, showPageInQuery } from './queryPages.ts';

const SAVED_KEY = 'vision-to-product-demo-backlog';

const exampleFiles: Record<string, string> = import.meta.glob(
	[
		'../../examples/{backlog,engineering,vision,diagrams}/**/*.md',
		'../../examples/diagrams/**/*.mmd',
		'../../examples/*.yml'
	],
	{ query: '?raw', import: 'default', eager: true }
);

function loadFiles(): Map<string, string> {
	const saved = sessionStorage.getItem(SAVED_KEY);
	if (saved) return new Map(JSON.parse(saved) as [string, string][]);
	return new Map(Object.entries(byProductPath(exampleFiles, '../../examples/')));
}

const fileMap = loadFiles();
const site: Site = {
	files: siteFiles(fileMap, {}),
	pageHrefs: QUERY_HREFS,
	imageUrls: {}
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

showPageInQuery(site, editableHost(site.files, save));
showDemoSource();
