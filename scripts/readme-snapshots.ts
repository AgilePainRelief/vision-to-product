// Takes the story map and vision board snapshots that the README shows. Run it by hand when you want new ones.
import { once } from 'node:events';
import { chromium } from 'playwright';
import { DEFAULT_BACKLOG_DIR } from '../src/backlog/folderNames.ts';
import { MAP_PATH, VISION_PATH } from '../src/page/tools.ts';
import { startMapServer } from '../src/map/server.ts';

const PORT = 5199;
const ORIGIN = `http://127.0.0.1:${PORT}`;

const server = startMapServer({ backlogDir: DEFAULT_BACKLOG_DIR, port: PORT });
await once(server, 'listening');
const browser = await chromium.launch({ channel: 'chrome' });
try {
	const page = await browser.newPage({
		viewport: { width: 1400, height: 900 },
		deviceScaleFactor: 2
	});
	await page.goto(`${ORIGIN}${MAP_PATH}`);
	await page.screenshot({ path: 'docs/snapshots/story-map.png' });
	await page.goto(`${ORIGIN}${VISION_PATH}`);
	await page.locator('.board').screenshot({ path: 'docs/snapshots/vision-board.png' });
} finally {
	await browser.close();
	server.close();
}
process.exit(0);
