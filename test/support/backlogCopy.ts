import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BACKLOG_DIR_NAME } from '../../src/files/folderNames.ts';
import { type ProductFolders, productFoldersOf } from '../../src/files/productFolders.ts';

export const FIXTURES = resolve(import.meta.dirname, '../fixtures');
export const EXAMPLES = resolve(import.meta.dirname, '../../examples');
const SCRATCH_ROOT = resolve(import.meta.dirname, '../../tmp');

export interface ScratchFolder {
	dir: string;
	remove: () => void;
}

export interface ProductCopy extends ScratchFolder {
	folders: ProductFolders;
}

function copyProduct(source: string): ProductCopy {
	mkdirSync(SCRATCH_ROOT, { recursive: true });
	const productDir = mkdtempSync(join(SCRATCH_ROOT, `${BACKLOG_DIR_NAME}-`));
	cpSync(source, productDir, { recursive: true });
	const folders = productFoldersOf(productDir);
	return {
		dir: folders.backlogDir,
		folders,
		remove: () => {
			rmSync(productDir, { recursive: true, force: true });
		}
	};
}

export function scratchFolder(): ScratchFolder {
	mkdirSync(SCRATCH_ROOT, { recursive: true });
	const dir = mkdtempSync(join(SCRATCH_ROOT, 'scratch-'));
	return {
		dir,
		remove: () => {
			rmSync(dir, { recursive: true, force: true });
		}
	};
}

export function copyFixtureBacklog(): ProductCopy {
	return copyProduct(FIXTURES);
}

export function copyExampleProduct(): ProductCopy {
	return copyProduct(EXAMPLES);
}
