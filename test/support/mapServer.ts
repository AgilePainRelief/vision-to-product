import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { type MapServerOptions, startMapServer } from '../../src/hosts/server.ts';
import type { ProductCopy } from './backlogCopy.ts';

export async function withMapServer(
	product: ProductCopy,
	run: (port: number) => Promise<void>,
	options: Omit<MapServerOptions, 'productDir' | 'port'> = {}
): Promise<void> {
	const server = startMapServer({ ...options, productDir: product.folders.productDir, port: 0 });
	try {
		await once(server, 'listening');
		await run((server.address() as AddressInfo).port);
	} finally {
		server.closeAllConnections();
		server.close();
		product.remove();
	}
}
