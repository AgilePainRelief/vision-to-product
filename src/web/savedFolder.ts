// Keeps the recently opened folders in IndexedDB, the one browser store that can hold a folder handle.

import { MAX_RECENT_PRODUCTS, type ProductLabel, productLabel } from '../page/productChoice.ts';

const DATABASE = 'vision-to-product';
const STORE = 'folders';
const RECENT_KEY = 'recent';

export interface RecentFolder {
	folder: FileSystemDirectoryHandle;
	label: ProductLabel;
}

function unopenedFolder(folder: FileSystemDirectoryHandle): RecentFolder {
	return { folder, label: productLabel(null, folder.name) };
}

function request<Result>(pending: IDBRequest<Result>): Promise<Result> {
	return new Promise((resolve, reject) => {
		pending.onsuccess = () => {
			resolve(pending.result);
		};
		pending.onerror = () => {
			reject(pending.error ?? new Error('The browser did not read its storage'));
		};
	});
}

async function folderStore(mode: IDBTransactionMode): Promise<IDBObjectStore> {
	const opening = indexedDB.open(DATABASE, 1);
	opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
	const database = await request(opening);
	return database.transaction(STORE, mode).objectStore(STORE);
}

// Up to version 0.3.1 the list held bare folder handles.
type SavedFolder = RecentFolder | FileSystemDirectoryHandle;

export async function loadRecentFolders(): Promise<RecentFolder[]> {
	try {
		const recent: unknown = await request((await folderStore('readonly')).get(RECENT_KEY));
		return ((recent as SavedFolder[] | undefined) ?? []).map((saved) =>
			saved instanceof FileSystemDirectoryHandle ? unopenedFolder(saved) : saved
		);
	} catch {
		return [];
	}
}

export async function rememberFolder(
	folder: FileSystemDirectoryHandle,
	label?: ProductLabel,
	productFolder = folder
): Promise<void> {
	let opened = unopenedFolder(folder);
	const others: RecentFolder[] = [];
	for (const known of await loadRecentFolders()) {
		if (await known.folder.isSameEntry(folder)) opened = known;
		else if (!(await known.folder.isSameEntry(productFolder))) others.push(known);
	}
	if (label) opened = { folder, label };
	const recent = [opened, ...others].slice(0, MAX_RECENT_PRODUCTS);
	await request((await folderStore('readwrite')).put(recent, RECENT_KEY));
}
