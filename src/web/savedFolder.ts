// Keeps the recently opened folders in IndexedDB, the one browser store that can hold a folder handle.

import { MAX_RECENT_PRODUCTS } from '../page/productChoice.ts';

const DATABASE = 'vision-to-product';
const STORE = 'folders';
const RECENT_KEY = 'recent';

function request<Result>(pending: IDBRequest<Result>): Promise<Result> {
	return new Promise((resolve, reject) => {
		pending.onsuccess = () => resolve(pending.result);
		pending.onerror = () => reject(pending.error);
	});
}

async function folderStore(mode: IDBTransactionMode): Promise<IDBObjectStore> {
	const opening = indexedDB.open(DATABASE, 1);
	opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
	const database = await request(opening);
	return database.transaction(STORE, mode).objectStore(STORE);
}

export async function loadRecentFolders(): Promise<FileSystemDirectoryHandle[]> {
	try {
		const recent = await request((await folderStore('readonly')).get(RECENT_KEY));
		return (recent as FileSystemDirectoryHandle[] | undefined) ?? [];
	} catch {
		return [];
	}
}

export async function rememberFolder(folder: FileSystemDirectoryHandle): Promise<void> {
	const others: FileSystemDirectoryHandle[] = [];
	for (const known of await loadRecentFolders()) {
		if (!(await known.isSameEntry(folder))) others.push(known);
	}
	const recent = [folder, ...others].slice(0, MAX_RECENT_PRODUCTS);
	await request((await folderStore('readwrite')).put(recent, RECENT_KEY));
}
