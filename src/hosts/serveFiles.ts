// Sends the files the map server keeps beside the pages: scripts, style sheets, photos and diagram images.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import type { ServerResponse } from 'node:http';
import { join } from 'node:path';
import { diagramImagesUnder } from '../diagrams/diagrams.ts';
import { DIAGRAMS_SCRIPT_FOLDER } from '../diagrams/renderDiagramsPage.ts';
import { ENGINEERING_SCRIPT_PATH } from '../engineering/renderEngineeringPage.ts';
import { diskFileStore } from '../files/diskFileStore.ts';
import { LIST_SCRIPT_PATH } from '../list/renderListPage.ts';
import { CLIENT_SCRIPT_PATH } from '../map/render.ts';
import { NOT_FOUND, OK } from '../page/httpStatus.ts';
import { SIDEBAR_SCRIPT_PATH, STYLES_FOLDER_PATH } from '../page/layout.ts';
import { DIAGRAMS_PATH, VISION_PATH } from '../page/tools.ts';
import { isPhotoName } from '../vision/productBox.ts';
import { VISION_SCRIPT_PATH } from '../vision/renderVisionPage.ts';
import type { OpenProduct } from './openProduct.ts';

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

export function send(
	response: ServerResponse,
	status: number,
	contentType: string,
	body: string
): void {
	response.writeHead(status, { 'content-type': `${contentType}; charset=utf-8` });
	response.end(body);
}

export function sendNotFound(response: ServerResponse): void {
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

export function handleFile(
	response: ServerResponse,
	pathname: string,
	product: OpenProduct
): boolean {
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
