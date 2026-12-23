import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { join, resolve } from 'node:path';
import { type Locator, type Page, expect, test } from 'playwright/test';
import { BACKLOG_DIR_NAME } from '../../src/backlog/folderNames.ts';
import { MAP_SERVER_HOST } from '../../src/links.ts';
import { ENGINEERING_SCRIPT_PATH } from '../../src/engineering/renderEngineeringPage.ts';
import { LIST_SCRIPT_PATH } from '../../src/list/renderListPage.ts';
import { CLIENT_SCRIPT_PATH } from '../../src/map/render.ts';
import { RECENT_PRODUCTS_PATH } from '../../src/map/routes.ts';
import type { MapServer } from '../../src/map/server.ts';
import { OPEN_ANOTHER_PRODUCT, SIDEBAR_SCRIPT_PATH } from '../../src/page/layout.ts';
import {
	DIAGRAMS_PATH,
	ENGINEERING_PATH,
	LIST_PATH,
	MAP_PATH,
	VISION_PATH
} from '../../src/page/tools.ts';
import { VISION_SCRIPT_PATH } from '../../src/vision/renderVisionPage.ts';
import type { ProductCopy } from '../support/backlogCopy.ts';
import { screenshotProduct } from '../support/screenshotProduct.ts';

const BUILT_LIBRARY = '../../dist/index.js';
const CONTENT_ONLY = {
	fullPage: true,
	stylePath: resolve(import.meta.dirname, 'contentOnly.css')
};
const CARD = `${MAP_PATH}#card=import-from-a-website`;

let product: ProductCopy;
let server: MapServer;

test.beforeAll(async () => {
	const { startMapServer } = (await import(BUILT_LIBRARY)) as typeof import('../../src/index.ts');
	product = screenshotProduct();
	server = startMapServer({
		backlogDir: join(product.dir, BACKLOG_DIR_NAME),
		port: 0,
		fixHint: '',
		recentProductsFile: join(product.dir, 'recent-products.json')
	});
	await once(server, 'listening');
});

test.afterAll(() => {
	server.closeAllConnections();
	server.close();
	product.remove();
});

function addressOf(path: string): string {
	const { port } = server.address() as AddressInfo;
	return `http://${MAP_SERVER_HOST}:${port}${path}`;
}

async function open(page: Page, path: string): Promise<void> {
	await page.goto(addressOf(path));
}

for (const path of [
	CLIENT_SCRIPT_PATH,
	LIST_SCRIPT_PATH,
	SIDEBAR_SCRIPT_PATH,
	VISION_SCRIPT_PATH,
	ENGINEERING_SCRIPT_PATH
]) {
	test(`the server sends ${path}`, async ({ request }) => {
		const script = await request.get(addressOf(path));
		expect(script.headers()['content-type']).toContain('text/javascript');
		expect(await script.text()).not.toBe('');
	});
}

// Chrome redraws only the changed part of a dialog, and its text can then sit a fraction of a pixel off.
const REDRAW_WITHOUT_FOCUS = `(async () => {
	document.activeElement.blur();
	const nextFrame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
	const parts = document.querySelectorAll('html, dialog');
	for (const part of parts) part.style.visibility = 'hidden';
	await nextFrame();
	for (const part of parts) part.style.visibility = '';
	await nextFrame();
})()`;

async function expectDialog(dialog: Locator, name: string): Promise<void> {
	await expect(dialog).toBeVisible();
	await dialog.page().evaluate(REDRAW_WITHOUT_FOCUS);
	await expect(dialog).toHaveScreenshot([`look - ${name}.png`]);
}

test('story map, with the sidebar', async ({ page }) => {
	await page.setViewportSize({ width: 1720, height: 960 });
	await open(page, MAP_PATH);
	await expect(page).toHaveScreenshot(['look - story map.png'], { fullPage: true });
});

test('product backlog', async ({ page }) => {
	await open(page, LIST_PATH);
	await expect(page).toHaveScreenshot(['look - product backlog.png'], CONTENT_ONLY);
});

test('engineering map', async ({ page }) => {
	await open(page, ENGINEERING_PATH);
	await expect(page).toHaveScreenshot(['look - engineering map.png'], CONTENT_ONLY);
});

test('product vision', async ({ page }) => {
	await open(page, VISION_PATH);
	await expect(page).toHaveScreenshot(['look - product vision.png'], CONTENT_ONLY);
});

test('diagrams', async ({ page }) => {
	await open(page, DIAGRAMS_PATH);
	await expect(page.locator('.mermaid-drawing svg')).toBeVisible();
	await expect(page).toHaveScreenshot(['look - diagrams.png'], CONTENT_ONLY);
});

test('sidebar, closed', async ({ page }) => {
	await open(page, MAP_PATH);
	await page.locator('.sidebar-toggle').click();
	await expect(page.locator('.sidebar')).toHaveScreenshot(['look - sidebar closed.png']);
});

test('card dialog', async ({ page }) => {
	await open(page, CARD);
	await expectDialog(page.locator('dialog.card'), 'card dialog');
});

test('edit a card, with a title that breaks the format', async ({ page }) => {
	await open(page, CARD);
	const dialog = page.locator('dialog.card');
	await dialog.getByRole('button', { name: 'Edit' }).click();
	await dialog.getByLabel('Title').fill('Import: a recipe');
	await expectDialog(dialog, 'edit a card');
});

test('edit the vision board', async ({ page }) => {
	await page.setViewportSize({ width: 1400, height: 1100 });
	await open(page, VISION_PATH);
	await page.locator('.edit-board').click();
	const dialog = page.locator('dialog.board-dialog');
	await dialog.getByLabel('Business Goals').fill('');
	await expectDialog(dialog, 'edit the vision board');
});

test('open another product', async ({ page }) => {
	const products = [
		{ name: 'recipe-box', folder: '/projects/recipe-box', found: true },
		{ name: 'garden-planner/product', folder: '/projects/garden-planner/product', found: true },
		{ name: 'old-idea', folder: '/projects/old-idea', found: false }
	];
	await page.route(`**${RECENT_PRODUCTS_PATH}`, (route) =>
		route.fulfill({ json: { products, canChoose: false } })
	);
	await open(page, MAP_PATH);
	await page.getByRole('button', { name: OPEN_ANOTHER_PRODUCT }).click();
	const dialog = page.locator('dialog.products');
	await expectDialog(dialog, 'open another product');
});
