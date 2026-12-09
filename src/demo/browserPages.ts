// Shows the story map and Product vision pages in the browser alone, from files held in memory.

import {
	activeItemsByRank,
	idOf,
	readCards,
	readStoryMapConfig,
	toStoryMapConfig
} from '../backlog/cards.ts';
import { type FileStore, fileName, memoryFileStore } from '../backlog/fileStore.ts';
import { BACKLOG_DIR_NAME } from '../backlog/folderNames.ts';
import { CARD_PATH, VISION_PATH, renderPage } from '../map/render.ts';
import { renderCard } from '../map/renderCard.ts';
import { buildStoryMap } from '../map/storyMap.ts';
import { readBoard, visionDirOf, visionStatement } from '../vision/board.ts';
import { readBoxes } from '../vision/box.ts';
import { renderVisionPage } from '../vision/renderVisionPage.ts';
import { version } from '../../package.json';

export const BACKLOG_DIR = BACKLOG_DIR_NAME;
export const VISION_DIR = visionDirOf(BACKLOG_DIR);

export interface Site {
	files: FileStore;
	pageHrefs: Record<string, string>;
	photoUrls: Record<string, string>;
}

export function filesFrom(globbed: Record<string, string>, prefix: string): Map<string, string> {
	return new Map(Object.entries(globbed).map(([path, text]) => [path.slice(prefix.length), text]));
}

export function photosFrom(globbed: Record<string, string>): Record<string, string> {
	return Object.fromEntries(Object.entries(globbed).map(([path, url]) => [fileName(path), url]));
}

export function siteFiles(
	files: Map<string, string>,
	photoUrls: Record<string, string>
): FileStore {
	for (const name of Object.keys(photoUrls)) files.set(`${VISION_DIR}/${name}`, '');
	return memoryFileStore(files);
}

function pointAtSite(site: Site): void {
	for (const [path, href] of Object.entries(site.pageHrefs)) {
		document.querySelectorAll<HTMLAnchorElement>(`a[href="${path}"]`).forEach((link) => {
			link.href = href;
		});
	}
	document.querySelectorAll<HTMLImageElement>(`img[src^="${VISION_PATH}/"]`).forEach((image) => {
		const name = decodeURIComponent(image.getAttribute('src')?.slice(VISION_PATH.length + 1) ?? '');
		const url = site.photoUrls[name];
		if (url) image.src = url;
	});
}

function showPage(html: string, site: Site): void {
	const page = new DOMParser().parseFromString(html, 'text/html');
	page.querySelectorAll('script').forEach((script) => script.remove());
	document.head.append(...page.head.querySelectorAll('style'));
	document.body.replaceChildren(...page.body.childNodes);
	pointAtSite(site);
}

function cardResponse(id: string, files: FileStore): Response {
	const cards = readCards(BACKLOG_DIR, files);
	const card = cards.find((candidate) => idOf(candidate.path) === id);
	if (!card) return new Response(`No card "${id}"`, { status: 404 });
	const { statuses } = toStoryMapConfig(readStoryMapConfig(BACKLOG_DIR, files));
	return new Response(renderCard(card, cards, statuses), {
		headers: { 'content-type': 'text/html' }
	});
}

export function serveFromMemory(
	files: FileStore,
	move: (body: string) => Response | Promise<Response>
): void {
	const networkFetch = window.fetch.bind(window);
	window.fetch = async (input, init) => {
		if (input === '/move' && init?.method === 'POST') return move(String(init.body));
		if (typeof input === 'string' && input.startsWith(CARD_PATH)) {
			return cardResponse(decodeURIComponent(input.slice(CARD_PATH.length)), files);
		}
		return networkFetch(input, init);
	};
	window.EventSource = class {
		addEventListener(): void {}
	} as unknown as typeof EventSource;
}

export function showStoryMap(site: Site): void {
	const { files } = site;
	const config = toStoryMapConfig(readStoryMapConfig(BACKLOG_DIR, files));
	const items = activeItemsByRank(readCards(BACKLOG_DIR, files));
	const vision = visionStatement(readBoard(VISION_DIR, files));
	showPage(renderPage(buildStoryMap(config, items), items, version, vision), site);
}

export function showVisionPage(site: Site): void {
	const { files } = site;
	const board = readBoard(VISION_DIR, files);
	showPage(renderVisionPage(board, readBoxes(VISION_DIR, files), VISION_DIR, version), site);
}
