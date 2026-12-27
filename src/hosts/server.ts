// Serves the tool pages on localhost, and tells them when a file changes.

import { FORBIDDEN, METHOD_NOT_ALLOWED, OK, SERVER_ERROR, TOO_LARGE } from '../page/httpStatus.ts';
import { statSync } from 'node:fs';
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
import { handleFile, send, sendNotFound } from './serveFiles.ts';
import { DIAGRAMS_PATH } from '../page/tools.ts';
import { VERSION } from '../version.ts';
import { errorText } from '../errorText.ts';

const MAX_BODY_BYTES = 1_000_000;
const CHANGE_DELAY_MS = 150;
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
		return changeFiles(doneLabel(pathname), (body) => {
			const written = product.history.change(pathname, body);
			product.watchFolders();
			return written;
		});
	}
	const changes: Record<string, Change> = {
		[UNDO_PATH]: changeFiles('Undone', () => product.history.undo()),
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

interface GetState {
	products: ProductSwitch;
	events: ChangeEvents;
	canOpenAnother: boolean;
	canChoose: boolean;
}

function handleGet(
	request: IncomingMessage,
	response: ServerResponse,
	pathname: string,
	{ products, events, canOpenAnother, canChoose }: GetState
): void {
	const product = products.current();
	if (handleRead(response, pathname, product, canOpenAnother)) return;
	if (handleFile(response, pathname, product)) return;
	if (pathname === EVENTS_PATH) {
		events.listen(request, response);
	} else if (pathname === RECENT_PRODUCTS_PATH) {
		const recent = { products: products.otherRecentProducts(), canChoose };
		send(response, OK, 'application/json', JSON.stringify(recent));
	} else {
		sendNotFound(response);
	}
}

export function startMapServer(options: MapServerOptions): MapServer {
	const { host = MAP_SERVER_HOST, port = MAP_SERVER_PORT, recentProductsFile } = options;
	const { chooseFolder, fixHint = '' } = options;
	const events = changeEvents();
	const products = productSwitch(options.productDir, recentProductsFile, events.announce);
	const canOpenAnother = recentProductsFile !== undefined;

	const getState = { products, events, canOpenAnother, canChoose: !!chooseFolder };

	const allowedOrigins = (): string[] => {
		const { port: listeningPort } = server.address() as AddressInfo;
		return [`http://${host}:${listeningPort}`, `http://localhost:${listeningPort}`];
	};

	const handleRequest = (request: IncomingMessage, response: ServerResponse): void => {
		const { pathname } = new URL(request.url ?? '/', `http://${host}`);
		try {
			if (request.method === 'GET') {
				handleGet(request, response, pathname, getState);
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
