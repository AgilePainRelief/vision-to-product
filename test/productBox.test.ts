import { describe, expect, it } from 'vitest';
import { memoryFileStore } from '../src/files/fileStore.ts';
import { checkVision } from '../src/vision/board.ts';
import { readProductBoxes } from '../src/vision/productBox.ts';
import { BOARD_PATH, CHOSEN_PRODUCT_BOX_PATH, inVision } from './support/paths.ts';
import { VISION_DIR_NAME } from '../src/files/folderNames.ts';

function store(entries: Record<string, string>): ReturnType<typeof memoryFileStore> {
	return memoryFileStore(new Map(Object.entries(entries)));
}

function problemsOf(entries: Record<string, string>): string[] {
	return checkVision(VISION_DIR_NAME, store(entries)).problems;
}

describe('readProductBoxes', () => {
	it('reads the title and the image of a product box', () => {
		const [productBox] = readProductBoxes(
			VISION_DIR_NAME,
			store({
				[CHOSEN_PRODUCT_BOX_PATH]: '# Recipe Box\n\n![Our box](box.png)\n',
				[inVision('box.png')]: ''
			})
		);
		expect(productBox).toMatchObject({
			path: CHOSEN_PRODUCT_BOX_PATH,
			title: 'Recipe Box',
			image: 'box.png',
			alt: 'Our box',
			hasImage: true,
			chosen: true
		});
	});

	it('reads a product box with no image link', () => {
		const [productBox] = readProductBoxes(
			VISION_DIR_NAME,
			store({ [CHOSEN_PRODUCT_BOX_PATH]: '# Recipe Box\n' })
		);
		expect(productBox).toMatchObject({ image: null, hasImage: false });
	});

	it('reads a product box whose image file is missing', () => {
		const [productBox] = readProductBoxes(
			VISION_DIR_NAME,
			store({ [CHOSEN_PRODUCT_BOX_PATH]: '![](box.png)\n' })
		);
		expect(productBox).toMatchObject({ image: 'box.png', hasImage: false });
	});

	it('reads every product box file, the chosen one first', () => {
		const productBoxes = readProductBoxes(
			VISION_DIR_NAME,
			store({
				[inVision('product-box-team-b.md')]: '',
				[CHOSEN_PRODUCT_BOX_PATH]: '',
				[inVision('product-box-team-a.md')]: ''
			})
		);
		expect(productBoxes.map(({ path, chosen }) => [path, chosen])).toEqual([
			[CHOSEN_PRODUCT_BOX_PATH, true],
			[inVision('product-box-team-a.md'), false],
			[inVision('product-box-team-b.md'), false]
		]);
	});

	it('ignores files that are not product box files', () => {
		expect(
			readProductBoxes(
				VISION_DIR_NAME,
				store({ [BOARD_PATH]: '', [inVision('product-boxes.md')]: '' })
			)
		).toEqual([]);
	});

	it('reads no product boxes when there is no vision folder', () => {
		expect(readProductBoxes(VISION_DIR_NAME, store({}))).toEqual([]);
	});
});

describe('checkVision with product boxes', () => {
	it('passes a product box with no board', () => {
		const result = checkVision(
			VISION_DIR_NAME,
			store({ [CHOSEN_PRODUCT_BOX_PATH]: '![](box.png)\n', [inVision('box.png')]: '' })
		);
		expect(result).toEqual({ hasBoard: false, productBoxCount: 1, problems: [] });
	});

	it('reports a file with the old name, and says how to rename it', () => {
		expect(problemsOf({ [inVision('box-team-a.md')]: '' })).toEqual([
			`${inVision('box-team-a.md')} is no longer read. Rename it to product-box-team-a.md`
		]);
	});

	it('passes a product box that has no image link yet', () => {
		expect(problemsOf({ [CHOSEN_PRODUCT_BOX_PATH]: '# Recipe Box\n' })).toEqual([]);
	});

	it('reports an image file that is missing', () => {
		expect(problemsOf({ [CHOSEN_PRODUCT_BOX_PATH]: '![](box.png)\n' })).toEqual([
			`${CHOSEN_PRODUCT_BOX_PATH}: image "box.png" is missing`
		]);
	});

	it('reports more than one image', () => {
		expect(
			problemsOf({
				[CHOSEN_PRODUCT_BOX_PATH]: '![](a.png)\n![](b.png)\n',
				[inVision('a.png')]: '',
				[inVision('b.png')]: ''
			})
		).toEqual([
			`${CHOSEN_PRODUCT_BOX_PATH}: has more than one image; a product box shows one image`
		]);
	});

	it('reports an image outside the vision folder', () => {
		expect(problemsOf({ [CHOSEN_PRODUCT_BOX_PATH]: '![](../box.png)\n', 'box.png': '' })).toEqual([
			`${CHOSEN_PRODUCT_BOX_PATH}: image "../box.png" must sit next to the product box file`
		]);
	});

	it('reports an image that is not a photo', () => {
		expect(
			problemsOf({ [CHOSEN_PRODUCT_BOX_PATH]: '![](box.svg)\n', [inVision('box.svg')]: '' })
		).toEqual([
			`${CHOSEN_PRODUCT_BOX_PATH}: image "box.svg" is not a photo; use .png, .jpg, .jpeg, .gif or .webp`
		]);
	});
});
