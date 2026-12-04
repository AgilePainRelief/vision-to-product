// The story map in the browser alone: the example backlog lives in this tab's sessionStorage.

import {
	activeItemsByRank,
	idOf,
	readCards,
	readStoryMapConfig,
	toStoryMapConfig
} from '../backlog/cards.ts';
import { joinPath, memoryFileStore } from '../backlog/fileStore.ts';
import { applyMove } from '../map/applyMove.ts';
import { MoveRefused } from '../map/planMove.ts';
import { escapeHtml, renderPage } from '../map/render.ts';
import { buildStoryMap } from '../map/storyMap.ts';

const BACKLOG_DIR = 'backlog';
const SAVED_KEY = 'po-tools-demo-backlog';
const EXAMPLE_PREFIX = '../../examples/backlog/';

const exampleFiles: Record<string, string> = import.meta.glob(
	'../../examples/backlog/**/*.{md,yml}',
	{ query: '?raw', import: 'default', eager: true }
);

function loadFiles(): Map<string, string> {
	const saved = sessionStorage.getItem(SAVED_KEY);
	if (saved) return new Map(JSON.parse(saved) as [string, string][]);
	return new Map(
		Object.entries(exampleFiles).map(([path, text]) => [
			joinPath(BACKLOG_DIR, path.slice(EXAMPLE_PREFIX.length)),
			text
		])
	);
}

const fileMap = loadFiles();
const files = memoryFileStore(fileMap);

function moveResponse(body: string): Response {
	try {
		const moved = applyMove(BACKLOG_DIR, files, JSON.parse(body));
		sessionStorage.setItem(SAVED_KEY, JSON.stringify([...fileMap]));
		return Response.json({ written: moved.length });
	} catch (error) {
		const status = error instanceof MoveRefused || error instanceof SyntaxError ? 400 : 500;
		return new Response(error instanceof Error ? error.message : String(error), { status });
	}
}

function serveMovesFromMemory(): void {
	const networkFetch = window.fetch.bind(window);
	window.fetch = async (input, init) =>
		input === '/move' && init?.method === 'POST'
			? moveResponse(String(init.body))
			: networkFetch(input, init);
	window.EventSource = class {
		addEventListener(): void {}
	} as unknown as typeof EventSource;
}

function showPage(html: string): void {
	const page = new DOMParser().parseFromString(html, 'text/html');
	page.querySelectorAll('script').forEach((script) => script.remove());
	document.head.append(...page.head.querySelectorAll('style'));
	document.body.replaceChildren(...page.body.childNodes);
}

function demoBanner(): HTMLElement {
	const banner = document.createElement('p');
	banner.className = 'legend';
	banner.innerHTML =
		'<span><strong>Demo.</strong> Your moves stay in this browser tab until you close it.</span>' +
		' <button type="button">Reset</button>' +
		' <a href="https://github.com/mlevison/product-owner-tools">Get Product Owner Tools</a>';
	banner.querySelector('button')?.addEventListener('click', () => {
		sessionStorage.removeItem(SAVED_KEY);
		location.reload();
	});
	return banner;
}

function showStoryMap(): void {
	const config = toStoryMapConfig(readStoryMapConfig(BACKLOG_DIR, files));
	const items = activeItemsByRank(readCards(BACKLOG_DIR, files));
	showPage(renderPage(buildStoryMap(config, items), items));
	document.querySelectorAll<HTMLAnchorElement>('a.note').forEach((link) => {
		link.href = `?card=${encodeURIComponent(link.dataset.card ?? '')}`;
	});
	document.querySelector('h1')?.after(demoBanner());
	serveMovesFromMemory();
	void import('../map/client/mapClient.ts');
}

function showCard(id: string): void {
	const card = readCards(BACKLOG_DIR, files).find((candidate) => idOf(candidate.path) === id);
	const text = card ? files.read(card.path) : `No card "${id}"`;
	document.body.innerHTML = `<p><a href="./">Back to the story map</a></p><pre style="white-space: pre-wrap">${escapeHtml(text)}</pre>`;
}

const cardName = new URLSearchParams(location.search).get('card');
if (cardName) showCard(cardName);
else showStoryMap();
