import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import type { FileStore } from './fileStore.ts';

export const diskFileStore: FileStore = {
	exists: (path) => existsSync(path),
	read: (path) => readFileSync(path, 'utf8'),
	write: (path, text) => writeFileSync(path, text),
	listFiles: (dir) =>
		readdirSync(dir, { withFileTypes: true })
			.filter((entry) => entry.isFile())
			.map((entry) => entry.name)
};
