import { appendFileSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { describe, expect, it } from 'vitest';
import { DIAGRAMS_DIR_NAME, ENGINEERING_DIR_NAME } from '../src/backlog/folderNames.ts';
import { readRecentProducts, rememberProduct } from '../src/map/recentProducts.ts';
import {
	CARD_PATH,
	CHOOSE_PRODUCT_PATH,
	EDIT_CARD_PATH,
	MOVE_PATH,
	OPEN_PRODUCT_PATH,
	RECENT_PRODUCTS_PATH,
	UNDO_PATH
} from '../src/map/routes.ts';
import { startMapServer } from '../src/map/server.ts';
import { DIAGRAMS_PATH, LIST_PATH } from '../src/page/tools.ts';
import { SETTINGS_FILE } from '../src/settings/settings.ts';
import { copyExampleProduct, copyFixtureBacklog, scratchFolder } from './support/backlogCopy.ts';

const COPY_EVENTS_PASS_MS = 500;
const APPEND_AGAIN_MS = 300;

function postJson(port: number, path: string, body: unknown): Promise<Response> {
	return fetch(`http://127.0.0.1:${port}${path}`, {
		method: 'POST',
		headers: { origin: `http://127.0.0.1:${port}`, 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});
}

async function nextEvent(port: number, change: () => void): Promise<string> {
	const events = await fetch(`http://127.0.0.1:${port}/events`);
	const reader = events.body?.getReader();
	change();
	const first = await reader?.read();
	await reader?.cancel();
	return new TextDecoder().decode(first?.value);
}

// A watcher can miss a change made just after it starts, so the change repeats until the page hears one.
async function nextEventAfterAppend(port: number, file: string): Promise<string> {
	const append = (): void => appendFileSync(file, '\n');
	const again = setInterval(append, APPEND_AGAIN_MS);
	try {
		return await nextEvent(port, append);
	} finally {
		clearInterval(again);
	}
}

describe('startMapServer', () => {
	it(`tells the page when ${SETTINGS_FILE} changes`, async () => {
		const backlog = copyFixtureBacklog();
		await wait(COPY_EVENTS_PASS_MS);
		const server = startMapServer({ backlogDir: backlog.dir, port: 0 });
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			const settings = join(backlog.dir, '..', SETTINGS_FILE);
			expect(await nextEventAfterAppend(port, settings)).toBe('data: changed\n\n');
		} finally {
			server.closeAllConnections();
			server.close();
			backlog.remove();
		}
	});

	it('accepts a change from its own page when it picks its own port', async () => {
		const backlog = copyFixtureBacklog();
		const server = startMapServer({ backlogDir: backlog.dir, port: 0 });
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			const undo = await fetch(`http://127.0.0.1:${port}${UNDO_PATH}`, {
				method: 'POST',
				headers: { origin: `http://127.0.0.1:${port}`, 'content-type': 'application/json' },
				body: '{}'
			});
			expect(await undo.text()).toBe('There is nothing to undo');
		} finally {
			server.closeAllConnections();
			server.close();
			backlog.remove();
		}
	});

	it('serves the product backlog', async () => {
		const backlog = copyExampleProduct();
		const server = startMapServer({ backlogDir: backlog.dir, port: 0 });
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			const page = await fetch(`http://127.0.0.1:${port}${LIST_PATH}`);
			expect(await page.text()).toContain('Step by step cooking view');
		} finally {
			server.closeAllConnections();
			server.close();
			backlog.remove();
		}
	});

	it('serves the engineering map, and opens an improvement card', async () => {
		const backlog = copyExampleProduct();
		const server = startMapServer({ backlogDir: backlog.dir, port: 0 });
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			const page = await fetch(`http://127.0.0.1:${port}/engineering`);
			expect(await page.text()).toContain('Read recipe data, not the page layout');
			const card = await fetch(`http://127.0.0.1:${port}/card/read-recipe-data`);
			expect(await card.json()).toMatchObject({ readable: true, typeLabel: 'Improvement' });
		} finally {
			server.closeAllConnections();
			server.close();
			backlog.remove();
		}
	});

	it('tells the page when an engineering card changes', async () => {
		const backlog = copyExampleProduct();
		await wait(COPY_EVENTS_PASS_MS);
		const server = startMapServer({ backlogDir: backlog.dir, port: 0 });
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			const card = join(backlog.dir, '..', ENGINEERING_DIR_NAME, 'recipe-import.md');
			expect(await nextEventAfterAppend(port, card)).toBe('data: changed\n\n');
		} finally {
			server.closeAllConnections();
			server.close();
			backlog.remove();
		}
	});

	it('tells the page when the backlog folder appears, then when its cards change', async () => {
		const backlog = copyFixtureBacklog();
		const parked = join(dirname(backlog.dir), 'parked');
		renameSync(backlog.dir, parked);
		await wait(COPY_EVENTS_PASS_MS);
		const server = startMapServer({ backlogDir: backlog.dir, port: 0 });
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			expect(await nextEvent(port, () => renameSync(parked, backlog.dir))).toBe(
				'data: changed\n\n'
			);
			await wait(COPY_EVENTS_PASS_MS);
			const card = join(backlog.dir, 'confirm-email.md');
			expect(await nextEventAfterAppend(port, card)).toBe('data: changed\n\n');
		} finally {
			server.closeAllConnections();
			server.close();
			backlog.remove();
		}
	});
});

