// Serves the story map, the engineering map and the vision page on localhost, and tells them when a file changes.
// A drag writes an item's type, parent, slice and rank; an edit writes a card's title and sections.

import {
	FORBIDDEN,
	METHOD_NOT_ALLOWED,
	NOT_FOUND,
	OK,
	SERVER_ERROR,
	TOO_LARGE
} from './httpStatus.ts';
import { type FSWatcher, existsSync, readFileSync, watch } from 'node:fs';
import { type IncomingMessage, type Server, type ServerResponse, createServer } from 'node:http';
import { basename, dirname, join } from 'node:path';
import { idOf } from '../backlog/cards.ts';
import { diskFileStore } from '../backlog/diskFileStore.ts';
import { LOCAL_MAP_HOST, LOCAL_MAP_PORT } from '../links.ts';
import { changeHistory } from './changeHistory.ts';
import { ChangeRefused, statusOf } from './changeRefused.ts';
import {
	BOARD_PATH,
	CARD_PATH,
	EDIT_BOARD_PATH,
	EDIT_CARD_PATH,
	EVENTS_PATH,
	ENGINEERING_MOVE_PATH,
	MOVE_PATH,
	UNDO_PATH
} from './routes.ts';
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
import { SIDEBAR_SCRIPT_PATH } from '../page/layout.ts';
import { ENGINEERING_PATH, MAP_PATH, VISION_PATH } from '../page/tools.ts';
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
const SIDEBAR_SCRIPT = join(import.meta.dirname, '..', 'page', 'client', 'sidebar.js');
const VISION_SCRIPT = join(import.meta.dirname, '..', 'vision', 'client', 'visionClient.js');
const ENGINEERING_SCRIPT = join(
	import.meta.dirname,
	'..',
	'engineering',
	'client',
	'engineeringClient.js'
);
const PHOTO_CONTENT_TYPES: Record<string, string> = {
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
}

