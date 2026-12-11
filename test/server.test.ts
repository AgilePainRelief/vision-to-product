import { appendFileSync } from 'node:fs';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { describe, expect, it } from 'vitest';
import { startMapServer } from '../src/map/server.ts';
import { SETTINGS_FILE } from '../src/settings/settings.ts';
import { copyFixtureBacklog } from './support/backlogCopy.ts';

const COPY_EVENTS_PASS_MS = 500;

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
});
