// Shows the tool pages in the browser alone, from files held in memory.

import { SERVER_ERROR } from '../page/httpStatus.ts';
import { errorText } from '../errorText.ts';
import { type FileStore, memoryFileStore } from '../files/fileStore.ts';
import { productFoldersOf } from '../files/productFolders.ts';
import { changeHistory, isChangeRoute } from '../hosts/changeHistory.ts';
import { statusOf } from '../page/changeRefused.ts';
import { HTML, type HostState, answerTo, drawPage } from '../hosts/readRoutes.ts';
import { UNDO_PATH } from '../page/routes.ts';
import { startSidebar } from '../page/client/sidebar.ts';
import { sourceHtml } from '../page/layout.ts';
import { VISION_PATH } from '../page/tools.ts';
import { BOARD_FILE, createBoard } from '../vision/board.ts';
import { version } from '../../package.json';

export const PRODUCT = productFoldersOf('');
export const {
	backlogDir: BACKLOG_DIR,
	visionDir: VISION_DIR,
	engineeringDir: ENGINEERING_DIR,
	diagramsDir: DIAGRAMS_DIR
} = PRODUCT;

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
	page.querySelectorAll('script').forEach((script) => {
		script.remove();
	});
	document.head.append(...page.head.querySelectorAll('style'));
	document.body.replaceChildren(...page.body.childNodes);
	startSidebar();
}

export function editableHost(files: FileStore, saved: () => void | Promise<void>): PageHost {
	const history = changeHistory(PRODUCT, files);
	const respond = async (change: () => string[]): Promise<Response> => {
		try {
			const written = change();
			await saved();
			return Response.json({ written: written.length });
		} catch (error) {
			return new Response(errorText(error), { status: statusOf(error) });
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

function hostState({ imageUrls }: Site, undoLabel: string | null = null): HostState {
	const diagramImageHref = (name: string) => imageUrls[`${DIAGRAMS_DIR}/${name}`] ?? '';
	return { version, undoLabel, diagramImageHref };
}

function readResponse(path: string, site: Site, host: PageHost): Response | null {
	try {
		const answer = answerTo(path, PRODUCT, site.files, hostState(site, host.undoLabel()));
		if (!answer) return null;
		const { status, contentType, body } = answer;
		const shown = contentType === HTML ? parsePage(body, site).documentElement.outerHTML : body;
		return new Response(shown, { status, headers: { 'content-type': contentType } });
	} catch (error) {
		return new Response(errorText(error), { status: SERVER_ERROR });
	}
}

export type Redraw = () => void;

export function serveFromMemory(site: Site, host: PageHost): Redraw {
	const networkFetch = window.fetch.bind(window);
	window.fetch = async (input, init) => {
		if (init?.method === 'POST' && typeof input === 'string') {
			const body = typeof init.body === 'string' ? init.body : '';
			if (isChangeRoute(input)) return host.change(input, body);
			if (input === UNDO_PATH) return host.undo();
			if (input === VISION_PATH) return host.createBoard();
		}
		const response = typeof input === 'string' ? readResponse(input, site, host) : null;
		return response ?? networkFetch(input, init);
	};
	const changeListeners: (() => void)[] = [];
	window.EventSource = class {
		addEventListener(_type: string, listener: () => void): void {
			changeListeners.push(listener);
		}
	} as unknown as typeof EventSource;
	return () => {
		changeListeners.forEach((listener) => {
			listener();
		});
	};
}

export function showPageAt(path: string, site: Site): void {
	showPage(drawPage(path, PRODUCT, site.files, hostState(site)), site);
}
