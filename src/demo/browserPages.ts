// Shows the story map, engineering map and Product vision pages in the browser alone, from files held in memory.

import { NOT_FOUND, SERVER_ERROR } from '../map/httpStatus.ts';
import { idOf } from '../backlog/cards.ts';
import { type FileStore, fileName, memoryFileStore } from '../backlog/fileStore.ts';
import { BACKLOG_DIR_NAME } from '../backlog/folderNames.ts';
import { changeHistory } from '../map/changeHistory.ts';
import { statusOf } from '../map/changeRefused.ts';
import { renderPage } from '../map/render.ts';
import {
	BOARD_PATH,
	CARD_PATH,
	EDIT_BOARD_PATH,
	EDIT_CARD_PATH,
	ENGINEERING_MOVE_PATH,
	MOVE_PATH,
	UNDO_PATH
} from '../map/routes.ts';
import { startSidebar } from '../page/client/sidebar.ts';
import { ENGINEERING_PATH, MAP_PATH, VISION_PATH } from '../page/tools.ts';
import { engineeringDirOf, readEveryCard } from '../engineering/engineeringCards.ts';
import { readEngineeringMap } from '../engineering/engineeringMap.ts';
import { renderEngineeringPage } from '../engineering/renderEngineeringPage.ts';
import { cardView } from '../map/cardView.ts';
import { readStoryMap } from '../map/storyMap.ts';
import {
	BOARD_FILE,
	boardForEditing,
	createBoard,
	readBoard,
	visionDirOf,
	visionStatement
} from '../vision/board.ts';
import { readBoxes } from '../vision/box.ts';
import { renderVisionPage } from '../vision/renderVisionPage.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { version } from '../../package.json';

export const BACKLOG_DIR = BACKLOG_DIR_NAME;
export const VISION_DIR = visionDirOf(BACKLOG_DIR);
export const ENGINEERING_DIR = engineeringDirOf(BACKLOG_DIR);

export const VISION_QUERY = 'vision';
export const ENGINEERING_QUERY = 'engineering';

export interface Site {
	files: FileStore;
	pageHrefs: Record<string, string>;
	photoUrls: Record<string, string>;
}

export interface PageHost {
	move(body: string): Response | Promise<Response>;
	moveEngineering(body: string): Response | Promise<Response>;
	editCard(body: string): Response | Promise<Response>;
	editBoard(body: string): Response | Promise<Response>;
	undo(): Response | Promise<Response>;
	undoLabel(): string | null;
	createBoard(): Response | Promise<Response>;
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
	const cards = readEveryCard(BACKLOG_DIR, files);
	const card = cards.find((candidate) => idOf(candidate.path) === id);
	if (!card) return new Response(`No card "${id}"`, { status: NOT_FOUND });
	const settings = toSettings(readSettings(BACKLOG_DIR, files));
	return Response.json(cardView(card, cards, settings, files.read(card.path)));
}

function boardResponse(files: FileStore): Response {
	const board = readBoard(VISION_DIR, files);
	if (!board) return new Response('There is no vision board', { status: NOT_FOUND });
	return Response.json(boardForEditing(board, files.read(board.path)));
}

export function editableHost(files: FileStore, saved: () => void | Promise<void>): PageHost {
	const history = changeHistory(BACKLOG_DIR, files);
	const respond = async (change: () => string[]): Promise<Response> => {
		try {
			const written = change();
			await saved();
			return Response.json({ written: written.length });
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			return new Response(message, { status: statusOf(error) });
		}
	};
	return {
		move: (body) => respond(() => history.move(JSON.parse(body))),
		moveEngineering: (body) => respond(() => history.moveEngineering(JSON.parse(body))),
		editCard: (body) => respond(() => history.editCard(JSON.parse(body))),
		editBoard: (body) => respond(() => history.editBoard(JSON.parse(body))),
		undo: () => respond(() => history.undo()),
		undoLabel: () => history.undoLabel(),
		createBoard: () =>
			respond(() => {
				createBoard(VISION_DIR, files);
				return [BOARD_FILE];
			})
	};
}

function storyMapPage({ files }: Site, undoLabel: string | null = null): string {
	const { storyMap, items } = readStoryMap(BACKLOG_DIR, files);
	const vision = visionStatement(readBoard(VISION_DIR, files));
	return renderPage(storyMap, items, version, { vision, undoLabel });
}

function engineeringPage({ files }: Site, undoLabel: string | null = null): string {
	return renderEngineeringPage(readEngineeringMap(BACKLOG_DIR, files), version, { undoLabel });
}

function visionPage({ files }: Site, undoLabel: string | null = null): string {
	const board = readBoard(VISION_DIR, files);
	const boxes = readBoxes(VISION_DIR, files);
	return renderVisionPage(board, boxes, VISION_DIR, version, { undoLabel });
}

function pageResponse(site: Site, drawPage: () => string): Response {
	try {
		const page = parsePage(drawPage(), site);
		return new Response(page.documentElement.outerHTML, {
			headers: { 'content-type': 'text/html' }
		});
	} catch (error) {
		return new Response(error instanceof Error ? error.message : String(error), {
			status: SERVER_ERROR
		});
	}
}

/** Returns a function that tells the page its files changed, so it redraws. */
export function serveFromMemory(site: Site, host: PageHost): () => void {
	const networkFetch = window.fetch.bind(window);
	window.fetch = async (input, init) => {
		if (input === MOVE_PATH && init?.method === 'POST') return host.move(String(init.body));
		if (input === ENGINEERING_MOVE_PATH && init?.method === 'POST') {
			return host.moveEngineering(String(init.body));
		}
		if (input === EDIT_CARD_PATH && init?.method === 'POST')
			return host.editCard(String(init.body));
		if (input === EDIT_BOARD_PATH && init?.method === 'POST') {
			return host.editBoard(String(init.body));
		}
		if (input === UNDO_PATH && init?.method === 'POST') return host.undo();
		if (input === VISION_PATH && init?.method === 'POST') return host.createBoard();
		if (input === MAP_PATH) return pageResponse(site, () => storyMapPage(site, host.undoLabel()));
		if (input === VISION_PATH) return pageResponse(site, () => visionPage(site, host.undoLabel()));
		if (input === ENGINEERING_PATH) {
			return pageResponse(site, () => engineeringPage(site, host.undoLabel()));
		}
		if (input === BOARD_PATH) return boardResponse(site.files);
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
	showPage(storyMapPage(site), site);
}

export function showEngineeringMap(site: Site): void {
	showPage(engineeringPage(site), site);
}

export function showVisionPage(site: Site): void {
	showPage(visionPage(site), site);
}
