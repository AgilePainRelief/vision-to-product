import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Page, expect, test } from 'playwright/test';
import {
	DIAGRAMS_SCRIPT_FILE,
	DIAGRAMS_SCRIPT_FOLDER
} from '../../src/diagrams/renderDiagramsPage.ts';
import { ENGINEERING_DIR_NAME, VISION_DIR_NAME } from '../../src/files/folderNames.ts';
import { ENGINEERING_PATH, LIST_PATH, MAP_PATH, VISION_PATH } from '../../src/page/tools.ts';
import { drag } from '../support/drag.ts';
import { type RunningProduct, startBuiltMapServer } from '../support/builtMapServer.ts';

let product: RunningProduct;

test.beforeEach(async () => {
	product = await startBuiltMapServer();
});

test.afterEach(() => {
	product.stop();
});

function cardFile(name: string): string {
	return readFileSync(join(product.folders.backlogDir, `${name}.md`), 'utf8');
}

function productFile(...path: string[]): string {
	return readFileSync(join(product.folders.productDir, ...path), 'utf8');
}

async function open(page: Page, path: string): Promise<void> {
	await page.goto(product.addressOf(path));
}

test('a drag on the story map moves the card to another cell', async ({ page }) => {
	await open(page, MAP_PATH);
	const cell = page.locator('.cell[data-parent="keep-favourites"][data-slice="next"]');
	await drag(page.locator('.note[data-card="browse-by-category"]'), cell);
	await expect(cell.locator('.note[data-card="browse-by-category"]')).toBeVisible();
	await expect
		.poll(() => cardFile('browse-by-category'))
		.toContain('parent: "[[keep-favourites]]"');
	expect(cardFile('browse-by-category')).toContain('slice: next');
});

test('Undo puts a moved card back', async ({ page }) => {
	const before = cardFile('browse-by-category');
	await open(page, MAP_PATH);
	const cell = page.locator('.cell[data-parent="keep-favourites"][data-slice="next"]');
	await drag(page.locator('.note[data-card="browse-by-category"]'), cell);
	await page.getByRole('button', { name: 'Undo move of Browse by category' }).click();
	await expect(cell.locator('.note[data-card="browse-by-category"]')).toHaveCount(0);
	expect(cardFile('browse-by-category')).toBe(before);
});

test('the story map refuses an activity with steps dropped in a cell', async ({ page }) => {
	const before = cardFile('collect-recipes');
	await open(page, MAP_PATH);
	await page.locator('.note[data-card="collect-recipes"]').hover();
	await page.mouse.down();
	await page.locator('.cell[data-parent="search"][data-slice="first"]').hover();
	await page.locator('.cell[data-parent="search"][data-slice="first"]').hover();
	await expect(page.locator('.drop-hint.refused')).toContainText(
		"Move this activity's 2 steps first"
	);
	await page.mouse.up();
	await expect(page.locator('.activity-lane[data-card="collect-recipes"]')).toBeVisible();
	expect(cardFile('collect-recipes')).toBe(before);
});

test('a story dropped in a step lane becomes a step of that activity', async ({ page }) => {
	await open(page, MAP_PATH);
	await drag(
		page.locator('.note[data-card="cooking-timers"]'),
		page.locator('.step-lane[data-card="search"]')
	);
	await expect(page.locator('.step-lane[data-card="cooking-timers"]')).toBeVisible();
	await expect.poll(() => cardFile('cooking-timers')).toContain('type: step');
	expect(cardFile('cooking-timers')).toContain('parent: "[[find-a-recipe]]"');
	expect(cardFile('cooking-timers')).not.toContain('slice:');
});

test('a story dropped in an activity lane becomes an activity', async ({ page }) => {
	await open(page, MAP_PATH);
	await drag(
		page.locator('.note[data-card="cooking-timers"]'),
		page.locator('.activity-lane[data-card="plan-meals"]')
	);
	await expect(page.locator('.activity-lane[data-card="cooking-timers"]')).toBeVisible();
	await expect.poll(() => cardFile('cooking-timers')).toContain('type: activity');
	expect(cardFile('cooking-timers')).not.toContain('parent:');
});

