// This repository's own vision and story map, read-only, as published from main.

import { MAP_PATH, VISION_PATH } from '../map/render.ts';
import {
	type Site,
	filesFrom,
	photosFrom,
	serveFromMemory,
	showStoryMap,
	showVisionPage,
	siteFiles
} from './browserPages.ts';

const REPOSITORY = 'https://github.com/AgilePainRelief/vision-to-product';

const ownFiles: Record<string, string> = import.meta.glob(
	'../../docs/{backlog,vision}/**/*.{md,yml}',
	{
		query: '?raw',
		import: 'default',
		eager: true
	}
);
const ownPhotos: Record<string, string> = import.meta.glob(
	'../../docs/vision/*.{png,jpg,jpeg,gif,webp}',
	{ query: '?url', import: 'default', eager: true }
);

const photoUrls = photosFrom(ownPhotos);
const site: Site = {
	files: siteFiles(filesFrom(ownFiles, '../../docs/'), photoUrls),
	pageHrefs: { [MAP_PATH]: '../map/', [VISION_PATH]: '../vision/' },
	photoUrls
};

function publishedBanner(): HTMLElement {
	const banner = document.createElement('p');
	banner.className = 'legend';
	banner.innerHTML =
		`<span>The current plan for <a href="${REPOSITORY}">Vision to Product</a>, read-only.</span>` +
		' <a href="../">Try the demo</a>';
	return banner;
}

function readOnly(): Response {
	return new Response('This copy is read-only.', { status: 403 });
}

if (document.body.dataset.page === 'vision') {
	showVisionPage(site);
	document.querySelector('.no-board button')?.remove();
} else {
	showStoryMap(site);
	document.querySelector('.drag-tip')?.remove();
	document
		.querySelectorAll('[draggable="true"]')
		.forEach((note) => note.setAttribute('draggable', 'false'));
	serveFromMemory(site.files, readOnly);
	void import('../map/client/mapClient.ts');
}
document.querySelector('h1')?.after(publishedBanner());
