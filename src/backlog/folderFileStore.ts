// A FileStore over a folder opened in the browser: it holds the files in memory and writes each change to the folder.

import { type FileStore, fileName, memoryFileStore } from './fileStore.ts';
import { BACKLOG_DIR_NAME, VISION_DIR_NAME } from './folderNames.ts';

export interface FolderEntry {
	readonly kind: 'file' | 'directory';
	readonly name: string;
}

export interface FileHandle {
	getFile(): Promise<{ text(): Promise<string> }>;
	createWritable(): Promise<{ write(text: string): Promise<void>; close(): Promise<void> }>;
}

export interface FolderHandle {
	values(): AsyncIterable<FolderEntry>;
	getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<FolderHandle>;
	getFileHandle(name: string, options?: { create?: boolean }): Promise<FileHandle>;
}

export interface FolderFileStore extends FileStore {
	isSaving(): boolean;
	/** Settles once every write so far is on disk; rejects with the first write that failed. */
	saved(): Promise<void>;
}

export async function hasFolder(folder: FolderHandle, name: string): Promise<boolean> {
	for await (const entry of folder.values()) {
		if (entry.kind === 'directory' && entry.name === name) return true;
	}
	return false;
}

export async function holdsBacklogOrVision(folder: FolderHandle): Promise<boolean> {
	return (await hasFolder(folder, BACKLOG_DIR_NAME)) || (await hasFolder(folder, VISION_DIR_NAME));
}

async function readTree(
	folder: FolderHandle,
	prefix: string,
	readsAsEmpty: (name: string) => boolean,
	files: Map<string, string>
): Promise<void> {
	for await (const entry of folder.values()) {
		if (entry.name.startsWith('.')) continue;
		const path = `${prefix}/${entry.name}`;
		if (entry.kind === 'directory') {
			await readTree(await folder.getDirectoryHandle(entry.name), path, readsAsEmpty, files);
		} else if (readsAsEmpty(entry.name)) {
			files.set(path, '');
		} else {
			files.set(path, await (await (await folder.getFileHandle(entry.name)).getFile()).text());
		}
	}
}

/** Reads every file under each of dirs that exists, keyed by its path from folder. Hidden files are left out. */
export async function readFolder(
	folder: FolderHandle,
	dirs: string[],
	readsAsEmpty: (name: string) => boolean
): Promise<Map<string, string>> {
	const files = new Map<string, string>();
	for (const dir of dirs) {
		if (!(await hasFolder(folder, dir))) continue;
		await readTree(await folder.getDirectoryHandle(dir), dir, readsAsEmpty, files);
	}
	return files;
}

export function sameFiles(first: Map<string, string>, second: Map<string, string>): boolean {
	return (
		first.size === second.size && [...first].every(([path, text]) => second.get(path) === text)
	);
}

async function writeFile(folder: FolderHandle, path: string, text: string): Promise<void> {
	let dir = folder;
	for (const name of path.split('/').slice(0, -1)) {
		dir = await dir.getDirectoryHandle(name, { create: true });
	}
	const writable = await (
		await dir.getFileHandle(fileName(path), { create: true })
	).createWritable();
	await writable.write(text);
	await writable.close();
}

export function folderFileStore(folder: FolderHandle, files: Map<string, string>): FolderFileStore {
	const memory = memoryFileStore(files);
	let writes = Promise.resolve();
	let pending = 0;
	let failure: unknown = null;
	return {
		...memory,
		write(path, text) {
			memory.write(path, text);
			pending += 1;
			writes = writes
				.then(() => writeFile(folder, path, text))
				.catch((error: unknown) => {
					failure ??= error;
				})
				.finally(() => {
					pending -= 1;
				});
		},
		isSaving: () => pending > 0,
		async saved() {
			await writes;
			const error = failure;
			failure = null;
			if (error !== null) throw error;
		}
	};
}
