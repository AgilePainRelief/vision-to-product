// A product that the "Open another product" dialog offers. No Node APIs, so browser scripts can use it.

export const MAX_RECENT_PRODUCTS = 10;

export interface ProductChoice {
	name: string;
	detail: string;
	found: boolean;
}

export interface ProductChoices {
	products: ProductChoice[];
	canChoose: boolean;
	addProductCommand?: string;
}
