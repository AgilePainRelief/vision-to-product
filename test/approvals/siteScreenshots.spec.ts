import { expect, test } from 'playwright/test';
import type { PreviewServer } from 'vite';
import { addressOn, startBuiltSite } from '../support/builtSite.ts';

const PAGES = { 'home page': '', 'get started': 'get-started/', 'web app': 'app/' };

let site: PreviewServer;

test.beforeAll(async () => {
	site = await startBuiltSite();
});

test.afterAll(() => site.close());

for (const [name, path] of Object.entries(PAGES)) {
	test(`site: ${name}`, async ({ page }) => {
		await page.goto(addressOn(site, path));
		await expect(page).toHaveScreenshot([`look - site ${name}.png`], { fullPage: true });
	});
}
