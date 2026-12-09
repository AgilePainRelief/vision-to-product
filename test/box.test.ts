import { describe, expect, it } from 'vitest';
import { memoryFileStore } from '../src/backlog/fileStore.ts';
import { checkVision } from '../src/vision/board.ts';
import { readBoxes } from '../src/vision/box.ts';
import { BOARD_PATH, CHOSEN_BOX_PATH, inVision } from './support/paths.ts';
import { VISION_DIR_NAME } from '../src/backlog/folderNames.ts';

function store(entries: Record<string, string>): ReturnType<typeof memoryFileStore> {
	return memoryFileStore(new Map(Object.entries(entries)));
}

function problemsOf(entries: Record<string, string>): string[] {
	return checkVision(VISION_DIR_NAME, store(entries)).problems;
}

describe('readBoxes', () => {
	it('reads the title and the image of a box', () => {
		const [box] = readBoxes(
			VISION_DIR_NAME,
			store({
				[CHOSEN_BOX_PATH]: '# Recipe Box\n\n![Our box](box.png)\n',
				[inVision('box.png')]: ''
			})
		);
		expect(box).toMatchObject({
			path: CHOSEN_BOX_PATH,
			title: 'Recipe Box',
			image: 'box.png',
			alt: 'Our box',
			hasImage: true,
			chosen: true
		});
	});

	it('reads a box with no image link', () => {
		const [box] = readBoxes(VISION_DIR_NAME, store({ [CHOSEN_BOX_PATH]: '# Recipe Box\n' }));
		expect(box).toMatchObject({ image: null, hasImage: false });
	});

	it('reads a box whose image file is missing', () => {
		const [box] = readBoxes(VISION_DIR_NAME, store({ [CHOSEN_BOX_PATH]: '![](box.png)\n' }));
		expect(box).toMatchObject({ image: 'box.png', hasImage: false });
	});

	it('reads every box file, the chosen box first', () => {
		const boxes = readBoxes(
			VISION_DIR_NAME,
			store({
				[inVision('box-team-b.md')]: '',
				[CHOSEN_BOX_PATH]: '',
				[inVision('box-team-a.md')]: ''
			})
		);
		expect(boxes.map(({ path, chosen }) => [path, chosen])).toEqual([
			[CHOSEN_BOX_PATH, true],
			[inVision('box-team-a.md'), false],
			[inVision('box-team-b.md'), false]
		]);
	});

	it('ignores files that are not box files', () => {
		expect(
			readBoxes(VISION_DIR_NAME, store({ [BOARD_PATH]: '', [inVision('boxes.md')]: '' }))
		).toEqual([]);
	});

	it('reads no boxes when there is no vision folder', () => {
		expect(readBoxes(VISION_DIR_NAME, store({}))).toEqual([]);
	});
});

describe('checkVision with product boxes', () => {
	it('passes a box with no board', () => {
		const result = checkVision(
			VISION_DIR_NAME,
			store({ [CHOSEN_BOX_PATH]: '![](box.png)\n', [inVision('box.png')]: '' })
		);
		expect(result).toEqual({ hasBoard: false, boxCount: 1, problems: [] });
	});

	it('passes a box that has no image link yet', () => {
		expect(problemsOf({ [CHOSEN_BOX_PATH]: '# Recipe Box\n' })).toEqual([]);
	});

	it('reports an image file that is missing', () => {
		expect(problemsOf({ [CHOSEN_BOX_PATH]: '![](box.png)\n' })).toEqual([
			`${CHOSEN_BOX_PATH}: image "box.png" is missing`
		]);
	});

	it('reports more than one image', () => {
		expect(
			problemsOf({
				[CHOSEN_BOX_PATH]: '![](a.png)\n![](b.png)\n',
				[inVision('a.png')]: '',
				[inVision('b.png')]: ''
			})
		).toEqual([`${CHOSEN_BOX_PATH}: has more than one image; a box shows one image`]);
	});

	it('reports an image outside the vision folder', () => {
		expect(problemsOf({ [CHOSEN_BOX_PATH]: '![](../box.png)\n', 'box.png': '' })).toEqual([
			`${CHOSEN_BOX_PATH}: image "../box.png" must sit next to the box file`
		]);
	});

	it('reports an image that is not a photo', () => {
		expect(problemsOf({ [CHOSEN_BOX_PATH]: '![](box.svg)\n', [inVision('box.svg')]: '' })).toEqual([
			`${CHOSEN_BOX_PATH}: image "box.svg" is not a photo; use .png, .jpg, .jpeg, .gif or .webp`
		]);
	});
});
