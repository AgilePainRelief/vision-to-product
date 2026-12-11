// Takes the story map and vision board snapshots that the README shows, from the built map. Run it by hand when you want new ones.
import { spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { chromium } from 'playwright';
import { LOCAL_MAP_HOST } from '../src/links.ts';
import { MAP_PATH, VISION_PATH } from '../src/page/tools.ts';

const PORT = 5199;
const ORIGIN = `http://${LOCAL_MAP_HOST}:${PORT}`;
const START_ATTEMPTS = 50;
const START_WAIT_MS = 100;

async function waitUntilServing(url: string): Promise<void> {
	for (let i = 0; i < START_ATTEMPTS; i++) {
		const response = await fetch(url).catch(() => null);
		if (response?.ok) return;
		await setTimeout(START_WAIT_MS);
	}
	throw new Error(`The story map did not start at ${url}`);
}

const server = spawn('node', ['dist/cli.js', 'map', '--port', String(PORT)], { stdio: 'inherit' });
try {
	await waitUntilServing(`${ORIGIN}${MAP_PATH}`);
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
	}
} finally {
	server.kill();
}
