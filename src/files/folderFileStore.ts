// A FileStore over a folder opened in the browser: it holds the files in memory and writes each change to the folder.

import { errorText } from '../errorText.ts';
import { type FileStore, fileName, memoryFileStore } from './fileStore.ts';
import { PRODUCT_DIR } from './folderNames.ts';

export interface FolderEntry {
	readonly kind: 'file' | 'directory';
	readonly name: string;
}

export interface FileHandle {
	getFile(): Promise<{ lastModified: number; text(): Promise<string> }>;
	createWritable(): Promise<{ write(text: string): Promise<void>; close(): Promise<void> }>;
}

export interface FolderHandle {
	values(): AsyncIterable<FolderEntry>;
	getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<FolderHandle>;
	getFileHandle(name: string, options?: { create?: boolean }): Promise<FileHandle>;
	removeEntry(name: string): Promise<void>;
}

export interface FolderFileStore extends FileStore {
	isSaving(): boolean;
	/** Settles once every write so far is on disk; rejects with the first write that failed. */
	saved(): Promise<void>;
	/** Holds these files, read again from the folder, in place of what it held. Returns whether any differed. */
	replaceFiles(fresh: Map<string, string>): boolean;
}

interface FolderReading {
	isImage: (name: string) => boolean;
	files: Map<string, string>;
}

async function readEntry(
	folder: FolderHandle,
	entry: FolderEntry,
	path: string,
	reading: FolderReading
): Promise<void> {
	if (entry.kind === 'directory') {
		const subfolder = await folder.getDirectoryHandle(entry.name);
		for await (const child of subfolder.values()) {
			if (!child.name.startsWith('.')) {
				await readEntry(subfolder, child, `${path}/${child.name}`, reading);
			}
		}
	} else {
		const file = await (await folder.getFileHandle(entry.name)).getFile();
		const text = reading.isImage(entry.name) ? String(file.lastModified) : await file.text();
		reading.files.set(path, text);
	}
}

/** Reads each of names that exists in folder: a file, or every file under a folder. Keyed by path from folder; hidden files are left out. An image reads as the time of its last change. */
export async function readFolder(
	folder: FolderHandle,
	names: string[],
	isImage: (name: string) => boolean
): Promise<Map<string, string>> {
	const reading = { isImage, files: new Map<string, string>() };
	for await (const entry of folder.values()) {
		if (names.includes(entry.name)) await readEntry(folder, entry, entry.name, reading);
	}
	return reading.files;
}

export type ProductLocation =
	{ found: 'selected' } | { found: 'inside'; folders: string[] } | { found: 'none' };

function isMissing(error: unknown): boolean {
	return (
		error instanceof DOMException && ['NotFoundError', 'TypeMismatchError'].includes(error.name)
	);
}

async function holdsEntry(folder: FolderHandle, name: string): Promise<boolean> {
	for (const lookUp of [() => folder.getDirectoryHandle(name), () => folder.getFileHandle(name)]) {
		try {
			await lookUp();
			return true;
		} catch (error) {
			if (!isMissing(error)) throw error;
		}
	}
	return false;
}

async function holdsAny(folder: FolderHandle, names: string[]): Promise<boolean> {
	for (const name of names) if (await holdsEntry(folder, name)) return true;
	return false;
}

/** Where the product folder is: a subfolder named product, selected itself, or the subfolders that hold productParts. */
export async function productLocation(
	selected: FolderHandle,
	productParts: string[]
): Promise<ProductLocation> {
	const subfolders: string[] = [];
	for await (const entry of selected.values()) {
		if (entry.kind === 'directory' && !entry.name.startsWith('.')) subfolders.push(entry.name);
	}
	if (subfolders.includes(PRODUCT_DIR)) return { found: 'inside', folders: [PRODUCT_DIR] };
	if (await holdsAny(selected, productParts)) return { found: 'selected' };
	const folders: string[] = [];
	for (const name of subfolders) {
		if (await holdsAny(await selected.getDirectoryHandle(name), productParts)) folders.push(name);
	}
	return folders.length > 0 ? { found: 'inside', folders } : { found: 'none' };
}

export function sameFiles(first: Map<string, string>, second: Map<string, string>): boolean {
	return (
		first.size === second.size && [...first].every(([path, text]) => second.get(path) === text)
	);
}

async function folderOfPath(folder: FolderHandle, path: string): Promise<FolderHandle> {
	let dir = folder;
	for (const name of path.split('/').slice(0, -1)) {
		dir = await dir.getDirectoryHandle(name, { create: true });
	}
	return dir;
}

async function writeFile(folder: FolderHandle, path: string, text: string): Promise<void> {
	const dir = await folderOfPath(folder, path);
	const writable = await (
		await dir.getFileHandle(fileName(path), { create: true })
	).createWritable();
	await writable.write(text);
	await writable.close();
}

async function removeFile(folder: FolderHandle, path: string): Promise<void> {
	await (await folderOfPath(folder, path)).removeEntry(fileName(path));
}

interface WriteQueue {
	add: (change: () => Promise<void>) => void;
	isSaving: () => boolean;
	saved: () => Promise<void>;
}

function writeQueue(): WriteQueue {
	let writes = Promise.resolve();
	let pending = 0;
	let failure: Error | null = null;
	return {
		add(change) {
			pending += 1;
			writes = writes
				.then(change)
				.catch((error: unknown) => {
					failure ??= error instanceof Error ? error : new Error(errorText(error));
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

export function folderFileStore(
	folder: FolderHandle,
	files: Map<string, string>,
	selected: string
): FolderFileStore {
	const memory = memoryFileStore(files);
	const queue = writeQueue();
	return {
		...memory,
		locate: (path) => `${selected}/${path}`,
		write(path, text) {
			memory.write(path, text);
			queue.add(() => writeFile(folder, path, text));
		},
		remove(path) {
			memory.remove(path);
			queue.add(() => removeFile(folder, path));
		},
		isSaving: queue.isSaving,
		replaceFiles(fresh) {
			if (sameFiles(fresh, files)) return false;
			files.clear();
			fresh.forEach((text, path) => files.set(path, text));
			return true;
		},
		saved: queue.saved
	};
}