function send(response: ServerResponse, status: number, contentType: string, body: string): void {
	response.writeHead(status, { 'content-type': `${contentType}; charset=utf-8` });
	response.end(body);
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

export function startMapServer(options: MapServerOptions): Server {
	const { backlogDir, host = LOCAL_MAP_HOST, port = LOCAL_MAP_PORT } = options;
	const allowedOrigins = [`http://${host}:${port}`, `http://localhost:${port}`];
	const visionDir = visionDirOf(backlogDir);
	const engineeringDir = engineeringDirOf(backlogDir);
	const listeners = new Set<ServerResponse>();
	const history = changeHistory(backlogDir, diskFileStore);

	let changeTimer: NodeJS.Timeout | undefined;
	const announceChange = (): void => {
		clearTimeout(changeTimer);
		changeTimer = setTimeout(() => {
			for (const listener of listeners) listener.write('data: changed\n\n');
		}, CHANGE_DELAY_MS);
	};
	const watchers = new Map<string, FSWatcher>();
	const watchIfPresent = (dir: string): void => {
		if (watchers.has(dir) || !existsSync(dir)) return;
		watchers.set(dir, watch(dir, { recursive: true }, announceChange));
	};
	const watchedInProductDir = [
		SETTINGS_FILE,
		basename(backlogDir),
		basename(visionDir),
		basename(engineeringDir)
	];
	// Watches the folder, not the file: an editor that saves by replacing a file ends a watch on it.
	const watchProductDir = (): void => {
		const productDir = dirname(settingsPathOf(backlogDir));
		if (watchers.has(productDir) || !existsSync(productDir)) return;
		const onChange = (_event: string, name: string | null): void => {
			if (name !== null && !watchedInProductDir.includes(name)) return;
			watchIfPresent(backlogDir);
			watchIfPresent(visionDir);
			watchIfPresent(engineeringDir);
			announceChange();
		};
		watchers.set(productDir, watch(productDir, onChange));
	};
	watchIfPresent(backlogDir);
	watchIfPresent(visionDir);
	watchIfPresent(engineeringDir);
	watchProductDir();

	// A JSON content type forces a CORS preflight, which this server never answers.
	function isSameOriginJson(request: IncomingMessage): boolean {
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
			send(
				response,
				statusOf(error),
				'text/plain',
				error instanceof Error ? error.message : String(error)
			);
		}
	}

	function handleEvents(request: IncomingMessage, response: ServerResponse): void {
		response.writeHead(OK, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
		response.flushHeaders();
		listeners.add(response);
		request.on('close', () => listeners.delete(response));
	}

	function handleCard(response: ServerResponse, id: string): void {
		const cards = readEveryCard(backlogDir, diskFileStore);
		const card = cards.find((candidate) => idOf(candidate.path) === id);
		if (!card) return send(response, NOT_FOUND, 'text/plain', `No card "${id}"`);
		const settings = toSettings(readSettings(backlogDir, diskFileStore));
		const view = cardView(card, cards, settings, diskFileStore.read(card.path));
		send(response, OK, 'application/json', JSON.stringify(view));
	}

	function handlePage(response: ServerResponse): void {
		watchIfPresent(backlogDir);
		watchProductDir();
		const { storyMap, items } = readStoryMap(backlogDir, diskFileStore);
		const vision = visionStatement(readBoard(visionDir, diskFileStore));
		const undoLabel = history.undoLabel();
		send(response, OK, 'text/html', renderPage(storyMap, items, VERSION, { vision, undoLabel }));
	}

	function handleEngineering(response: ServerResponse): void {
		watchIfPresent(engineeringDir);
		watchProductDir();
		const map = readEngineeringMap(backlogDir, diskFileStore);
		const undoLabel = history.undoLabel();
		send(response, OK, 'text/html', renderEngineeringPage(map, VERSION, { undoLabel }));
	}

	function handleCreateBoard(request: IncomingMessage, response: ServerResponse): void {
		if (!isSameOriginJson(request)) return send(response, FORBIDDEN, 'text/plain', 'Forbidden');
		createBoard(visionDir, diskFileStore);
		watchIfPresent(visionDir);
		console.log(`Created: ${join(visionDir, BOARD_FILE)}`);
		send(response, OK, 'application/json', '{}');
	}

	function handleVision(response: ServerResponse): void {
		const board = readBoard(visionDir, diskFileStore);
		const boxes = readBoxes(visionDir, diskFileStore);
		const undoLabel = history.undoLabel();
		send(
			response,
			200,
			'text/html',
			renderVisionPage(board, boxes, visionDir, VERSION, { undoLabel })
		);
	}

	function handleBoard(response: ServerResponse): void {
		const board = readBoard(visionDir, diskFileStore);
		if (!board) return send(response, NOT_FOUND, 'text/plain', 'There is no vision board');
		const view = boardForEditing(board, diskFileStore.read(board.path));
		send(response, OK, 'application/json', JSON.stringify(view));
	}

	function handlePhoto(response: ServerResponse, name: string): void {
		const path = join(visionDir, name);
		if (!isPhotoName(name) || !existsSync(path))
			return send(response, NOT_FOUND, 'text/plain', 'Not found');
		const extension = name.slice(name.lastIndexOf('.') + 1).toLowerCase();
		response.writeHead(OK, {
			'content-type': PHOTO_CONTENT_TYPES[extension] ?? 'application/octet-stream',
			'x-content-type-options': 'nosniff'
		});
		response.end(readFileSync(path));
	}

	const server = createServer((request, response) => {
		const { pathname } = new URL(request.url ?? '/', `http://${host}`);
		try {
			if (request.method === 'POST' && pathname === MOVE_PATH) {
				void handleChange(request, response, (body) => history.move(body), 'Moved');
				return;
			}
			if (request.method === 'POST' && pathname === ENGINEERING_MOVE_PATH) {
				void handleChange(request, response, (body) => history.moveEngineering(body), 'Moved');
				return;
			}
			if (request.method === 'POST' && pathname === EDIT_CARD_PATH) {
				void handleChange(request, response, (body) => history.editCard(body), 'Edited');
				return;
			}
			if (request.method === 'POST' && pathname === EDIT_BOARD_PATH) {
				void handleChange(request, response, (body) => history.editBoard(body), 'Edited');
				return;
			}
			if (request.method === 'POST' && pathname === UNDO_PATH) {
				void handleChange(request, response, () => history.undo(), 'Undone');
				return;
			}
			if (request.method === 'POST' && pathname === VISION_PATH) {
				return handleCreateBoard(request, response);
			}
			if (request.method !== 'GET')
				return send(response, METHOD_NOT_ALLOWED, 'text/plain', 'Method not allowed');
			if (pathname === MAP_PATH) return handlePage(response);
			if (pathname === VISION_PATH) return handleVision(response);
			if (pathname === ENGINEERING_PATH) return handleEngineering(response);
			if (pathname.startsWith(`${VISION_PATH}/`)) {
				return handlePhoto(response, decodeURIComponent(pathname.slice(VISION_PATH.length + 1)));
			}
			if (pathname === CLIENT_SCRIPT_PATH) {
				return send(response, OK, 'text/javascript', readFileSync(CLIENT_SCRIPT, 'utf8'));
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
			if (pathname.startsWith(CARD_PATH)) {
				return handleCard(response, decodeURIComponent(pathname.slice(CARD_PATH.length)));
			}
			send(response, NOT_FOUND, 'text/plain', 'Not found');
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			console.error(`Story map: ${message}`);
			send(response, SERVER_ERROR, 'text/plain', `${message}\n${options.fixHint ?? ''}`);
		}
	});

	server.on('close', () => watchers.forEach((watcher) => watcher.close()));
	server.listen(port, host);
	return server;
}
