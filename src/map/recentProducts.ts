// The products opened recently on this computer, which the map server lists for `vision-to-product map` and the desktop dashboard.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { PRODUCT_DIR } from '../backlog/folderNames.ts';
import { MAX_RECENT_PRODUCTS } from '../page/productChoice.ts';

export interface RecentProduct {
	name: string;
	folder: string;
	found: boolean;
}

export function defaultRecentProductsFile(): string {
	const configHome = process.env['XDG_CONFIG_HOME'] || join(homedir(), '.config');
	return join(configHome, 'vision-to-product', 'recent-products.json');
}

export function productDirOf(folder: string): string {
	const productInside = join(folder, PRODUCT_DIR);
	return resolve(existsSync(productInside) ? productInside : folder);
}

export function productNameOf(productDir: string): string {
	const name = basename(productDir);
	return name === PRODUCT_DIR ? `${basename(dirname(productDir))}/${name}` : name;
}

function readFolders(file: string): string[] {
	try {
		const { products } = JSON.parse(readFileSync(file, 'utf8')) as { products?: unknown };
		if (!Array.isArray(products)) return [];
		return products.filter((folder): folder is string => typeof folder === 'string');
	} catch {
		return [];
	}
}

export function readRecentProducts(file: string): RecentProduct[] {
	return readFolders(file).map((folder) => ({
		name: productNameOf(folder),
		folder,
		found: existsSync(folder)
	}));
}

export function rememberProduct(file: string, productDir: string): void {
	const folder = resolve(productDir);
	const others = readFolders(file).filter((known) => known !== folder);
	const products = [folder, ...others].slice(0, MAX_RECENT_PRODUCTS);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, `${JSON.stringify({ products }, null, '\t')}\n`);
}
