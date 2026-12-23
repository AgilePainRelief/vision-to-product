import {
	BACKLOG_DIR_NAME,
	DIAGRAMS_DIR_NAME,
	VISION_DIR_NAME
} from '../../src/backlog/folderNames.ts';
import { BOARD_FILE } from '../../src/vision/board.ts';
import { CHOSEN_BOX_FILE } from '../../src/vision/box.ts';

export const inBacklog = (name: string) => `${BACKLOG_DIR_NAME}/${name}`;
export const inDiagrams = (name: string) => `${DIAGRAMS_DIR_NAME}/${name}`;
export const inVision = (name: string) => `${VISION_DIR_NAME}/${name}`;

export const BOARD_PATH = inVision(BOARD_FILE);
export const CHOSEN_BOX_PATH = inVision(CHOSEN_BOX_FILE);
