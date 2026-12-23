import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { type MapServerOptions, startMapServer } from '../../src/map/server.ts';
import type { ProductCopy } from './backlogCopy.ts';

export async function withMapServer(
	product: ProductCopy,
	run: (port: number) => Promise<void>,
	options: Omit<MapServerOptions, 'backlogDir' | 'port'> = {}
): Promise<void> {
	const server = startMapServer({ ...options, backlogDir: product.dir, port: 0 });
	try {
		await once(server, 'listening');
		await run((server.address() as AddressInfo).port);
	} finally {
		server.closeAllConnections();
		server.close();
		product.remove();
	}
}
