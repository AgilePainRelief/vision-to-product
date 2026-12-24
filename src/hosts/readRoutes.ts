// What each address a page reads from answers. Every host draws its pages here.

import { findCard } from '../cards/cards.ts';
import { readDiagrams } from '../diagrams/diagrams.ts';
import { renderDiagramsPage } from '../diagrams/renderDiagramsPage.ts';
import { readEveryCard } from '../engineering/engineeringCards.ts';
import { readEngineeringMap } from '../engineering/engineeringMap.ts';
import { renderEngineeringPage } from '../engineering/renderEngineeringPage.ts';
import type { FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { renderListPage } from '../list/renderListPage.ts';
import type { PageState } from '../page/layout.ts';
import {
	DIAGRAMS_PATH,
	ENGINEERING_PATH,
	LIST_PATH,
	MAP_PATH,
	VISION_PATH
} from '../page/tools.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { boardForEditing, readBoard, visionStatement } from '../vision/board.ts';
import { readProductBoxes } from '../vision/productBox.ts';
import { renderVisionPage } from '../vision/renderVisionPage.ts';
import { cardView } from '../cardPages/cardView.ts';
import { NOT_FOUND, OK } from '../page/httpStatus.ts';
import { renderPage } from '../map/render.ts';
import { BOARD_PATH, CARD_PATH } from '../page/routes.ts';
import { readStoryMap } from '../map/storyMap.ts';

export interface HostState extends PageState {
	version: string;
	diagramImageHref: (name: string) => string;
}

export const HTML = 'text/html';
const JSON_TYPE = 'application/json';
const TEXT = 'text/plain';

export interface Answer {
	status: number;
	contentType: string;
	body: string;
}

type DrawPage = (product: ProductFolders, files: FileStore, host: HostState) => string;

const PAGE_ROUTES: Record<string, DrawPage> = {
	[MAP_PATH]: (product, files, { version, ...state }) => {
		const { storyMap, activeCards } = readStoryMap(product, files);
		const vision = visionStatement(readBoard(product.visionDir, files));
		return renderPage(storyMap, activeCards, vision, version, state);
	},
	[LIST_PATH]: (product, files, { version, ...state }) =>
		renderListPage(readStoryMap(product, files).storyMap, version, state),
	[ENGINEERING_PATH]: (product, files, { version, ...state }) =>
		renderEngineeringPage(readEngineeringMap(product, files), version, state),
	[VISION_PATH]: ({ visionDir }, files, { version, ...state }) => {
		const board = readBoard(visionDir, files);
		return renderVisionPage(board, readProductBoxes(visionDir, files), visionDir, version, state);
	},
	[DIAGRAMS_PATH]: ({ diagramsDir }, files, { version, diagramImageHref, ...state }) => {
		const diagrams = readDiagrams(diagramsDir, files, diagramImageHref);
		return renderDiagramsPage(diagrams, diagramsDir, version, state);
	}
};

export function isPageRoute(path: string): boolean {
	return Object.hasOwn(PAGE_ROUTES, path);
}

function cardAnswer(product: ProductFolders, files: FileStore, id: string): Answer {
	const cards = readEveryCard(product, files);
	const card = findCard(cards, id);
	if (!card) return { status: NOT_FOUND, contentType: TEXT, body: `No card "${id}"` };
	const settings = toSettings(readSettings(product, files));
	const view = cardView(card, cards, settings, files.read(card.path));
	return { status: OK, contentType: JSON_TYPE, body: JSON.stringify(view) };
}

function boardAnswer({ visionDir }: ProductFolders, files: FileStore): Answer {
	const board = readBoard(visionDir, files);
	if (!board) return { status: NOT_FOUND, contentType: TEXT, body: 'There is no vision board' };
	const view = boardForEditing(board, files.read(board.path));
	return { status: OK, contentType: JSON_TYPE, body: JSON.stringify(view) };
}

export function answerTo(
	path: string,
	product: ProductFolders,
	files: FileStore,
	host: HostState
): Answer | null {
	if (isPageRoute(path)) {
		return { status: OK, contentType: HTML, body: drawPage(path, product, files, host) };
	}
	if (path === BOARD_PATH) return boardAnswer(product, files);
	if (path.startsWith(CARD_PATH)) {
		return cardAnswer(product, files, decodeURIComponent(path.slice(CARD_PATH.length)));
	}
	return null;
}

export function drawPage(
	path: string,
	product: ProductFolders,
	files: FileStore,
	host: HostState
): string {
	const draw = PAGE_ROUTES[path];
	if (!draw) throw new Error(`No page at ${path}`);
	return draw(product, files, host);
}
