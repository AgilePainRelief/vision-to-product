import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { type Page, expect, test } from 'playwright/test';
import { type PreviewServer, preview } from 'vite';
import { drag } from '../support/drag.ts';
import { EXAMPLES } from '../support/backlogCopy.ts';

let site: PreviewServer;

test.beforeAll(async () => {
	site = await preview({
		configFile: 'vite.web.config.ts',
		preview: { port: 0, open: false },
		logLevel: 'error'
	});
});

test.afterAll(() => site.close());

async function open(page: Page, path: string): Promise<void> {
	await page.goto(`${site.resolvedUrls?.local[0] ?? ''}${path}`);
}

const TO_NEXT = '.cell[data-parent="keep-favourites"][data-slice="next"]';
const BROWSE = '.note[data-card="browse-by-category"]';

test('a drag in the demo moves the card, and Undo puts it back', async ({ page }) => {
	await open(page, 'demo/');
	await drag(page.locator(BROWSE), page.locator(TO_NEXT));
	await expect(page.locator(TO_NEXT).locator(BROWSE)).toBeVisible();
	await page.getByRole('button', { name: 'Undo move of Browse by category' }).click();
	await expect(page.locator(TO_NEXT).locator(BROWSE)).toHaveCount(0);
});

test('the demo keeps a move when the page loads again', async ({ page }) => {
	await open(page, 'demo/');
	await drag(page.locator(BROWSE), page.locator(TO_NEXT));
	await expect(page.locator(TO_NEXT).locator(BROWSE)).toBeVisible();
	await page.reload();
	await expect(page.locator(TO_NEXT).locator(BROWSE)).toBeVisible();
});

for (const path of ['map/', 'engineering/']) {
	test(`a drag on the published page ${path} changes nothing`, async ({ page }) => {
		await open(page, path);
		const map = page.locator('.map');
		await expect(map.locator('.note').first()).toBeVisible();
		await expect(page.locator('[draggable="true"]')).toHaveCount(0);
		const before = await map.innerHTML();
		await drag(map.locator('.cell .note').first(), map.locator('.cell').last());
		expect(await map.innerHTML()).toBe(before);
	});
}

test('a drag on the published product backlog changes nothing', async ({ page }) => {
	await open(page, 'backlog/');
	const list = page.locator('.backlog-list');
	await expect(list.locator('.row').first()).toBeVisible();
	await expect(page.locator('[draggable="true"]')).toHaveCount(0);
	const before = await list.innerHTML();
	await drag(list.locator('.row').first(), list.locator('ol').last());
	expect(await list.innerHTML()).toBe(before);
});

test('the published vision page has no Edit button', async ({ page }) => {
	await open(page, 'vision/');
	await expect(page.locator('.board')).toBeVisible();
	await expect(page.locator('.edit-board')).toHaveCount(0);
});

function exampleFiles(dir = EXAMPLES): [string, string][] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return exampleFiles(path);
		return [[relative(EXAMPLES, path).split('\\').join('/'), readFileSync(path, 'utf8')]];
	});
}

// A test cannot click the system's folder dialog, so the dialog gives a folder in the browser's private storage.
async function pickExampleFolder(page: Page): Promise<void> {
	await page.evaluate(async (files) => {
		const root = await navigator.storage.getDirectory();
		const project = await root.getDirectoryHandle('recipe-box', { create: true });
		for (const [path, text] of files) {
			const names = ['product', ...path.split('/')];
			let folder = project;
			for (const name of names.slice(0, -1)) {
				folder = await folder.getDirectoryHandle(name, { create: true });
			}
			const file = await folder.getFileHandle(names.at(-1) ?? '', { create: true });
			const writable = await file.createWritable();
			await writable.write(text);
			await writable.close();
		}
		window.showDirectoryPicker = () => Promise.resolve(project);
	}, exampleFiles());
}

function fileInPickedFolder(page: Page, path: string): Promise<string> {
	return page.evaluate(async (names) => {
		let folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('recipe-box');
		for (const name of names.slice(0, -1)) folder = await folder.getDirectoryHandle(name);
		return (await (await folder.getFileHandle(names.at(-1) ?? '')).getFile()).text();
	}, path.split('/'));
}

test('the web app opens a project folder and saves a drag to the card file', async ({ page }) => {
	await open(page, 'app/');
	await pickExampleFolder(page);
	await page.getByRole('button', { name: 'Open project folder' }).click();
	await expect(page.locator('.sidebar-footer .check')).toContainText('cards follow the rules');
	await drag(page.locator(BROWSE), page.locator(TO_NEXT));
	await expect(page.locator(TO_NEXT).locator(BROWSE)).toBeVisible();
	await expect
		.poll(() => fileInPickedFolder(page, 'product/backlog/browse-by-category.md'))
		.toContain('parent: "[[keep-favourites]]"');
});

test('the web app saves an edit to the card file', async ({ page }) => {
	await open(page, 'app/');
	await pickExampleFolder(page);
	await page.getByRole('button', { name: 'Open project folder' }).click();
	await page.locator('.note[data-card="cooking-timers"]').click();
	const dialog = page.locator('dialog.card');
	await dialog.getByRole('button', { name: 'Edit' }).click();
	await dialog.getByLabel('Title').fill('Kitchen timers');
	await dialog.getByRole('button', { name: 'Save' }).click();
	await expect(page.locator('.note[data-card="cooking-timers"]')).toContainText('Kitchen timers');
	await expect
		.poll(() => fileInPickedFolder(page, 'product/backlog/cooking-timers.md'))
		.toContain('title: Kitchen timers');
});

test('the web app says when a folder holds no product folder', async ({ page }) => {
	await open(page, 'app/');
	await page.evaluate(async () => {
		const root = await navigator.storage.getDirectory();
		const empty = await root.getDirectoryHandle('empty-project', { create: true });
		window.showDirectoryPicker = () => Promise.resolve(empty);
	});
	await page.getByRole('button', { name: 'Open project folder' }).click();
	await expect(page.locator('.start')).toContainText('empty-project holds no product folder yet.');
});

test('the web app says when the folder it opened last time is gone', async ({ page }) => {
	await open(page, 'app/');
	await pickExampleFolder(page);
	await page.getByRole('button', { name: 'Open project folder' }).click();
	await expect(page.locator('.sidebar-footer .check')).toBeVisible();
	await page.evaluate(async () => {
		const root = await navigator.storage.getDirectory();
		await root.removeEntry('recipe-box', { recursive: true });
	});
	await page.reload();
	await expect(page.locator('.start .error')).toContainText('cannot be opened');
	await expect(page.getByRole('button', { name: 'Open project folder' })).toBeVisible();
});
