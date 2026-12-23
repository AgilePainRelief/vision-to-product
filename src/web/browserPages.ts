// Shows the tool pages in the browser alone, from files held in memory.

import { NOT_FOUND, SERVER_ERROR } from '../map/httpStatus.ts';
import { idOf } from '../backlog/cards.ts';
import { type FileStore, memoryFileStore } from '../backlog/fileStore.ts';
import { BACKLOG_DIR_NAME } from '../backlog/folderNames.ts';
import { changeHistory, isChangeRoute } from '../map/changeHistory.ts';
import { statusOf } from '../map/changeRefused.ts';
import { renderPage } from '../map/render.ts';
import { BOARD_PATH, CARD_PATH, UNDO_PATH } from '../map/routes.ts';
import { startSidebar } from '../page/client/sidebar.ts';
import { sourceHtml } from '../page/layout.ts';
import {
	DIAGRAMS_PATH,
	ENGINEERING_PATH,
	LIST_PATH,
	MAP_PATH,
	VISION_PATH
} from '../page/tools.ts';
import { renderListPage } from '../list/renderListPage.ts';
import { diagramsDirOf, readDiagrams } from '../diagrams/diagrams.ts';
import { renderDiagramsPage } from '../diagrams/renderDiagramsPage.ts';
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
export const DIAGRAMS_DIR = diagramsDirOf(BACKLOG_DIR);

export interface Site {
	files: FileStore;
	pageHrefs: Record<string, string>;
	/** The address of each image, by its path from the product folder. */
	imageUrls: Record<string, string>;
}

export interface PageHost {
	change(route: string, body: string): Response | Promise<Response>;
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
	const sidebar = document.querySelector('.sidebar');
	sidebar?.insertAdjacentHTML('afterbegin', sourceHtml(name, note));
	action.classList.add('source-action');
	sidebar?.querySelector('.source-text')?.append(action);
}

export function byProductPath(
	globbed: Record<string, string>,
	prefix: string
): Record<string, string> {
	return Object.fromEntries(
		Object.entries(globbed).map(([path, value]) => [path.slice(prefix.length), value])
	);
}

export function siteFiles(
	files: Map<string, string>,
	imageUrls: Record<string, string>
): FileStore {
	for (const path of Object.keys(imageUrls)) files.set(path, '');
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
		const url = site.imageUrls[`${VISION_DIR}/${name}`];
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
		change: (route, body) => respond(() => history.change(route, JSON.parse(body))),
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

function listPage({ files }: Site, undoLabel: string | null = null): string {
	const { storyMap } = readStoryMap(BACKLOG_DIR, files);
	return renderListPage(storyMap, version, { undoLabel });
}

function engineeringPage({ files }: Site, undoLabel: string | null = null): string {
	return renderEngineeringPage(readEngineeringMap(BACKLOG_DIR, files), version, { undoLabel });
}

function visionPage({ files }: Site, undoLabel: string | null = null): string {
	const board = readBoard(VISION_DIR, files);
	const boxes = readBoxes(VISION_DIR, files);
	return renderVisionPage(board, boxes, VISION_DIR, version, { undoLabel });
}

function diagramsPage({ files, imageUrls }: Site): string {
	const imageHref = (name: string) => imageUrls[`${DIAGRAMS_DIR}/${name}`] ?? '';
	return renderDiagramsPage(readDiagrams(DIAGRAMS_DIR, files, imageHref), DIAGRAMS_DIR, version);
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

export type Redraw = () => void;

export function serveFromMemory(site: Site, host: PageHost): Redraw {
	const networkFetch = window.fetch.bind(window);
	window.fetch = async (input, init) => {
		if (init?.method === 'POST' && typeof input === 'string') {
			if (isChangeRoute(input)) return host.change(input, String(init.body));
			if (input === UNDO_PATH) return host.undo();
			if (input === VISION_PATH) return host.createBoard();
		}
		if (input === MAP_PATH) return pageResponse(site, () => storyMapPage(site, host.undoLabel()));
		if (input === LIST_PATH) return pageResponse(site, () => listPage(site, host.undoLabel()));
		if (input === VISION_PATH) return pageResponse(site, () => visionPage(site, host.undoLabel()));
		if (input === ENGINEERING_PATH) {
			return pageResponse(site, () => engineeringPage(site, host.undoLabel()));
		}
		if (input === DIAGRAMS_PATH) return pageResponse(site, () => diagramsPage(site));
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

export function showBacklogList(site: Site): void {
	showPage(listPage(site), site);
}

export function showEngineeringMap(site: Site): void {
	showPage(engineeringPage(site), site);
}

export function showVisionPage(site: Site): void {
	showPage(visionPage(site), site);
}

export function showDiagrams(site: Site): void {
	showPage(diagramsPage(site), site);
}