describe('startMapServer with diagrams', () => {
	const EXAMPLE_DIAGRAM = 'cook-more-often.md';
	const IMAGE = 'tree & roots.svg';
	const SVG = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';

	async function withDiagrams(
		check: (origin: string, port: number, diagramsDir: string) => Promise<void>
	): Promise<void> {
		const product = copyExampleProduct();
		const diagramsDir = join(dirname(product.dir), DIAGRAMS_DIR_NAME);
		writeFileSync(join(diagramsDir, IMAGE), SVG);
		await wait(COPY_EVENTS_PASS_MS);
		const server = startMapServer({ backlogDir: product.dir, port: 0 });
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			await check(`http://127.0.0.1:${port}`, port, diagramsDir);
		} finally {
			server.closeAllConnections();
			server.close();
			product.remove();
		}
	}

	it('serves each image at the address the page gives it, with its scripts stopped', async () => {
		await withDiagrams(async (origin) => {
			const page = await (await fetch(`${origin}${DIAGRAMS_PATH}`)).text();
			const src = /<img src="([^"]+)"/.exec(page)?.[1] ?? '';
			const image = await fetch(`${origin}${src}`);
			expect(await image.text()).toBe(SVG);
			expect(image.headers.get('content-type')).toBe('image/svg+xml');
			expect(image.headers.get('content-security-policy')).toBe('sandbox');
		});
	});

	it('serves no file outside the diagrams folder, and no file that is not an image', async () => {
		await withDiagrams(async (origin) => {
			for (const name of ['../product.yml', '../vision/box.png', EXAMPLE_DIAGRAM]) {
				const missing = await fetch(`${origin}${DIAGRAMS_PATH}/${encodeURIComponent(name)}`);
				expect(missing.status, name).toBe(404);
			}
		});
	});

	it('tells the page when a diagram changes', async () => {
		await withDiagrams(async (_origin, port, diagramsDir) => {
			const event = await nextEventAfterAppend(port, join(diagramsDir, EXAMPLE_DIAGRAM));
			expect(event).toBe('data: changed\n\n');
		});
	});
});

describe('startMapServer with a list of recent products', () => {
	const RECIPE_CARD_TEXT = 'Read recipe data, not the page layout';

	async function withTwoProducts(
		check: (port: number, recipes: string, recentFile: string) => Promise<void>,
		chooseFolder?: () => Promise<string | undefined>
	): Promise<void> {
		const shop = copyFixtureBacklog();
		const recipes = copyExampleProduct();
		const scratch = scratchFolder();
		const recentFile = join(scratch.dir, 'recent-products.json');
		rememberProduct(recentFile, dirname(recipes.dir));
		const server = startMapServer({
			backlogDir: shop.dir,
			port: 0,
			recentProductsFile: recentFile,
			...(chooseFolder ? { chooseFolder } : {})
		});
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			await check(port, dirname(recipes.dir), recentFile);
		} finally {
			server.closeAllConnections();
			server.close();
			shop.remove();
			recipes.remove();
			scratch.remove();
		}
	}

	it('puts the product it starts on at the top of the list, and names it in the sidebar', async () => {
		await withTwoProducts(async (port, _recipes, recentFile) => {
			const [top] = readRecentProducts(recentFile);
			const page = await fetch(`http://127.0.0.1:${port}/`);
			expect(await page.text()).toContain(`<strong>${top?.name}</strong>`);
		});
	});

	it('lists the other recent products', async () => {
		await withTwoProducts(async (port, recipes) => {
			const recent = await fetch(`http://127.0.0.1:${port}${RECENT_PRODUCTS_PATH}`);
			expect(await recent.json()).toMatchObject({
				products: [{ folder: recipes, found: true }],
				canChoose: false
			});
		});
	});

	it('opens a recent product on request', async () => {
		await withTwoProducts(async (port, recipes, recentFile) => {
			const opened = await postJson(port, OPEN_PRODUCT_PATH, { folder: recipes });
			expect(opened.status).toBe(200);
			const page = await fetch(`http://127.0.0.1:${port}/engineering`);
			expect(await page.text()).toContain(RECIPE_CARD_TEXT);
			expect(readRecentProducts(recentFile)[0]?.folder).toBe(recipes);
		});
	});

	it('refuses to open a folder that is not in the list', async () => {
		await withTwoProducts(async (port, recipes) => {
			const refused = await postJson(port, OPEN_PRODUCT_PATH, { folder: join(recipes, '..') });
			expect(refused.status).toBe(400);
			const page = await fetch(`http://127.0.0.1:${port}/engineering`);
			expect(await page.text()).not.toContain(RECIPE_CARD_TEXT);
		});
	});

	it('opens the folder that the host chooses', async () => {
		let chosen = '';
		await withTwoProducts(
			async (port, recipes) => {
				chosen = recipes;
				const recent = await fetch(`http://127.0.0.1:${port}${RECENT_PRODUCTS_PATH}`);
				expect(await recent.json()).toMatchObject({ canChoose: true });
				expect((await postJson(port, CHOOSE_PRODUCT_PATH, {})).status).toBe(200);
				const page = await fetch(`http://127.0.0.1:${port}/engineering`);
				expect(await page.text()).toContain(RECIPE_CARD_TEXT);
			},
			async () => chosen
		);
	});
});

