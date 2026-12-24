// The product that the screenshots show: the example, with product boxes, and due dates that read the same on any day.

import { copyFileSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ENGINEERING_DIR_NAME } from '../../src/files/folderNames.ts';
import { EXAMPLES, type ScratchFolder, scratchFolder } from './backlogCopy.ts';
import { CHOSEN_PRODUCT_BOX_PATH, inBacklog, inVision } from './paths.ts';

const PHOTO = resolve(import.meta.dirname, '../approvals/product-box-photo.png');
const CARDS_WITH_DUE_DATES = {
	'import-from-a-website.md': '2020-09-30',
	'search-by-ingredient.md': '2099-10-15',
	'weekly-meal-plan.md': '2099-12-10'
};

export function screenshotProduct(): ScratchFolder {
	const { dir: scratch, remove } = scratchFolder();
	const dir = join(scratch, 'recipe-box');
	cpSync(EXAMPLES, dir, { recursive: true });
	copyFileSync(PHOTO, join(dir, inVision('box.png')));
	writeFileSync(join(dir, CHOSEN_PRODUCT_BOX_PATH), '# Dinner in a box\n\n![The front](box.png)\n');
	writeFileSync(join(dir, inVision('product-box-sketch.md')), '# The first sketch\n');
	for (const [card, dueDate] of Object.entries(CARDS_WITH_DUE_DATES)) {
		setDueDate(join(dir, inBacklog(card)), dueDate);
	}
	setDueDate(join(dir, ENGINEERING_DIR_NAME, 'index-ingredients.md'), '2099-10-01');
	return { dir, remove };
}

function setDueDate(path: string, dueDate: string): void {
	writeFileSync(
		path,
		readFileSync(path, 'utf8').replace(/^due_date: .+$/m, `due_date: ${dueDate}`)
	);
}
