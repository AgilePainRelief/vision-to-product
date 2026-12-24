import {
	BACKLOG_DIR_NAME,
	DIAGRAMS_DIR_NAME,
	ENGINEERING_DIR_NAME,
	VISION_DIR_NAME
} from '../../src/files/folderNames.ts';
import { productFoldersOf } from '../../src/files/productFolders.ts';
import { BOARD_FILE } from '../../src/vision/board.ts';
import { CHOSEN_PRODUCT_BOX_FILE } from '../../src/vision/productBox.ts';

export const PRODUCT = productFoldersOf('');

export const inBacklog = (name: string) => `${BACKLOG_DIR_NAME}/${name}`;
export const inEngineering = (name: string) => `${ENGINEERING_DIR_NAME}/${name}`;
export const inDiagrams = (name: string) => `${DIAGRAMS_DIR_NAME}/${name}`;
export const inVision = (name: string) => `${VISION_DIR_NAME}/${name}`;

export const BOARD_PATH = inVision(BOARD_FILE);
export const CHOSEN_PRODUCT_BOX_PATH = inVision(CHOSEN_PRODUCT_BOX_FILE);
