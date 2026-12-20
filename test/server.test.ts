import { appendFileSync, renameSync } from 'node:fs';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { dirname, join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { describe, expect, it } from 'vitest';
import { ENGINEERING_DIR_NAME } from '../src/backlog/folderNames.ts';
import { startMapServer } from '../src/map/server.ts';
import { SETTINGS_FILE } from '../src/settings/settings.ts';
import { copyExampleProduct, copyFixtureBacklog } from './support/backlogCopy.ts';

const COPY_EVENTS_PASS_MS = 500;

async function nextEvent(port: number, change: () => void): Promise<string> {
	const events = await fetch(`http://127.0.0.1:${port}/events`);
	const reader = events.body?.getReader();
	change();
	const first = await reader?.read();
	await reader?.cancel();
	return new TextDecoder().decode(first?.value);
}

describe('startMapServer', () => {
	it(`tells the page when ${SETTINGS_FILE} changes`, async () => {
		const backlog = copyFixtureBacklog();
		await wait(COPY_EVENTS_PASS_MS);
		const server = startMapServer({ backlogDir: backlog.dir, port: 0 });
		try {
			await once(server, 'listening');
			const { port } = server.address() as AddressInfo;
			const events = await fetch(`http://127.0.0.1:${port}/events`);
			const reader = events.body?.getReader();
			appendFileSync(join(backlog.dir, '..', SETTINGS_FILE), '\n');
			const first = await reader?.read();
			expect(new TextDecoder().decode(first?.value)).toBe('data: changed\n\n');
			await reader?.cancel();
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
			expect(await nextEvent(port, () => appendFileSync(card, '\n'))).toBe('data: changed\n\n');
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
			expect(await nextEvent(port, () => appendFileSync(card, '\n'))).toBe('data: changed\n\n');
		} finally {
			server.closeAllConnections();
			server.close();
			backlog.remove();
		}
	});
});
