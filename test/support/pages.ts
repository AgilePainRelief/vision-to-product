import type { FileStore } from '../../src/backlog/fileStore.ts';
import { BACKLOG_DIR_NAME, VISION_DIR_NAME } from '../../src/backlog/folderNames.ts';
import { readEngineeringMap } from '../../src/engineering/engineeringMap.ts';
import { renderEngineeringPage } from '../../src/engineering/renderEngineeringPage.ts';
import { renderListPage } from '../../src/list/renderListPage.ts';
import { renderPage } from '../../src/map/render.ts';
import { readStoryMap } from '../../src/map/storyMap.ts';
import { readBoard, visionStatement } from '../../src/vision/board.ts';
import { readBoxes } from '../../src/vision/box.ts';
import { renderVisionPage } from '../../src/vision/renderVisionPage.ts';

/** The day the tests run on, because a map says when a due date has passed. */
export const TODAY = new Date(2027, 9, 5);
export const VERSION = '1.2.3';
export const SOURCE = { name: 'recipe-box', canOpenAnother: true };

export function storyMapPage(files: FileStore, undoLabel: string | null = null): string {
	const { storyMap, activeCards } = readStoryMap(BACKLOG_DIR_NAME, files);
	const vision = visionStatement(readBoard(VISION_DIR_NAME, files));
	return renderPage(storyMap, activeCards, VERSION, { vision, undoLabel, source: SOURCE });
}

export function backlogPage(files: FileStore, undoLabel: string | null = null): string {
	const { storyMap } = readStoryMap(BACKLOG_DIR_NAME, files);
	return renderListPage(storyMap, VERSION, { undoLabel, source: SOURCE });
}

export function engineeringPage(files: FileStore, undoLabel: string | null = null): string {
	const map = readEngineeringMap(BACKLOG_DIR_NAME, files);
	return renderEngineeringPage(map, VERSION, { undoLabel, source: SOURCE });
}

export function visionPage(files: FileStore, undoLabel: string | null = null): string {
	const board = readBoard(VISION_DIR_NAME, files);
	const boxes = readBoxes(VISION_DIR_NAME, files);
	return renderVisionPage(board, boxes, VISION_DIR_NAME, VERSION, { undoLabel, source: SOURCE });
}
