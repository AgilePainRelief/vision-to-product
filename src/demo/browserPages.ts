// Shows the story map and Product vision pages in the browser alone, from files held in memory.

import { idOf, readCards } from '../backlog/cards.ts';
import { type FileStore, fileName, memoryFileStore } from '../backlog/fileStore.ts';
import { BACKLOG_DIR_NAME } from '../backlog/folderNames.ts';
import type { MoveHistory } from '../map/moveHistory.ts';
import { MoveRefused } from '../map/planMove.ts';
import { CARD_PATH, renderPage } from '../map/render.ts';
import { MOVE_PATH, UNDO_PATH } from '../map/routes.ts';
import { startSidebar } from '../page/client/sidebar.ts';
import { MAP_PATH, VISION_PATH } from '../page/tools.ts';
import { renderCard } from '../map/renderCard.ts';
import { readStoryMap } from '../map/storyMap.ts';
import { readBoard, visionDirOf, visionStatement } from '../vision/board.ts';
import { readBoxes } from '../vision/box.ts';
import { renderVisionPage } from '../vision/renderVisionPage.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { version } from '../../package.json';

export const BACKLOG_DIR = BACKLOG_DIR_NAME;
export const VISION_DIR = visionDirOf(BACKLOG_DIR);

export interface Site {
	files: FileStore;
	pageHrefs: Record<string, string>;
	photoUrls: Record<string, string>;
}

export interface MapHost {
	move(body: string): Response | Promise<Response>;
	undo(): Response | Promise<Response>;
	canUndo(): boolean;
}

export interface Source {
	name: string;
	note: string;
	action: HTMLElement;
}

export function showSource({ name, note, action }: Source): void {
	const badge = document.createElement('span');
	badge.className = 'source-badge';
	badge.setAttribute('aria-hidden', 'true');
	badge.textContent = name.charAt(0).toUpperCase();
	const title = document.createElement('strong');
	title.textContent = name;
	const noteText = document.createElement('span');
	noteText.className = 'source-note';
	noteText.textContent = note;
	action.classList.add('source-action');
	const text = document.createElement('div');
	text.className = 'source-text';
	text.append(title, noteText, action);
	const block = document.createElement('div');
	block.className = 'sidebar-source';
	block.append(badge, text);
	document.querySelector('.sidebar')?.prepend(block);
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

function parsePage(html: string, site: Site): Document {
	const page = new DOMParser().parseFromString(html, 'text/html');
	for (const [path, href] of Object.entries(site.pageHrefs)) {
		const links = page.querySelectorAll<HTMLAnchorElement>(
			`a[href="${path}"], a[href^="${path}#"]`
		);
		links.forEach((link) => {
			link.href = href + (link.getAttribute('href') ?? '').slice(path.length);
		});
	}
	page.querySelectorAll<HTMLImageElement>(`img[src^="${VISION_PATH}/"]`).forEach((image) => {
		const name = decodeURIComponent(image.getAttribute('src')?.slice(VISION_PATH.length + 1) ?? '');
		const url = site.photoUrls[name];
		if (url) image.src = url;
	});
	return page;
}

function showPage(html: string, site: Site): void {
	const page = parsePage(html, site);
	page.querySelectorAll('script').forEach((script) => script.remove());
	document.head.append(...page.head.querySelectorAll('style'));
	document.body.replaceChildren(...page.body.childNodes);
	startSidebar();
}

function cardResponse(id: string, files: FileStore): Response {
	const cards = readCards(BACKLOG_DIR, files);
	const card = cards.find((candidate) => idOf(candidate.path) === id);
	if (!card) return new Response(`No card "${id}"`, { status: 404 });
	const settings = toSettings(readSettings(BACKLOG_DIR, files));
	return new Response(renderCard(card, cards, settings), {
		headers: { 'content-type': 'text/html' }
	});
}

export function historyHost(history: MoveHistory, saved: () => void | Promise<void>): MapHost {
	const respond = async (change: () => string[]): Promise<Response> => {
		try {
			const written = change();
			await saved();
			return Response.json({ written: written.length });
		} catch (error) {
			const status = error instanceof MoveRefused || error instanceof SyntaxError ? 400 : 500;
			return new Response(error instanceof Error ? error.message : String(error), { status });
		}
	};
	return {
		move: (body) => respond(() => history.move(JSON.parse(body))),
		undo: () => respond(() => history.undo()),
		canUndo: () => history.canUndo()
	};
}

function storyMapPage({ files }: Site, canUndo: boolean): string {
	const { storyMap, items } = readStoryMap(BACKLOG_DIR, files);
	const vision = visionStatement(readBoard(VISION_DIR, files));
	return renderPage(storyMap, items, version, { vision, canUndo });
}

function storyMapResponse(site: Site, canUndo: boolean): Response {
	try {
		const page = parsePage(storyMapPage(site, canUndo), site);
		return new Response(page.documentElement.outerHTML, {
			headers: { 'content-type': 'text/html' }
		});
	} catch (error) {
		return new Response(error instanceof Error ? error.message : String(error), { status: 500 });
	}
}

/** Returns a function that tells the story map its files changed, so it redraws. */
export function serveFromMemory(site: Site, host: MapHost): () => void {
	const networkFetch = window.fetch.bind(window);
	window.fetch = async (input, init) => {
		if (input === MOVE_PATH && init?.method === 'POST') return host.move(String(init.body));
		if (input === UNDO_PATH && init?.method === 'POST') return host.undo();
		if (input === MAP_PATH) return storyMapResponse(site, host.canUndo());
		if (typeof input === 'string' && input.startsWith(CARD_PATH)) {
			return cardResponse(decodeURIComponent(input.slice(CARD_PATH.length)), site.files);
		}
		return networkFetch(input, init);
	};
	const changeListeners: (() => void)[] = [];
	window.EventSource = class {
		addEventListener(_type: string, listener: () => void): void {
			changeListeners.push(listener);
		}
	} as unknown as typeof EventSource;
	return () => changeListeners.forEach((listener) => listener());
}

export function showStoryMap(site: Site): void {
	showPage(storyMapPage(site, false), site);
}

export function showVisionPage(site: Site): void {
	const { files } = site;
	const board = readBoard(VISION_DIR, files);
	showPage(renderVisionPage(board, readBoxes(VISION_DIR, files), VISION_DIR, version), site);
}
