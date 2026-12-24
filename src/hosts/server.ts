// Serves the tool pages on localhost, and tells them when a file changes.

import {
	FORBIDDEN,
	METHOD_NOT_ALLOWED,
	NOT_FOUND,
	OK,
	SERVER_ERROR,
	TOO_LARGE
} from '../page/httpStatus.ts';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { type IncomingMessage, type Server, type ServerResponse, createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { diskFileStore } from '../files/diskFileStore.ts';
import { MAP_SERVER_HOST, MAP_SERVER_PORT } from '../links.ts';
import { doneLabel, isChangeRoute } from './changeHistory.ts';
import { ChangeRefused, statusOf } from '../page/changeRefused.ts';
import { type OpenProduct, type ProductSwitch, productSwitch } from './openProduct.ts';
import { type HostState, answerTo, isPageRoute } from './readRoutes.ts';
import {
	CHOOSE_PRODUCT_PATH,
	EVENTS_PATH,
	OPEN_PRODUCT_PATH,
	RECENT_PRODUCTS_PATH,
	UNDO_PATH
} from '../page/routes.ts';
import { productNameOf } from './recentProducts.ts';
import { BOARD_FILE, createBoard } from '../vision/board.ts';
import { isPhotoName } from '../vision/productBox.ts';
import { VISION_SCRIPT_PATH } from '../vision/renderVisionPage.ts';
import { CLIENT_SCRIPT_PATH } from '../map/render.ts';
import { SIDEBAR_SCRIPT_PATH, STYLES_FOLDER_PATH } from '../page/layout.ts';
import { DIAGRAMS_PATH, VISION_PATH } from '../page/tools.ts';
import { LIST_SCRIPT_PATH } from '../list/renderListPage.ts';
import { diagramImagesUnder } from '../diagrams/diagrams.ts';
import { DIAGRAMS_SCRIPT_FOLDER } from '../diagrams/renderDiagramsPage.ts';
import { ENGINEERING_SCRIPT_PATH } from '../engineering/renderEngineeringPage.ts';
import { VERSION } from '../version.ts';
import { errorText } from '../errorText.ts';

const MAX_BODY_BYTES = 1_000_000;
const CHANGE_DELAY_MS = 150;
const SCRIPT_FILES = new Map([
	[CLIENT_SCRIPT_PATH, join(import.meta.dirname, '..', 'map', 'client', 'mapClient.js')],
	[LIST_SCRIPT_PATH, join(import.meta.dirname, '..', 'list', 'client', 'listClient.js')],
	[SIDEBAR_SCRIPT_PATH, join(import.meta.dirname, '..', 'page', 'client', 'sidebar.js')],
	[VISION_SCRIPT_PATH, join(import.meta.dirname, '..', 'vision', 'client', 'visionClient.js')],
	[
		ENGINEERING_SCRIPT_PATH,
		join(import.meta.dirname, '..', 'engineering', 'client', 'engineeringClient.js')
	]
]);
// Mermaid is in this folder too, in files of its own that the script loads when it needs them.
const DIAGRAMS_SCRIPTS = join(import.meta.dirname, '..', 'diagrams', 'client');
const SCRIPT_TYPE = '.js';
const STYLE_SHEETS = join(import.meta.dirname, '..', 'styles');
const STYLE_SHEET_TYPE = '.css';
const IMAGE_CONTENT_TYPES: Record<string, string> = {
	svg: 'image/svg+xml',
	png: 'image/png',
	jpg: 'image/jpeg',
	jpeg: 'image/jpeg',
	gif: 'image/gif',
	webp: 'image/webp'
};

export interface MapServerOptions {
	productDir: string;
	host?: string;
	port?: number;
	fixHint?: string;
	recentProductsFile?: string;
	chooseFolder?: () => Promise<string | undefined>;
}

export interface MapServer extends Server {
	openProduct(folder: string): void;
}

function send(response: ServerResponse, status: number, contentType: string, body: string): void {
	response.writeHead(status, { 'content-type': `${contentType}; charset=utf-8` });
	response.end(body);
}

function sendNotFound(response: ServerResponse): void {
	send(response, NOT_FOUND, 'text/plain', 'Not found');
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

function sendFile(response: ServerResponse, path: string): void {
	if (path.endsWith(SCRIPT_TYPE)) {
		send(response, OK, 'text/javascript', readFileSync(path, 'utf8'));
	} else if (path.endsWith(STYLE_SHEET_TYPE)) {
		send(response, OK, 'text/css', readFileSync(path, 'utf8'));
	} else {
		sendImage(response, path);
	}
}

function readBody(request: IncomingMessage): Promise<string> {
	return new Promise((resolve, reject) => {
		let body = '';
		request.on('data', (chunk: Buffer) => {
			body += chunk.toString('utf8');
			if (body.length > MAX_BODY_BYTES) reject(new ChangeRefused('Request too large', TOO_LARGE));
		});
		request.on('end', () => {
			resolve(body);
		});
		request.on('error', reject);
	});
}

interface ChangeEvents {
	announce: () => void;
	listen: (request: IncomingMessage, response: ServerResponse) => void;
}

function changeEvents(): ChangeEvents {
	const listeners = new Set<ServerResponse>();
	let changeTimer: NodeJS.Timeout | undefined;
	return {
		announce: () => {
			clearTimeout(changeTimer);
			changeTimer = setTimeout(() => {
				for (const listener of listeners) listener.write('data: changed\n\n');
			}, CHANGE_DELAY_MS);
		},
		listen: (request, response) => {
			response.writeHead(OK, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
			response.flushHeaders();
			listeners.add(response);
			request.on('close', () => listeners.delete(response));
		}
	};
}

/** Makes a change from the body of a request, and returns the answer to send as JSON. */
type Change = (body: unknown) => object | Promise<object>;

function changeFiles(label: string, change: (body: unknown) => string[]): Change {
	return (body) => {
		const written = change(body);
		console.log(`${label}: ${written.join(', ') || 'nothing changed'}`);
		return { written: written.length };
	};
}

function changeAt(
	pathname: string,
	products: ProductSwitch,
	chooseFolder: MapServerOptions['chooseFolder']
): Change | undefined {
	const product = products.current();
	if (isChangeRoute(pathname)) {
		return changeFiles(doneLabel(pathname), (body) => product.history.change(pathname, body));
	}
	const changes: Record<string, Change> = {
		[UNDO_PATH]: changeFiles('Undone', () => product.history.undo()),
		[VISION_PATH]: () => {
			createBoard(product.visionDir, diskFileStore);
			product.watchFolders();
			console.log(`Created: ${join(product.visionDir, BOARD_FILE)}`);
			return {};
		},
		[OPEN_PRODUCT_PATH]: (body) => {
			products.openRecent((body as { folder?: unknown }).folder);
			return { opened: true };
		},
		[CHOOSE_PRODUCT_PATH]: async () => {
			const folder = await chooseFolder?.();
			if (folder) products.open(folder);
			return { opened: folder !== undefined };
		}
	};
	return Object.hasOwn(changes, pathname) ? changes[pathname] : undefined;
}

// A JSON content type forces a CORS preflight, which this server never answers.
function isSameOriginJson(request: IncomingMessage, allowedOrigins: string[]): boolean {
	const isSameOrigin = allowedOrigins.includes(request.headers.origin ?? '');
	return isSameOrigin && request.headers['content-type'] === 'application/json';
}

async function handleChange(
	request: IncomingMessage,
	response: ServerResponse,
	change: Change | undefined,
	allowedOrigins: string[]
): Promise<void> {
	if (!change) {
		send(response, METHOD_NOT_ALLOWED, 'text/plain', 'Method not allowed');
		return;
	}
	if (!isSameOriginJson(request, allowedOrigins)) {
		send(response, FORBIDDEN, 'text/plain', 'Forbidden');
		return;
	}
	try {
		const body = await readBody(request);
		const answer = await change(body === '' ? undefined : JSON.parse(body));
		send(response, OK, 'application/json', JSON.stringify(answer));
	} catch (error) {
		send(response, statusOf(error), 'text/plain', errorText(error));
	}
}

function handleRead(
	response: ServerResponse,
	pathname: string,
	product: OpenProduct,
	canOpenAnother: boolean
): boolean {
	if (isPageRoute(pathname)) product.watchFolders();
	const hostState: HostState = {
		version: VERSION,
		undoLabel: product.history.undoLabel(),
		source: { name: productNameOf(product.productDir), canOpenAnother },
		// The time of the last change is in the address, so the browser fetches a changed image again.
		diagramImageHref: (name) => {
			const { mtimeMs } = statSync(join(product.diagramsDir, name));
			return `${DIAGRAMS_PATH}/${encodeURIComponent(name)}?changed=${mtimeMs}`;
		}
	};
	const answer = answerTo(pathname, product, diskFileStore, hostState);
	if (answer) send(response, answer.status, answer.contentType, answer.body);
	return answer !== null;
}

type FindFile = (name: string, product: OpenProduct) => string | null;

function findPhoto(name: string, { visionDir }: OpenProduct): string | null {
	const path = join(visionDir, name);
	return isPhotoName(name) && existsSync(path) ? path : null;
}

function findDiagramImage(name: string, { diagramsDir }: OpenProduct): string | null {
	const isInFolder = diagramImagesUnder(diagramsDir, diskFileStore).includes(name);
	return isInFolder ? join(diagramsDir, name) : null;
}

function findDiagramsScript(name: string): string | null {
	const isScript = name.endsWith(SCRIPT_TYPE) && readdirSync(DIAGRAMS_SCRIPTS).includes(name);
	return isScript ? join(DIAGRAMS_SCRIPTS, name) : null;
}

function findStyleSheet(name: string): string | null {
	const isSheet = name.endsWith(STYLE_SHEET_TYPE) && readdirSync(STYLE_SHEETS).includes(name);
	return isSheet ? join(STYLE_SHEETS, name) : null;
}

const FILE_FOLDERS: [prefix: string, findFile: FindFile][] = [
	[STYLES_FOLDER_PATH, findStyleSheet],
	[`${VISION_PATH}/`, findPhoto],
	[`${DIAGRAMS_PATH}/`, findDiagramImage],
	[DIAGRAMS_SCRIPT_FOLDER, findDiagramsScript]
];

function handleFile(response: ServerResponse, pathname: string, product: OpenProduct): boolean {
	const script = SCRIPT_FILES.get(pathname);
	if (script) {
		sendFile(response, script);
		return true;
	}
	const folder = FILE_FOLDERS.find(([prefix]) => pathname.startsWith(prefix));
	if (!folder) return false;
	const [prefix, findFile] = folder;
	const path = findFile(decodeURIComponent(pathname.slice(prefix.length)), product);
	if (path) sendFile(response, path);
	else sendNotFound(response);
	return true;
}

export function startMapServer(options: MapServerOptions): MapServer {
	const { host = MAP_SERVER_HOST, port = MAP_SERVER_PORT, recentProductsFile } = options;
	const { chooseFolder, fixHint = '' } = options;
	const events = changeEvents();
	const products = productSwitch(options.productDir, recentProductsFile, events.announce);
	const canOpenAnother = recentProductsFile !== undefined;

	const allowedOrigins = (): string[] => {
		const { port: listeningPort } = server.address() as AddressInfo;
		return [`http://${host}:${listeningPort}`, `http://localhost:${listeningPort}`];
	};

	const handleGet = (request: IncomingMessage, response: ServerResponse, pathname: string) => {
		const product = products.current();
		if (handleRead(response, pathname, product, canOpenAnother)) return;
		if (handleFile(response, pathname, product)) return;
		if (pathname === EVENTS_PATH) {
			events.listen(request, response);
		} else if (pathname === RECENT_PRODUCTS_PATH) {
			const recent = { products: products.otherRecentProducts(), canChoose: !!chooseFolder };
			send(response, OK, 'application/json', JSON.stringify(recent));
		} else {
			sendNotFound(response);
		}
	};

	const handleRequest = (request: IncomingMessage, response: ServerResponse): void => {
		const { pathname } = new URL(request.url ?? '/', `http://${host}`);
		try {
			if (request.method === 'GET') {
				handleGet(request, response, pathname);
			} else {
				const change =
					request.method === 'POST' ? changeAt(pathname, products, chooseFolder) : undefined;
				void handleChange(request, response, change, allowedOrigins());
			}
		} catch (error) {
			const message = errorText(error);
			console.error(`Story map: ${message}`);
			send(response, SERVER_ERROR, 'text/plain', `${message}\n${fixHint}`);
		}
	};

	const server = Object.assign(createServer(handleRequest), { openProduct: products.open });
	server.on('close', products.close);
	server.listen(port, host);
	return server;
}
