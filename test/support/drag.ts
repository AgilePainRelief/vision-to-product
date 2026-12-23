import type { Locator } from 'playwright/test';

// Chrome sends the drop only after a dragover at the drop target, and a single pointer move does not always send one. So the pointer moves there in steps.
export async function drag(source: Locator, target: Locator): Promise<void> {
	const { mouse } = source.page();
	await target.scrollIntoViewIfNeeded();
	await source.hover();
	const box = await target.boundingBox();
	if (!box) throw new Error('The drop target is not on the page');
	const centreX = box.x + box.width / 2;
	const centreY = box.y + box.height / 2;
	await mouse.down();
	await mouse.move(centreX, centreY - 4, { steps: 8 });
	await mouse.move(centreX, centreY, { steps: 4 });
	await mouse.up();
}
