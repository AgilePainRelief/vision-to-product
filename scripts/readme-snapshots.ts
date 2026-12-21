// Takes the snapshots that the README and the home page show, from the built map. Run it by hand when you want new ones.
import { type ChildProcess, spawn } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';
import { chromium } from 'playwright';
import { MAP_SERVER_HOST } from '../src/links.ts';
import { MAP_PATH, VISION_PATH } from '../src/page/tools.ts';

const PRODUCT_PORT = 5199;
const EXAMPLE_PORT = 5198;
const EXAMPLE_CARD = 'import-from-a-website';
const START_ATTEMPTS = 50;
const START_WAIT_MS = 100;

function origin(port: number): string {
	return `http://${MAP_SERVER_HOST}:${port}`;
}

function startMap(port: number, ...options: string[]): ChildProcess {
	return spawn('node', ['dist/cli.js', 'map', '--port', String(port), ...options], {
		stdio: 'inherit'
	});
}

async function waitUntilServing(url: string): Promise<void> {
	for (let i = 0; i < START_ATTEMPTS; i++) {
		const response = await fetch(url).catch(() => null);
		if (response?.ok) return;
		await setTimeout(START_WAIT_MS);
	}
	throw new Error(`The story map did not start at ${url}`);
}

const servers = [startMap(PRODUCT_PORT), startMap(EXAMPLE_PORT, '--dir', 'examples')];
try {
	await waitUntilServing(`${origin(PRODUCT_PORT)}${MAP_PATH}`);
	await waitUntilServing(`${origin(EXAMPLE_PORT)}${MAP_PATH}`);
	const browser = await chromium.launch({ channel: 'chrome' });
	try {
		const page = await browser.newPage({
			viewport: { width: 1400, height: 900 },
			deviceScaleFactor: 2
		});
		await page.goto(`${origin(PRODUCT_PORT)}${MAP_PATH}`);
		await page.screenshot({ path: 'docs/snapshots/story-map.png' });
		await page.goto(`${origin(PRODUCT_PORT)}${VISION_PATH}`);
		await page.locator('.board').screenshot({ path: 'docs/snapshots/vision-board.png' });
		await page.goto(`${origin(EXAMPLE_PORT)}${MAP_PATH}#card=${EXAMPLE_CARD}`);
		const card = page.locator('dialog.card');
		await card.waitFor();
		await page.evaluate('document.activeElement.blur()');
		await card.screenshot({ path: 'docs/snapshots/card.png' });
	} finally {
		await browser.close();
	}
} finally {
	for (const server of servers) server.kill();
}