test('a drag in the product backlog moves the story to another slice', async ({ page }) => {
	await open(page, LIST_PATH);
	const later = page.locator('.slice-list[data-slice="later"]');
	await drag(page.locator('.row[data-card="cooking-timers"]'), later.locator('ol'));
	await expect(later.locator('.row[data-card="cooking-timers"]')).toBeVisible();
	await expect.poll(() => cardFile('cooking-timers')).toContain('slice: later');
});

test('a drag on the engineering map moves the improvement to another cell', async ({ page }) => {
	const improvement = () => productFile(ENGINEERING_DIR_NAME, 'faster-start.md');
	await open(page, ENGINEERING_PATH);
	const cell = page.locator('.cell[data-parent="recipe-search"][data-horizon="now"]');
	await drag(page.locator('.note[data-card="faster-start"]'), cell);
	await expect(cell.locator('.note[data-card="faster-start"]')).toBeVisible();
	await expect.poll(improvement).toContain('parent: "[[recipe-search]]"');
	expect(improvement()).toContain('horizon: now');
});

test('a component dropped in the top row of the engineering map moves along it', async ({
	page
}) => {
	const component = () => productFile(ENGINEERING_DIR_NAME, 'mobile-app.md');
	await open(page, ENGINEERING_PATH);
	const lanes = page.locator('.component-lane');
	await expect(lanes.last()).toHaveAttribute('data-card', 'mobile-app');
	await drag(
		page.locator('.note[data-card="mobile-app"]'),
		page.locator('.component-lane[data-card="recipe-import"]')
	);
	await expect(lanes.last()).toHaveAttribute('data-card', 'recipe-search');
	await expect.poll(component).not.toContain('rank: 30');
	expect(component()).toContain('type: component');
});

test('Save in the card dialog writes the new title to the card file', async ({ page }) => {
	await open(page, `${MAP_PATH}#card=cooking-timers`);
	const dialog = page.locator('dialog.card');
	await dialog.getByRole('button', { name: 'Edit' }).click();
	await dialog.getByLabel('Title').fill('Kitchen timers');
	await dialog.getByRole('button', { name: 'Save' }).click();
	await expect(page.locator('.note[data-card="cooking-timers"]')).toContainText('Kitchen timers');
	expect(cardFile('cooking-timers')).toContain('title: Kitchen timers');
});

test('Save in the vision board dialog writes the section to the board file', async ({ page }) => {
	await open(page, VISION_PATH);
	await page.locator('.edit-board').click();
	const dialog = page.locator('dialog.board-dialog');
	await dialog.getByLabel('Business Goals').fill('Sell a meal kit each week.');
	await dialog.getByRole('button', { name: 'Save' }).click();
	await expect(dialog).toBeHidden();
	await expect(page.locator('.board')).toContainText('Sell a meal kit each week.');
	expect(productFile(VISION_DIR_NAME, 'board.md')).toContain('Sell a meal kit each week.');
});

async function focusOutline(page: Page, selector: string): Promise<string> {
	const control = page.locator(selector).first();
	await control.focus();
	return control.evaluate((element) =>
		element.matches(':focus-visible') ? getComputedStyle(element).outline : 'no keyboard focus'
	);
}

test('keyboard focus looks the same on a card, a sidebar link, a button and a product backlog link', async ({
	page
}) => {
	await open(page, MAP_PATH);
	await page.keyboard.press('Tab');
	const onCard = await focusOutline(page, '.note');
	expect(onCard).toContain('solid');
	expect(await focusOutline(page, '.sidebar-link')).toBe(onCard);
	expect(await focusOutline(page, '.button')).toBe(onCard);
	await open(page, LIST_PATH);
	await page.keyboard.press('Tab');
	expect(await focusOutline(page, '.row-link')).toBe(onCard);
});

test('the server sends the diagrams script', async ({ request }) => {
	const address = product.addressOf(`${DIAGRAMS_SCRIPT_FOLDER}${DIAGRAMS_SCRIPT_FILE}`);
	const script = await request.get(address);
	expect(script.headers()['content-type']).toContain('text/javascript');
	expect(await script.text()).not.toBe('');
});
