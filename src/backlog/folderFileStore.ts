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

async function readEntry(
	folder: FolderHandle,
	entry: FolderEntry,
	path: string,
	readsAsEmpty: (name: string) => boolean,
	files: Map<string, string>
): Promise<void> {
	if (entry.kind === 'directory') {
		const subfolder = await folder.getDirectoryHandle(entry.name);
		for await (const child of subfolder.values()) {
			if (!child.name.startsWith('.')) {
				await readEntry(subfolder, child, `${path}/${child.name}`, readsAsEmpty, files);
			}
		}
	} else if (readsAsEmpty(entry.name)) {
		files.set(path, '');
	} else {
		files.set(path, await (await (await folder.getFileHandle(entry.name)).getFile()).text());
	}
}

/** Reads each of names that exists in folder: a file, or every file under a folder. Keyed by path from folder; hidden files are left out. */
export async function readFolder(
	folder: FolderHandle,
	names: string[],
	readsAsEmpty: (name: string) => boolean
): Promise<Map<string, string>> {
	const files = new Map<string, string>();
	for await (const entry of folder.values()) {
		if (names.includes(entry.name)) {
			await readEntry(folder, entry, entry.name, readsAsEmpty, files);
		}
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

export function folderFileStore(
	folder: FolderHandle,
	files: Map<string, string>,
	selected: string
): FolderFileStore {
	const memory = memoryFileStore(files);
	let writes = Promise.resolve();
	let pending = 0;
	let failure: unknown = null;
	return {
		...memory,
		locate: (path) => `${selected}/${path}`,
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
