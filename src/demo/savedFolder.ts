// Keeps the opened folder in IndexedDB, the one browser store that can hold a folder handle.

const DATABASE = 'vision-to-product';
const STORE = 'folders';
const KEY = 'backlog';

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

export async function loadSavedFolder(): Promise<FileSystemDirectoryHandle | undefined> {
	try {
		return (await request((await folderStore('readonly')).get(KEY))) as
			FileSystemDirectoryHandle | undefined;
	} catch {
		return undefined;
	}
}

export async function saveFolder(folder: FileSystemDirectoryHandle): Promise<void> {
	await request((await folderStore('readwrite')).put(folder, KEY));
}
