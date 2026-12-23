import { expect, test } from 'playwright/test';
import { type PreviewServer, preview } from 'vite';

const PAGES = { 'home page': '', 'get started': 'get-started/', 'web app': 'app/' };

let site: PreviewServer;

test.beforeAll(async () => {
	site = await preview({
		configFile: 'vite.web.config.ts',
		preview: { port: 0, open: false },
		logLevel: 'error'
	});
});

test.afterAll(() => site.close());

for (const [name, path] of Object.entries(PAGES)) {
	test(`site: ${name}`, async ({ page }) => {
		await page.goto(`${site.resolvedUrls?.local[0] ?? ''}${path}`);
		await expect(page).toHaveScreenshot([`look - site ${name}.png`], { fullPage: true });
	});
}
