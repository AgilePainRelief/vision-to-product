import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { FileStore } from './fileStore.ts';

export const diskFileStore: FileStore = {
	exists: (path) => existsSync(path),
	read: (path) => readFileSync(path, 'utf8'),
	write: (path, text) => writeFileSync(path, text),
	listFilesUnder: (dir) =>
		readdirSync(dir, { withFileTypes: true, recursive: true })
			.filter((entry) => entry.isFile())
			.map((entry) => relative(dir, join(entry.parentPath, entry.name)).split('\\').join('/'))
};
