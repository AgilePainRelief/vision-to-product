import { defineConfig } from 'playwright/test';

export default defineConfig({
	testDir: 'test/browser',
	testMatch: '*.spec.ts',
	outputDir: 'tmp/browser/results',
	reporter: [['list'], ['html', { outputFolder: 'tmp/browser/report', open: 'never' }]],
	forbidOnly: true,
	use: { channel: 'chrome', viewport: { width: 1720, height: 960 } }
});