describe('startMapServer reads a change', () => {
	async function withServer(run: (port: number, backlogDir: string) => Promise<void>) {
		const backlog = copyExampleProduct();
		const server = startMapServer({ backlogDir: backlog.dir, port: 0 });
		try {
			await once(server, 'listening');
			await run((server.address() as AddressInfo).port, backlog.dir);
		} finally {
			server.closeAllConnections();
			server.close();
			backlog.remove();
		}
	}

	const TIMERS_TO_LATER = {
		card: 'cooking-timers',
		type: 'story',
		parent: 'follow-the-recipe',
		slice: 'later'
	};

	it('writes a posted move to the card file', () =>
		withServer(async (port, backlogDir) => {
			const moved = await postJson(port, MOVE_PATH, TIMERS_TO_LATER);
			expect(moved.status).toBe(200);
			expect(await moved.json()).toEqual({ written: 1 });
			expect(readFileSync(join(backlogDir, 'cooking-timers.md'), 'utf8')).toContain('slice: later');
		}));

	it('writes a posted edit to the card file', () =>
		withServer(async (port, backlogDir) => {
			const file = join(backlogDir, 'cooking-timers.md');
			const card = (await (
				await fetch(`http://127.0.0.1:${port}${CARD_PATH}cooking-timers`)
			).json()) as { fileText: string; sections: unknown };
			const edit = {
				card: 'cooking-timers',
				before: card.fileText,
				title: 'Kitchen timers',
				sections: card.sections
			};
			const edited = await postJson(port, EDIT_CARD_PATH, edit);
			expect(edited.status).toBe(200);
			expect(readFileSync(file, 'utf8')).toContain('title: Kitchen timers');
		}));

	it('answers a refused move with the reason, and writes nothing', () =>
		withServer(async (port, backlogDir) => {
			const file = join(backlogDir, 'cooking-timers.md');
			const before = readFileSync(file, 'utf8');
			const refused = await postJson(port, MOVE_PATH, { ...TIMERS_TO_LATER, slice: 'never' });
			expect(refused.status).toBe(400);
			expect(await refused.text()).toBe('Unknown slice "never"');
			expect(readFileSync(file, 'utf8')).toBe(before);
		}));

	it.each([
		['another origin', { origin: 'http://example.com', 'content-type': 'application/json' }],
		['no JSON content type', { 'content-type': 'text/plain' }]
	])('forbids a change from %s', (_name, headers) =>
		withServer(async (port, backlogDir) => {
			const file = join(backlogDir, 'cooking-timers.md');
			const before = readFileSync(file, 'utf8');
			const origin = `http://127.0.0.1:${port}`;
			const forbidden = await fetch(`${origin}${MOVE_PATH}`, {
				method: 'POST',
				headers: { origin, ...headers },
				body: JSON.stringify(TIMERS_TO_LATER)
			});
			expect(forbidden.status).toBe(403);
			expect(readFileSync(file, 'utf8')).toBe(before);
		})
	);

	it('refuses a body that is too large', () =>
		withServer(async (port) => {
			const tooLarge = await postJson(port, MOVE_PATH, { card: 'x'.repeat(1_000_001) });
			expect(tooLarge.status).toBe(413);
			expect(await tooLarge.text()).toBe('Request too large');
		}));

	it('refuses a body that is not JSON', () =>
		withServer(async (port) => {
			const origin = `http://127.0.0.1:${port}`;
			const notJson = await fetch(`${origin}${MOVE_PATH}`, {
				method: 'POST',
				headers: { origin, 'content-type': 'application/json' },
				body: '{ card:'
			});
			expect(notJson.status).toBe(400);
		}));

	it('allows no POST to an address that takes no change', () =>
		withServer(async (port) => {
			expect((await postJson(port, '/no-such-change', {})).status).toBe(405);
		}));
});
