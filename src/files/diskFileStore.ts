import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import type { FileStore } from './fileStore.ts';

export const diskFileStore: FileStore = {
	exists: (path) => existsSync(path),
	read: (path) => readFileSync(path, 'utf8'),
	write(path, text) {
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, text);
	},
	remove: (path) => {
		rmSync(path);
	},
	listFilesUnder: (dir) =>
		readdirSync(dir, { withFileTypes: true, recursive: true })
			.filter((entry) => entry.isFile())
			.map((entry) => relative(dir, join(entry.parentPath, entry.name)).split('\\').join('/')),
	locate: (path) => resolve(path)
};
