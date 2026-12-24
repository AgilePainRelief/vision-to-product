import type { FileStore } from '../../src/files/fileStore.ts';
import { drawPage } from '../../src/hosts/readRoutes.ts';
import {
	DIAGRAMS_PATH,
	ENGINEERING_PATH,
	LIST_PATH,
	MAP_PATH,
	VISION_PATH
} from '../../src/page/tools.ts';
import { PRODUCT } from './paths.ts';

/** The day the tests run on, because a map says when a due date has passed. */
export const TODAY = new Date(2027, 9, 5);
export const VERSION = '1.2.3';
export const SOURCE = { name: 'recipe-box', canOpenAnother: true };

type Page = (files: FileStore, undoLabel?: string | null) => string;

function pageAt(path: string): Page {
	return (files, undoLabel = null) =>
		drawPage(path, PRODUCT, files, {
			version: VERSION,
			undoLabel,
			source: SOURCE,
			diagramImageHref: (name) => `${DIAGRAMS_PATH}/${name}`
		});
}

export const storyMapPage = pageAt(MAP_PATH);
export const backlogPage = pageAt(LIST_PATH);
export const engineeringPage = pageAt(ENGINEERING_PATH);
export const visionPage = pageAt(VISION_PATH);
export const diagramsPage = pageAt(DIAGRAMS_PATH);
