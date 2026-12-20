// Reads and checks the product boxes: one photo each. Format: docs/vision-format.md

import { type FileStore, joinPath } from '../backlog/fileStore.ts';

export const CHOSEN_BOX_FILE = 'box.md';
const BOX_FILE = /^box(-[\w-]+)?\.md$/;
export const TITLE_HEADING = /^# (.+)$/m;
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
	const isNextToBox = !/[\\/]/.test(name) && !name.startsWith('.');
	return isNextToBox && PHOTO_TYPES.some((type) => name.toLowerCase().endsWith(type));
}

function readBox(visionDir: string, name: string, files: FileStore): ProductBox {
	const path = joinPath(visionDir, name);
	const text = files.read(path);
	const images = [...text.matchAll(IMAGE)];
	const [, alt = '', image = null] = images[0] ?? [];
	return {
		path,
		title: TITLE_HEADING.exec(text)?.[1]?.trim() ?? null,
		image,
		alt,
		hasImage: image !== null && isPhotoName(image) && files.exists(joinPath(visionDir, image)),
		chosen: name === CHOSEN_BOX_FILE,
		imageCount: images.length
	};
}

export function readBoxes(visionDir: string, files: FileStore): ProductBox[] {
	if (!files.exists(visionDir)) return [];
	return files
		.listFilesUnder(visionDir)
		.filter((name) => BOX_FILE.test(name))
		.sort(
			(first, second) =>
				Number(second === CHOSEN_BOX_FILE) - Number(first === CHOSEN_BOX_FILE) ||
				first.localeCompare(second)
		)
		.map((name) => readBox(visionDir, name, files));
}

export function boxProblems(box: ProductBox): string[] {
	if (box.imageCount > 1) return ['has more than one image; a box shows one image'];
	const { image } = box;
	if (image === null || box.hasImage) return [];
	if (/[\\/]/.test(image) || image.startsWith('.')) {
		return [`image "${image}" must sit next to the box file`];
	}
	if (!isPhotoName(image)) {
		return [
			`image "${image}" is not a photo; use ${PHOTO_TYPES.join(', ').replace(/, (?=[^,]*$)/, ' or ')}`
		];
	}
	return [`image "${image}" is missing`];
}
