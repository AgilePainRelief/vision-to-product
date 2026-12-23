// A product that the "Open another product" dialog offers. No Node APIs, so browser scripts can use it.

export const MAX_RECENT_PRODUCTS = 10;

export interface ProductLabel {
	name: string;
	detail: string;
}

export interface ProductChoice extends ProductLabel {
	found: boolean;
}

export interface ProductChoices {
	products: ProductChoice[];
	canChoose: boolean;
	addProductCommand?: string;
}

export function productLabel(productName: string | null, folder: string): ProductLabel {
	return productName ? { name: productName, detail: folder } : { name: folder, detail: '' };
}

export function hasLookalikes(labels: ProductLabel[]): boolean {
	const texts = labels.map(({ name, detail }) => `${name}\n${detail}`);
	return new Set(texts).size < texts.length;
}
