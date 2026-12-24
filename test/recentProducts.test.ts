import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { PRODUCT_DIR } from '../src/files/folderNames.ts';
import { productDirOf, readRecentProducts, rememberProduct } from '../src/hosts/recentProducts.ts';
import { MAX_RECENT_PRODUCTS } from '../src/page/productChoice.ts';
import { type ScratchFolder, scratchFolder } from './support/backlogCopy.ts';

let scratch: ScratchFolder;
let recentFile: string;

function productFolder(project: string): string {
	const folder = join(scratch.dir, project, PRODUCT_DIR);
	mkdirSync(folder, { recursive: true });
	return folder;
}

function makeScratch(): void {
	scratch = scratchFolder();
	recentFile = join(scratch.dir, 'config', 'recent-products.json');
}

afterEach(() => {
	scratch.remove();
});

describe('rememberProduct', () => {
	it('puts the product at the top, once', () => {
		makeScratch();
		const shop = productFolder('shop');
		const blog = productFolder('blog');
		rememberProduct(recentFile, shop);
		rememberProduct(recentFile, blog);
		rememberProduct(recentFile, shop);
		expect(readRecentProducts(recentFile).map((product) => product.folder)).toEqual([shop, blog]);
	});

	it(`keeps the last ${MAX_RECENT_PRODUCTS} products`, () => {
		makeScratch();
		const folders: string[] = [];
		for (let i = 0; i < MAX_RECENT_PRODUCTS + 2; i++) folders.push(productFolder(`project-${i}`));
		for (const folder of folders) rememberProduct(recentFile, folder);
		const recent = readRecentProducts(recentFile);
		expect(recent).toHaveLength(MAX_RECENT_PRODUCTS);
		expect(recent[0]?.folder).toBe(folders.at(-1));
	});
});

describe('readRecentProducts', () => {
	it('names a product folder after its project', () => {
		makeScratch();
		rememberProduct(recentFile, productFolder('shop'));
		expect(readRecentProducts(recentFile)[0]?.name).toBe(`shop/${PRODUCT_DIR}`);
	});

	it('marks a product whose folder is gone', () => {
		makeScratch();
		const shop = productFolder('shop');
		rememberProduct(recentFile, shop);
		rmSync(shop, { recursive: true });
		expect(readRecentProducts(recentFile)[0]?.found).toBe(false);
	});

	it('reads a missing or damaged file as an empty list', () => {
		makeScratch();
		expect(readRecentProducts(recentFile)).toEqual([]);
		mkdirSync(join(scratch.dir, 'config'));
		writeFileSync(recentFile, 'not json');
		expect(readRecentProducts(recentFile)).toEqual([]);
	});
});

describe('productDirOf', () => {
	it('finds the product folder inside a project folder', () => {
		makeScratch();
		const shop = productFolder('shop');
		expect(productDirOf(join(scratch.dir, 'shop'))).toBe(shop);
	});

	it('takes any other folder as the product folder', () => {
		makeScratch();
		const shop = productFolder('shop');
		expect(productDirOf(shop)).toBe(shop);
	});
});
