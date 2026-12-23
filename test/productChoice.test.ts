import { describe, expect, it } from 'vitest';
import { hasLookalikes, productLabel } from '../src/page/productChoice.ts';

describe('productLabel', () => {
	it('shows the product name, with the folder under it', () => {
		expect(productLabel('Recipe Box', 'product')).toEqual({
			name: 'Recipe Box',
			detail: 'product'
		});
	});

	it('shows the folder when the product has no name', () => {
		expect(productLabel(null, 'shop/product')).toEqual({ name: 'shop/product', detail: '' });
	});
});

describe('hasLookalikes', () => {
	const unnamed = productLabel(null, 'product');

	it('finds two products that show the same text', () => {
		expect(hasLookalikes([unnamed, productLabel('Recipe Box', 'product'), unnamed])).toBe(true);
	});

	it('passes products that differ by name or by folder', () => {
		const labels = [
			unnamed,
			productLabel('Recipe Box', 'product'),
			productLabel('Recipe Box', 'shop/product')
		];
		expect(hasLookalikes(labels)).toBe(false);
	});
});
