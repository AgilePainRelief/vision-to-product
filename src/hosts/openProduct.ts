// The product the map server shows now: its folders, its change history and the watch on its files.

import { type FSWatcher, existsSync, watch } from 'node:fs';
import { basename, resolve } from 'node:path';
import { diskFileStore } from '../files/diskFileStore.ts';
import { type ProductFolders, productFoldersOf } from '../files/productFolders.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';
import { type ChangeHistory, changeHistory } from './changeHistory.ts';
import { ChangeRefused } from '../page/changeRefused.ts';
import {
	type RecentProduct,
	productDirOf,
	readRecentProducts,
	rememberProduct
} from './recentProducts.ts';

export interface OpenProduct extends ProductFolders {
	history: ChangeHistory;
	watchFolders(): void;
	close(): void;
}

function openProductFolders(folder: string, announceChange: () => void): OpenProduct {
	const folders = productFoldersOf(resolve(folder));
	const { productDir, backlogDir, visionDir, engineeringDir, diagramsDir } = folders;
	const watchedInProductDir = [
		SETTINGS_FILE,
		basename(backlogDir),
		basename(visionDir),
		basename(engineeringDir),
		basename(diagramsDir)
	];
	const watchers = new Map<string, FSWatcher>();
	const watchIfPresent = (dir: string): void => {
		if (watchers.has(dir) || !existsSync(dir)) return;
		watchers.set(dir, watch(dir, { recursive: true }, announceChange));
	};
	// Watches the folder, not the file: an editor that saves by replacing a file ends a watch on it.
	const watchFolders = (): void => {
		watchIfPresent(backlogDir);
		watchIfPresent(visionDir);
		watchIfPresent(engineeringDir);
		watchIfPresent(diagramsDir);
		if (watchers.has(productDir) || !existsSync(productDir)) return;
		const onChange = (_event: string, name: string | null): void => {
			if (name !== null && !watchedInProductDir.includes(name)) return;
			watchFolders();
			announceChange();
		};
		watchers.set(productDir, watch(productDir, onChange));
	};
	watchFolders();
	return {
		...folders,
		history: changeHistory(folders, diskFileStore),
		watchFolders,
		close: () => {
			watchers.forEach((watcher) => {
				watcher.close();
			});
		}
	};
}

export interface ProductSwitch {
	current: () => OpenProduct;
	open: (folder: string) => void;
	openRecent: (folder: unknown) => void;
	otherRecentProducts: () => RecentProduct[];
	close: () => void;
}

export function productSwitch(
	firstFolder: string,
	recentProductsFile: string | undefined,
	announceChange: () => void
): ProductSwitch {
	let product = openProductFolders(firstFolder, announceChange);
	if (recentProductsFile && existsSync(product.productDir)) {
		rememberProduct(recentProductsFile, product.productDir);
	}
	const open = (folder: string): void => {
		const productDir = productDirOf(folder);
		product.close();
		product = openProductFolders(productDir, announceChange);
		if (recentProductsFile) rememberProduct(recentProductsFile, productDir);
		console.log(`Opened: ${productDir}`);
		announceChange();
	};
	const otherRecentProducts = (): RecentProduct[] => {
		if (!recentProductsFile) return [];
		return readRecentProducts(recentProductsFile).filter(
			(recent) => recent.folder !== product.productDir
		);
	};
	return {
		current: () => product,
		open,
		openRecent: (folder) => {
			const known = otherRecentProducts().find(
				(recent) => recent.folder === folder && recent.found
			);
			if (!known) throw new ChangeRefused(`${String(folder)} is not a recent product`);
			open(known.folder);
		},
		otherRecentProducts,
		close: () => {
			product.close();
		}
	};
}
