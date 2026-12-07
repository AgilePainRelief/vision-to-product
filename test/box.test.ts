import { describe, expect, it } from 'vitest';
import { memoryFileStore } from '../src/backlog/fileStore.ts';
import { checkVision } from '../src/vision/board.ts';
import { readBoxes } from '../src/vision/box.ts';

function store(entries: Record<string, string>): ReturnType<typeof memoryFileStore> {
	return memoryFileStore(new Map(Object.entries(entries)));
}

function problemsOf(entries: Record<string, string>): string[] {
	return checkVision('vision', store(entries)).problems;
}

describe('readBoxes', () => {
	it('reads the title and the image of a box', () => {
		const [box] = readBoxes(
			'vision',
			store({ 'vision/box.md': '# Recipe Box\n\n![Our box](box.png)\n', 'vision/box.png': '' })
		);
		expect(box).toMatchObject({
			path: 'vision/box.md',
			title: 'Recipe Box',
			image: 'box.png',
			alt: 'Our box',
			hasImage: true,
			chosen: true
		});
	});

	it('reads a box with no image link', () => {
		const [box] = readBoxes('vision', store({ 'vision/box.md': '# Recipe Box\n' }));
		expect(box).toMatchObject({ image: null, hasImage: false });
	});

	it('reads a box whose image file is missing', () => {
		const [box] = readBoxes('vision', store({ 'vision/box.md': '![](box.png)\n' }));
		expect(box).toMatchObject({ image: 'box.png', hasImage: false });
	});

	it('reads every box file, the chosen box first', () => {
		const boxes = readBoxes(
			'vision',
			store({ 'vision/box-team-b.md': '', 'vision/box.md': '', 'vision/box-team-a.md': '' })
		);
		expect(boxes.map(({ path, chosen }) => [path, chosen])).toEqual([
			['vision/box.md', true],
			['vision/box-team-a.md', false],
			['vision/box-team-b.md', false]
		]);
	});

	it('ignores files that are not box files', () => {
		expect(readBoxes('vision', store({ 'vision/board.md': '', 'vision/boxes.md': '' }))).toEqual(
			[]
		);
	});

	it('reads no boxes when there is no vision folder', () => {
		expect(readBoxes('vision', store({}))).toEqual([]);
	});
});

describe('checkVision with product boxes', () => {
	it('passes a box with no board', () => {
		const result = checkVision(
			'vision',
			store({ 'vision/box.md': '![](box.png)\n', 'vision/box.png': '' })
		);
		expect(result).toEqual({ hasBoard: false, boxCount: 1, problems: [] });
	});

	it('passes a box that has no image link yet', () => {
		expect(problemsOf({ 'vision/box.md': '# Recipe Box\n' })).toEqual([]);
	});

	it('reports an image file that is missing', () => {
		expect(problemsOf({ 'vision/box.md': '![](box.png)\n' })).toEqual([
			'vision/box.md: image "box.png" is missing'
		]);
	});

	it('reports more than one image', () => {
		expect(
			problemsOf({
				'vision/box.md': '![](a.png)\n![](b.png)\n',
				'vision/a.png': '',
				'vision/b.png': ''
			})
		).toEqual(['vision/box.md: has more than one image; a box shows one image']);
	});

	it('reports an image outside the vision folder', () => {
		expect(problemsOf({ 'vision/box.md': '![](../box.png)\n', 'box.png': '' })).toEqual([
			'vision/box.md: image "../box.png" must sit next to the box file'
		]);
	});

	it('reports an image that is not a photo', () => {
		expect(problemsOf({ 'vision/box.md': '![](box.svg)\n', 'vision/box.svg': '' })).toEqual([
			'vision/box.md: image "box.svg" is not a photo; use .png, .jpg, .jpeg, .gif or .webp'
		]);
	});
});
