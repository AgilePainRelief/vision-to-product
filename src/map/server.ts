// Serves the tool pages on localhost, and tells them when a file changes.

import {
	FORBIDDEN,
	METHOD_NOT_ALLOWED,
	NOT_FOUND,
	OK,
	SERVER_ERROR,
	TOO_LARGE
} from './httpStatus.ts';
import { type FSWatcher, existsSync, readFileSync, readdirSync, statSync, watch } from 'node:fs';
import { type IncomingMessage, type Server, type ServerResponse, createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { basename, dirname, join, resolve } from 'node:path';
import { idOf } from '../backlog/cards.ts';
import { BACKLOG_DIR_NAME } from '../backlog/folderNames.ts';
import { diskFileStore } from '../backlog/diskFileStore.ts';
import { MAP_SERVER_HOST, MAP_SERVER_PORT } from '../links.ts';
import { type ChangeHistory, changeHistory, doneLabel, isChangeRoute } from './changeHistory.ts';
import { ChangeRefused, statusOf } from './changeRefused.ts';
import {
	BOARD_PATH,
	CARD_PATH,
	CHOOSE_PRODUCT_PATH,
	EVENTS_PATH,
	OPEN_PRODUCT_PATH,
	RECENT_PRODUCTS_PATH,
	UNDO_PATH
} from './routes.ts';
import {
	productDirOf,
	productNameOf,
	readRecentProducts,
	rememberProduct
} from './recentProducts.ts';
import {
	BOARD_FILE,
	createBoard,
	boardForEditing,
	readBoard,
	visionDirOf,
	visionStatement
} from '../vision/board.ts';
import { isPhotoName, readBoxes } from '../vision/box.ts';
import { VISION_SCRIPT_PATH, renderVisionPage } from '../vision/renderVisionPage.ts';
import { CLIENT_SCRIPT_PATH, renderPage } from './render.ts';
import { type PageSource, SIDEBAR_SCRIPT_PATH } from '../page/layout.ts';
import {
	DIAGRAMS_PATH,
	ENGINEERING_PATH,
	LIST_PATH,
	MAP_PATH,
	VISION_PATH
} from '../page/tools.ts';
import { LIST_SCRIPT_PATH, renderListPage } from '../list/renderListPage.ts';
import { diagramImagesUnder, diagramsDirOf, readDiagrams } from '../diagrams/diagrams.ts';
import { DIAGRAMS_SCRIPT_FOLDER, renderDiagramsPage } from '../diagrams/renderDiagramsPage.ts';
import { engineeringDirOf, readEveryCard } from '../engineering/engineeringCards.ts';
import { readEngineeringMap } from '../engineering/engineeringMap.ts';
import {
	ENGINEERING_SCRIPT_PATH,
	renderEngineeringPage
} from '../engineering/renderEngineeringPage.ts';
import { cardView } from './cardView.ts';
import { readStoryMap } from './storyMap.ts';
import { VERSION } from '../version.ts';
import { SETTINGS_FILE, readSettings, settingsPathOf, toSettings } from '../settings/settings.ts';

const MAX_BODY_BYTES = 1_000_000;
const CHANGE_DELAY_MS = 150;
const CLIENT_SCRIPT = join(import.meta.dirname, 'client', 'mapClient.js');
const LIST_SCRIPT = join(import.meta.dirname, '..', 'list', 'client', 'listClient.js');
const SIDEBAR_SCRIPT = join(import.meta.dirname, '..', 'page', 'client', 'sidebar.js');
const VISION_SCRIPT = join(import.meta.dirname, '..', 'vision', 'client', 'visionClient.js');
const ENGINEERING_SCRIPT = join(
	import.meta.dirname,
	'..',
	'engineering',
	'client',
	'engineeringClient.js'
);
// Mermaid is in this folder too, in files of its own that the script loads when it needs them.
const DIAGRAMS_SCRIPTS = join(import.meta.dirname, '..', 'diagrams', 'client');
const IMAGE_CONTENT_TYPES: Record<string, string> = {
	svg: 'image/svg+xml',
	png: 'image/png',
	jpg: 'image/jpeg',
	jpeg: 'image/jpeg',
	gif: 'image/gif',
	webp: 'image/webp'
};

export interface MapServerOptions {
	backlogDir: string;
	host?: string;
	port?: number;
	fixHint?: string;
	recentProductsFile?: string;
	chooseFolder?: () => Promise<string | undefined>;
}

export interface MapServer extends Server {
	openProduct(folder: string): void;
}

interface OpenProduct {
	productDir: string;
	backlogDir: string;
	visionDir: string;
	engineeringDir: string;
	diagramsDir: string;
	history: ChangeHistory;
	watchFolders(): void;
	close(): void;
}

function send(response: ServerResponse, status: number, contentType: string, body: string): void {
	response.writeHead(status, { 'content-type': `${contentType}; charset=utf-8` });
	response.end(body);
}

function sendError(response: ServerResponse, error: unknown): void {
	const message = error instanceof Error ? error.message : String(error);
	send(response, statusOf(error), 'text/plain', message);
}

function sendImage(response: ServerResponse, path: string): void {
	const extension = path.slice(path.lastIndexOf('.') + 1).toLowerCase();
	response.writeHead(OK, {
		'content-type': IMAGE_CONTENT_TYPES[extension] ?? 'application/octet-stream',
		'x-content-type-options': 'nosniff',
		// Stops a script inside an SVG, which could otherwise change cards from this origin.
		'content-security-policy': 'sandbox'
	});
	response.end(readFileSync(path));
}

function readBody(request: IncomingMessage): Promise<string> {
	return new Promise((resolve, reject) => {
		let body = '';
		request.on('data', (chunk: Buffer) => {
			body += chunk.toString('utf8');
			if (body.length > MAX_BODY_BYTES) reject(new ChangeRefused('Request too large', TOO_LARGE));
		});
		request.on('end', () => resolve(body));
		request.on('error', reject);
	});
}

function openProductFolders(backlogDir: string, announceChange: () => void): OpenProduct {
	const productDir = resolve(dirname(settingsPathOf(backlogDir)));
	const visionDir = visionDirOf(backlogDir);
	const engineeringDir = engineeringDirOf(backlogDir);
	const diagramsDir = diagramsDirOf(backlogDir);
	const watchedInProductDir = [
		SETTINGS_FILE,
		basename(backlogDir),
		basename(visionDir),
		basename(engineeringDir),
		basename(diagramsDir)
	];
	const watchers = new Map<string, FSWatcher>();
	const watchIfPresent = (dir: string): void => {
		if (watchers.has(dir) || !existsSync(dir)) return;
		watchers.set(dir, watch(dir, { recursive: true }, announceChange));
	};
	// Watches the folder, not the file: an editor that saves by replacing a file ends a watch on it.
	const watchFolders = (): void => {
		watchIfPresent(backlogDir);
		watchIfPresent(visionDir);
		watchIfPresent(engineeringDir);
		watchIfPresent(diagramsDir);
		if (watchers.has(productDir) || !existsSync(productDir)) return;
		const onChange = (_event: string, name: string | null): void => {
			if (name !== null && !watchedInProductDir.includes(name)) return;
			watchFolders();
			announceChange();
		};
		watchers.set(productDir, watch(productDir, onChange));
	};
	watchFolders();
	return {
		productDir,
		backlogDir,
		visionDir,
		engineeringDir,
		diagramsDir,
		history: changeHistory(backlogDir, diskFileStore),
		watchFolders,
		close: () => watchers.forEach((watcher) => watcher.close())
	};
}

export function startMapServer(options: MapServerOptions): MapServer {
	const {
		host = MAP_SERVER_HOST,
		port = MAP_SERVER_PORT,
		recentProductsFile,
		chooseFolder
	} = options;
	const listeners = new Set<ServerResponse>();

	let changeTimer: NodeJS.Timeout | undefined;
	const announceChange = (): void => {
		clearTimeout(changeTimer);
		changeTimer = setTimeout(() => {
			for (const listener of listeners) listener.write('data: changed\n\n');
		}, CHANGE_DELAY_MS);
	};
	let product = openProductFolders(options.backlogDir, announceChange);
	if (recentProductsFile && existsSync(product.productDir)) {
		rememberProduct(recentProductsFile, product.productDir);
	}

	function openProduct(folder: string): void {
		const productDir = productDirOf(folder);
		product.close();
		product = openProductFolders(join(productDir, BACKLOG_DIR_NAME), announceChange);
		if (recentProductsFile) rememberProduct(recentProductsFile, productDir);
		console.log(`Opened: ${productDir}`);
		announceChange();
	}

	function pageSource(): PageSource {
		return {
			name: productNameOf(product.productDir),
			canOpenAnother: recentProductsFile !== undefined
		};
	}

	// A JSON content type forces a CORS preflight, which this server never answers.
	function isSameOriginJson(request: IncomingMessage): boolean {
		const { port: listeningPort } = server.address() as AddressInfo;
		const allowedOrigins = [`http://${host}:${listeningPort}`, `http://localhost:${listeningPort}`];
		const isSameOrigin = allowedOrigins.includes(request.headers.origin ?? '');
		return isSameOrigin && request.headers['content-type'] === 'application/json';
	}

	async function handleChange(
		request: IncomingMessage,
		response: ServerResponse,
		change: (body: unknown) => string[],
		label: string
	): Promise<void> {
		if (!isSameOriginJson(request)) return send(response, FORBIDDEN, 'text/plain', 'Forbidden');
		try {
			const written = change(JSON.parse(await readBody(request)));
			console.log(`${label}: ${written.join(', ') || 'nothing changed'}`);
			send(response, OK, 'application/json', JSON.stringify({ written: written.length }));
		} catch (error) {
			sendError(response, error);
		}
	}

	async function handleProductChange(
		request: IncomingMessage,
		response: ServerResponse,
		change: (body: unknown) => Promise<boolean>
	): Promise<void> {
		if (!isSameOriginJson(request)) return send(response, FORBIDDEN, 'text/plain', 'Forbidden');
		try {
			const opened = await change(JSON.parse(await readBody(request)));
			send(response, OK, 'application/json', JSON.stringify({ opened }));
		} catch (error) {
			sendError(response, error);
		}
	}

	function recentProducts() {
		if (!recentProductsFile) return [];
		return readRecentProducts(recentProductsFile).filter(
			(recent) => recent.folder !== product.productDir
		);
	}

	async function openRecentProduct(body: unknown): Promise<boolean> {
		const { folder } = body as { folder?: unknown };
		const known = recentProducts().find((recent) => recent.folder === folder && recent.found);
		if (!known) throw new ChangeRefused(`${String(folder)} is not a recent product`);
		openProduct(known.folder);
		return true;
	}

	async function openChosenFolder(): Promise<boolean> {
		const folder = await chooseFolder?.();
		if (folder) openProduct(folder);
		return folder !== undefined;
	}

	function handleRecentProducts(response: ServerResponse): void {
		const canChoose = chooseFolder !== undefined;
		send(
			response,
			OK,
			'application/json',
			JSON.stringify({ products: recentProducts(), canChoose })
		);
	}

	function handleEvents(request: IncomingMessage, response: ServerResponse): void {
		response.writeHead(OK, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
		response.flushHeaders();
		listeners.add(response);
		request.on('close', () => listeners.delete(response));
	}

	function handleCard(response: ServerResponse, id: string): void {
		const cards = readEveryCard(product.backlogDir, diskFileStore);
		const card = cards.find((candidate) => idOf(candidate.path) === id);
		if (!card) return send(response, NOT_FOUND, 'text/plain', `No card "${id}"`);
		const settings = toSettings(readSettings(product.backlogDir, diskFileStore));
		const view = cardView(card, cards, settings, diskFileStore.read(card.path));
		send(response, OK, 'application/json', JSON.stringify(view));
	}

	function handlePage(response: ServerResponse): void {
		product.watchFolders();
		const { storyMap, items } = readStoryMap(product.backlogDir, diskFileStore);
		const vision = visionStatement(readBoard(product.visionDir, diskFileStore));
		const undoLabel = product.history.undoLabel();
		const page = renderPage(storyMap, items, VERSION, { vision, undoLabel, source: pageSource() });
		send(response, OK, 'text/html', page);
	}

	function handleList(response: ServerResponse): void {
		product.watchFolders();
		const { storyMap } = readStoryMap(product.backlogDir, diskFileStore);
		const undoLabel = product.history.undoLabel();
		const page = renderListPage(storyMap, VERSION, { undoLabel, source: pageSource() });
		send(response, OK, 'text/html', page);
	}

	function handleEngineering(response: ServerResponse): void {
		product.watchFolders();
		const map = readEngineeringMap(product.backlogDir, diskFileStore);
		const undoLabel = product.history.undoLabel();
		const page = renderEngineeringPage(map, VERSION, { undoLabel, source: pageSource() });
		send(response, OK, 'text/html', page);
	}

	function handleCreateBoard(request: IncomingMessage, response: ServerResponse): void {
		if (!isSameOriginJson(request)) return send(response, FORBIDDEN, 'text/plain', 'Forbidden');
		createBoard(product.visionDir, diskFileStore);
		product.watchFolders();
		console.log(`Created: ${join(product.visionDir, BOARD_FILE)}`);
		send(response, OK, 'application/json', '{}');
	}

	function handleVision(response: ServerResponse): void {
		const { visionDir } = product;
		const board = readBoard(visionDir, diskFileStore);
		const boxes = readBoxes(visionDir, diskFileStore);
		const undoLabel = product.history.undoLabel();
		const page = renderVisionPage(board, boxes, visionDir, VERSION, {
			undoLabel,
			source: pageSource()
		});
		send(response, OK, 'text/html', page);
	}

	function handleBoard(response: ServerResponse): void {
		const board = readBoard(product.visionDir, diskFileStore);
		if (!board) return send(response, NOT_FOUND, 'text/plain', 'There is no vision board');
		const view = boardForEditing(board, diskFileStore.read(board.path));
		send(response, OK, 'application/json', JSON.stringify(view));
	}

	function handlePhoto(response: ServerResponse, name: string): void {
		const path = join(product.visionDir, name);
		if (!isPhotoName(name) || !existsSync(path))
			return send(response, NOT_FOUND, 'text/plain', 'Not found');
		sendImage(response, path);
	}

	// The time of the last change is in the address, so the browser fetches a changed image again.
	function diagramImageHref(name: string): string {
		const { mtimeMs } = statSync(join(product.diagramsDir, name));
		return `${DIAGRAMS_PATH}/${encodeURIComponent(name)}?changed=${mtimeMs}`;
	}

	function handleDiagrams(response: ServerResponse): void {
		product.watchFolders();
		const { diagramsDir } = product;
		const diagrams = readDiagrams(diagramsDir, diskFileStore, diagramImageHref);
		const page = renderDiagramsPage(diagrams, diagramsDir, VERSION, pageSource());
		send(response, OK, 'text/html', page);
	}

	function handleDiagramImage(response: ServerResponse, name: string): void {
		if (!diagramImagesUnder(product.diagramsDir, diskFileStore).includes(name))
			return send(response, NOT_FOUND, 'text/plain', 'Not found');
		sendImage(response, join(product.diagramsDir, name));
	}

	function handleDiagramsScript(response: ServerResponse, name: string): void {
		if (!name.endsWith('.js') || !readdirSync(DIAGRAMS_SCRIPTS).includes(name))
			return send(response, NOT_FOUND, 'text/plain', 'Not found');
		send(response, OK, 'text/javascript', readFileSync(join(DIAGRAMS_SCRIPTS, name), 'utf8'));
	}

	const handleRequest = (request: IncomingMessage, response: ServerResponse): void => {
		const { pathname } = new URL(request.url ?? '/', `http://${host}`);
		try {
			if (request.method === 'POST' && isChangeRoute(pathname)) {
				const change = (body: unknown) => product.history.change(pathname, body);
				void handleChange(request, response, change, doneLabel(pathname));
				return;
			}
			if (request.method === 'POST' && pathname === UNDO_PATH) {
				void handleChange(request, response, () => product.history.undo(), 'Undone');
				return;
			}
			if (request.method === 'POST' && pathname === VISION_PATH) {
				return handleCreateBoard(request, response);
			}
			if (request.method === 'POST' && pathname === OPEN_PRODUCT_PATH) {
				void handleProductChange(request, response, openRecentProduct);
				return;
			}
			if (request.method === 'POST' && pathname === CHOOSE_PRODUCT_PATH) {
				void handleProductChange(request, response, openChosenFolder);
				return;
			}
			if (request.method !== 'GET')
				return send(response, METHOD_NOT_ALLOWED, 'text/plain', 'Method not allowed');
			if (pathname === MAP_PATH) return handlePage(response);
			if (pathname === LIST_PATH) return handleList(response);
			if (pathname === VISION_PATH) return handleVision(response);
			if (pathname === ENGINEERING_PATH) return handleEngineering(response);
			if (pathname === DIAGRAMS_PATH) return handleDiagrams(response);
			if (pathname.startsWith(`${VISION_PATH}/`)) {
				return handlePhoto(response, decodeURIComponent(pathname.slice(VISION_PATH.length + 1)));
			}
			if (pathname.startsWith(`${DIAGRAMS_PATH}/`)) {
				const name = decodeURIComponent(pathname.slice(DIAGRAMS_PATH.length + 1));
				return handleDiagramImage(response, name);
			}
			if (pathname.startsWith(DIAGRAMS_SCRIPT_FOLDER)) {
				return handleDiagramsScript(response, pathname.slice(DIAGRAMS_SCRIPT_FOLDER.length));
			}
			if (pathname === CLIENT_SCRIPT_PATH) {
				return send(response, OK, 'text/javascript', readFileSync(CLIENT_SCRIPT, 'utf8'));
			}
			if (pathname === LIST_SCRIPT_PATH) {
				return send(response, OK, 'text/javascript', readFileSync(LIST_SCRIPT, 'utf8'));
			}
			if (pathname === SIDEBAR_SCRIPT_PATH) {
				return send(response, OK, 'text/javascript', readFileSync(SIDEBAR_SCRIPT, 'utf8'));
			}
			if (pathname === VISION_SCRIPT_PATH) {
				return send(response, OK, 'text/javascript', readFileSync(VISION_SCRIPT, 'utf8'));
			}
			if (pathname === ENGINEERING_SCRIPT_PATH) {
				return send(response, OK, 'text/javascript', readFileSync(ENGINEERING_SCRIPT, 'utf8'));
			}
			if (pathname === EVENTS_PATH) return handleEvents(request, response);
			if (pathname === BOARD_PATH) return handleBoard(response);
			if (pathname === RECENT_PRODUCTS_PATH) return handleRecentProducts(response);
			if (pathname.startsWith(CARD_PATH)) {
				return handleCard(response, decodeURIComponent(pathname.slice(CARD_PATH.length)));
			}
			send(response, NOT_FOUND, 'text/plain', 'Not found');
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			console.error(`Story map: ${message}`);
			send(response, SERVER_ERROR, 'text/plain', `${message}\n${options.fixHint ?? ''}`);
		}
	};

	const server = Object.assign(createServer(handleRequest), { openProduct });
	server.on('close', () => product.close());
	server.listen(port, host);
	return server;
}
