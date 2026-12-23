// The folders of one product folder. Format: docs/card-format.md#the-product-folder

import { joinPath } from './fileStore.ts';
import {
	BACKLOG_DIR_NAME,
	DIAGRAMS_DIR_NAME,
	ENGINEERING_DIR_NAME,
	VISION_DIR_NAME
} from './folderNames.ts';

export interface ProductFolders {
	productDir: string;
	backlogDir: string;
	engineeringDir: string;
	visionDir: string;
	diagramsDir: string;
}

export function inProduct(productDir: string, name: string): string {
	const isCurrentFolder = productDir === '' || productDir === '.';
	return isCurrentFolder ? name : joinPath(productDir, name);
}

export function productFoldersOf(productDir: string): ProductFolders {
	return {
		productDir,
		backlogDir: inProduct(productDir, BACKLOG_DIR_NAME),
		engineeringDir: inProduct(productDir, ENGINEERING_DIR_NAME),
		visionDir: inProduct(productDir, VISION_DIR_NAME),
		diagramsDir: inProduct(productDir, DIAGRAMS_DIR_NAME)
	};
}
