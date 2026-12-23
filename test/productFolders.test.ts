import { describe, expect, it } from 'vitest';
import { productFoldersOf } from '../src/files/productFolders.ts';
import { settingsPathOf } from '../src/settings/settings.ts';

describe('productFoldersOf', () => {
	it('names each folder inside the product folder', () => {
		expect(productFoldersOf('/home/sam/app/product')).toEqual({
			productDir: '/home/sam/app/product',
			backlogDir: '/home/sam/app/product/backlog',
			engineeringDir: '/home/sam/app/product/engineering',
			visionDir: '/home/sam/app/product/vision',
			diagramsDir: '/home/sam/app/product/diagrams'
		});
	});

	it.each(['product', 'product/'])('adds one slash after %s', (productDir) => {
		expect(productFoldersOf(productDir).backlogDir).toBe('product/backlog');
	});

	it.each(['', '.'])('names the folders alone when the product folder is "%s"', (productDir) => {
		expect(productFoldersOf(productDir).visionDir).toBe('vision');
	});
});

describe('settingsPathOf', () => {
	it.each([
		['product', 'product/product.yml'],
		['', 'product.yml']
	])('puts the settings file in the product folder "%s"', (productDir, path) => {
		expect(settingsPathOf(productFoldersOf(productDir))).toBe(path);
	});
});
