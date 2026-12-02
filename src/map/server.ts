// Serves the story map on localhost and reloads it when a card file changes.
// Dragging a card writes its activity, release and rank.

import { readFileSync, watch } from 'node:fs';
import { type IncomingMessage, type Server, type ServerResponse, createServer } from 'node:http';
import { basename, join } from 'node:path';
import {
	type PlacedCard,
	type StoryMap,
	isPlaced,
	isPlainObject,
	readCards,
	readStoryMap,
	writePlacement
} from '../backlog/cards.ts';
import { MoveRefused, parseMove, planMove } from './planMove.ts';
import { CLIENT_SCRIPT_PATH, renderPage } from './render.ts';

export const DEFAULT_HOST = '127.0.0.1';
export const DEFAULT_PORT = 5180;
const MAX_BODY_BYTES = 10_000;
const RELOAD_DELAY_MS = 150;
const CLIENT_SCRIPT = join(import.meta.dirname, 'client', 'mapClient.js');

export interface MapServerOptions {
	backlogDir: string;
	host?: string;
	port?: number;
	fixHint?: string;
}

function toStoryMap(raw: unknown): StoryMap {
	const isTextList = (value: unknown): value is string[] =>
		Array.isArray(value) && value.every((item) => typeof item === 'string');
	if (!isPlainObject(raw) || !isTextList(raw.activities) || !isTextList(raw.releases)) {
		throw new Error('story-map.yml needs "activities" and "releases" as lists of text');
	}
	return { activities: raw.activities, releases: raw.releases };
}

function activeCards(backlogDir: string): PlacedCard[] {
	return readCards(backlogDir)
		.filter(isPlaced)
		.sort((first, second) => first.frontMatter.rank - second.frontMatter.rank);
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
			if (body.length > MAX_BODY_BYTES) reject(new MoveRefused('Request too large'));
		});
		request.on('end', () => resolve(body));
		request.on('error', reject);
	});
}

export function startMapServer(options: MapServerOptions): Server {
	const { backlogDir, host = DEFAULT_HOST, port = DEFAULT_PORT } = options;
	const allowedOrigins = [`http://${host}:${port}`, `http://localhost:${port}`];
	const listeners = new Set<ServerResponse>();

	async function handleMove(request: IncomingMessage, response: ServerResponse): Promise<void> {
		// A JSON content type forces a CORS preflight, which this server never answers.
		const isSameOrigin = allowedOrigins.includes(request.headers.origin ?? '');
		const isJson = request.headers['content-type'] === 'application/json';
		if (!isSameOrigin || !isJson) return send(response, 403, 'text/plain', 'Forbidden');
		try {
			const move = parseMove(JSON.parse(await readBody(request)));
			const writes = planMove(toStoryMap(readStoryMap(backlogDir)), activeCards(backlogDir), move);
			for (const { path, placement } of writes) writePlacement(path, placement);
			const moved = writes.map(({ path }) => basename(path)).join(', ');
			console.log(`Moved: ${moved || 'nothing changed'}`);
			send(response, 200, 'application/json', JSON.stringify({ written: writes.length }));
		} catch (error) {
			const status = error instanceof MoveRefused || error instanceof SyntaxError ? 400 : 500;
			send(response, status, 'text/plain', error instanceof Error ? error.message : String(error));
		}
	}

	function handleEvents(request: IncomingMessage, response: ServerResponse): void {
		response.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
		listeners.add(response);
		request.on('close', () => listeners.delete(response));
	}

	function handleCard(response: ServerResponse, file: string): void {
		const card = activeCards(backlogDir).find((candidate) => basename(candidate.path) === file);
		if (!card) return send(response, 404, 'text/plain', `No active card "${file}"`);
		send(response, 200, 'text/plain', readFileSync(card.path, 'utf8'));
	}

	const server = createServer((request, response) => {
		const { pathname } = new URL(request.url ?? '/', `http://${host}`);
		try {
			if (request.method === 'POST' && pathname === '/move') {
				void handleMove(request, response);
				return;
			}
			if (request.method !== 'GET') return send(response, 405, 'text/plain', 'Method not allowed');
			if (pathname === '/') {
				const page = renderPage(toStoryMap(readStoryMap(backlogDir)), activeCards(backlogDir));
				return send(response, 200, 'text/html', page);
			}
			if (pathname === CLIENT_SCRIPT_PATH) {
				return send(response, 200, 'text/javascript', readFileSync(CLIENT_SCRIPT, 'utf8'));
			}
			if (pathname === '/events') return handleEvents(request, response);
			if (pathname.startsWith('/card/')) {
				return handleCard(response, decodeURIComponent(pathname.slice('/card/'.length)));
			}
			send(response, 404, 'text/plain', 'Not found');
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			send(response, 500, 'text/plain', `${message}\n${options.fixHint ?? ''}`);
		}
	});

	let reloadTimer: NodeJS.Timeout | undefined;
	const watcher = watch(backlogDir, () => {
		clearTimeout(reloadTimer);
		reloadTimer = setTimeout(() => {
			for (const listener of listeners) listener.write('data: changed\n\n');
		}, RELOAD_DELAY_MS);
	});
	server.on('close', () => watcher.close());
	server.listen(port, host);
	return server;
}
