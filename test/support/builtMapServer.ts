import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import type { ProductFolders } from '../../src/files/productFolders.ts';
import { MAP_SERVER_HOST } from '../../src/links.ts';
import { EVENTS_PATH } from '../../src/page/routes.ts';
import { type ProductCopy, copyExampleProduct } from './backlogCopy.ts';

const BUILT_LIBRARY = '../../dist/index.js';
const QUIET_MS = 400;

// The server reports the fresh copy of the product as a change, and a page redraws on each report.
async function untilNoChangeIsReported(eventsAddress: string): Promise<void> {
	const events = (await fetch(eventsAddress)).body?.getReader();
	if (!events) throw new Error('The server sends no events');
	let isQuiet = false;
	while (!isQuiet) {
		const quiet = new Promise<'quiet'>((resolve) =>
			setTimeout(() => {
				resolve('quiet');
			}, QUIET_MS)
		);
		isQuiet = (await Promise.race([events.read(), quiet])) === 'quiet';
	}
	await events.cancel();
}

export interface RunningProduct {
	folders: ProductFolders;
	addressOf(path: string): string;
	stop(): void;
}

export async function startBuiltMapServer(): Promise<RunningProduct> {
	const { startMapServer } = (await import(BUILT_LIBRARY)) as typeof import('../../src/index.ts');
	const product: ProductCopy = copyExampleProduct();
	const server = startMapServer({
		productDir: product.folders.productDir,
		port: 0,
		fixHint: '',
		recentProductsFile: join(product.folders.productDir, 'recent-products.json')
	});
	await once(server, 'listening');
	const { port } = server.address() as AddressInfo;
	const addressOf = (path: string): string => `http://${MAP_SERVER_HOST}:${port}${path}`;
	await untilNoChangeIsReported(addressOf(EVENTS_PATH));
	return {
		folders: product.folders,
		addressOf,
		stop() {
			server.closeAllConnections();
			server.close();
			product.remove();
		}
	};
}
