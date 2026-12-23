import { defineConfig } from 'playwright/test';

export default defineConfig({
	testDir: 'test/approvals',
	testMatch: '*.spec.ts',
	outputDir: 'tmp/screenshots/results',
	snapshotPathTemplate: '{testDir}/approved/{arg}{ext}',
	reporter: [['list'], ['html', { outputFolder: 'tmp/screenshots/report', open: 'never' }]],
	expect: { toHaveScreenshot: { stylePath: 'test/approvals/withoutVersion.css' } },
	use: { channel: 'chrome', viewport: { width: 1400, height: 900 } }
});
