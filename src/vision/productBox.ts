// Reads and checks the product boxes: one photo each. Format: docs/vision-format.md

import { type FileStore, joinPath } from '../files/fileStore.ts';
import { titleLineOf } from '../markdown/sections.ts';

export const CHOSEN_PRODUCT_BOX_FILE = 'product-box.md';
const PRODUCT_BOX_FILE = /^product-box(-[\w-]+)?\.md$/;
const OLD_PRODUCT_BOX_FILE = /^box(-[\w-]+)?\.md$/;
const IMAGE = /!\[([^\]]*)\]\(([^)\s]+)\)/g;
export const PHOTO_TYPES = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];

export interface ProductBox {
	path: string;
	title: string | null;
	image: string | null;
	alt: string;
	hasImage: boolean;
	chosen: boolean;
	imageCount: number;
}

export function isPhotoName(name: string): boolean {
	const isNextToProductBox = !/[\\/]/.test(name) && !name.startsWith('.');
	return isNextToProductBox && PHOTO_TYPES.some((type) => name.toLowerCase().endsWith(type));
}

function readProductBox(visionDir: string, name: string, files: FileStore): ProductBox {
	const path = joinPath(visionDir, name);
	const text = files.read(path);
	const images = [...text.matchAll(IMAGE)];
	const [, alt = '', image = null] = images[0] ?? [];
	return {
		path,
		title: titleLineOf(text),
		image,
		alt,
		hasImage: image !== null && isPhotoName(image) && files.exists(joinPath(visionDir, image)),
		chosen: name === CHOSEN_PRODUCT_BOX_FILE,
		imageCount: images.length
	};
}

export function readProductBoxes(visionDir: string, files: FileStore): ProductBox[] {
	if (!files.exists(visionDir)) return [];
	return files
		.listFilesUnder(visionDir)
		.filter((name) => PRODUCT_BOX_FILE.test(name))
		.sort(
			(first, second) =>
				Number(second === CHOSEN_PRODUCT_BOX_FILE) - Number(first === CHOSEN_PRODUCT_BOX_FILE) ||
				first.localeCompare(second)
		)
		.map((name) => readProductBox(visionDir, name, files));
}

export function oldProductBoxFileProblems(visionDir: string, files: FileStore): string[] {
	if (!files.exists(visionDir)) return [];
	return files
		.listFilesUnder(visionDir)
		.filter((name) => OLD_PRODUCT_BOX_FILE.test(name))
		.map((name) => `${joinPath(visionDir, name)} is no longer read. Rename it to product-${name}`);
}

export function productBoxProblems(productBox: ProductBox): string[] {
	if (productBox.imageCount > 1) {
		return ['has more than one image; a product box shows one image'];
	}
	const { image } = productBox;
	if (image === null || productBox.hasImage) return [];
	if (/[\\/]/.test(image) || image.startsWith('.')) {
		return [`image "${image}" must sit next to the product box file`];
	}
	if (!isPhotoName(image)) {
		return [
			`image "${image}" is not a photo; use ${PHOTO_TYPES.join(', ').replace(/, (?=[^,]*$)/, ' or ')}`
		];
	}
	return [`image "${image}" is missing`];
}
