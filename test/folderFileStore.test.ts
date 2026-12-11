import { describe, expect, it } from 'vitest';
import { readCards } from '../src/backlog/cards.ts';
import {
	folderFileStore,
	holdsBacklogOrVision,
	readFolder,
	sameFiles
} from '../src/backlog/folderFileStore.ts';
import { BACKLOG_DIR_NAME, VISION_DIR_NAME } from '../src/backlog/folderNames.ts';
import { memoryFolder } from './support/memoryFolder.ts';
import { SETTINGS_FILE } from '../src/settings/settings.ts';
import { BOARD_PATH, inBacklog, inVision } from './support/paths.ts';

const isPhoto = (name: string) => name.endsWith('.png');

const CARD = inBacklog('pay/pay-by-card.md');
const NEW_CARD = inBacklog('refund/refund.md');
const HIDDEN_FILE = inBacklog('.obsidian/workspace.json');
const PHOTO = inVision('box.png');
const OUTSIDE_FILE = 'src/app.ts';
const DOCS = [BACKLOG_DIR_NAME, VISION_DIR_NAME, SETTINGS_FILE];
const SELECTED = 'recipes/product';

function folder() {
	return memoryFolder({
		[SETTINGS_FILE]: 'statuses: [raw]\n',
		[CARD]: '---\ntitle: Pay by card\n---\n',
		[HIDDEN_FILE]: '{}',
		[BOARD_PATH]: '# Recipes\n',
		[PHOTO]: 'binary',
		[OUTSIDE_FILE]: 'code'
	});
}

describe('readFolder', () => {
	it('reads the named files, and the named folders at any depth, without hidden files, and photos as empty', async () => {
		const files = await readFolder(folder(), DOCS, isPhoto);
		expect(Object.fromEntries(files)).toEqual({
			[SETTINGS_FILE]: 'statuses: [raw]\n',
			[CARD]: '---\ntitle: Pay by card\n---\n',
			[BOARD_PATH]: '# Recipes\n',
			[PHOTO]: ''
		});
	});

	it('skips a folder that does not exist', async () => {
		const files = await readFolder(memoryFolder({ [CARD]: 'A' }), DOCS, isPhoto);
		expect([...files.keys()]).toEqual([CARD]);
	});
});

describe('folderFileStore', () => {
	it('serves the files it was given to the card reader', async () => {
		const opened = folder();
		const files = await readFolder(opened, [BACKLOG_DIR_NAME], isPhoto);
		const store = folderFileStore(opened, files, SELECTED);
		expect(readCards(BACKLOG_DIR_NAME, store).map((card) => card.path)).toEqual([CARD]);
	});

	it('writes a change to the folder, making new folders as needed', async () => {
		const opened = folder();
		const files = await readFolder(opened, [BACKLOG_DIR_NAME], isPhoto);
		const store = folderFileStore(opened, files, SELECTED);
		store.write(CARD, 'changed');
		store.write(NEW_CARD, 'new');
		expect(store.read(NEW_CARD)).toBe('new');
		expect(store.isSaving()).toBe(true);
		await store.saved();
		expect(store.isSaving()).toBe(false);
		expect(opened.files.get(CARD)).toBe('changed');
		expect(opened.files.get(NEW_CARD)).toBe('new');
	});

	it('removes a file from the folder', async () => {
		const opened = folder();
		const store = folderFileStore(opened, await readFolder(opened, DOCS, isPhoto), SELECTED);
		store.remove(CARD);
		expect(store.exists(CARD)).toBe(false);
		await store.saved();
		expect(opened.files.has(CARD)).toBe(false);
	});

	it('holds the files read again from the folder, and says whether any differed', async () => {
		const opened = folder();
		const store = folderFileStore(opened, await readFolder(opened, DOCS, isPhoto), SELECTED);
		opened.files.set(NEW_CARD, 'new');
		opened.files.delete(CARD);
		const onDisk = await readFolder(opened, DOCS, isPhoto);
		expect(store.replaceFiles(onDisk)).toBe(true);
		expect(store.read(NEW_CARD)).toBe('new');
		expect(store.exists(CARD)).toBe(false);
		expect(store.isSaving()).toBe(false);
		expect(store.replaceFiles(await readFolder(opened, DOCS, isPhoto))).toBe(false);
	});

	it('locates a path from the folder the user selected', () => {
		const store = folderFileStore(folder(), new Map(), SELECTED);
		expect(store.locate(SETTINGS_FILE)).toBe(`${SELECTED}/${SETTINGS_FILE}`);
	});

	it('reports a write that failed once, then carries on', async () => {
		const opened = folder();
		const store = folderFileStore(opened, new Map(), SELECTED);
		opened.failWrites = true;
		store.write(CARD, 'A');
		await expect(store.saved()).rejects.toThrow(`Cannot write "${CARD}"`);
		opened.failWrites = false;
		store.write(NEW_CARD, 'B');
		await expect(store.saved()).resolves.toBeUndefined();
		expect(opened.files.get(NEW_CARD)).toBe('B');
	});
});

describe('sameFiles', () => {
	it('compares paths and contents', () => {
		const files = new Map([[CARD, 'A']]);
		expect(sameFiles(files, new Map([[CARD, 'A']]))).toBe(true);
		expect(sameFiles(files, new Map([[CARD, 'B']]))).toBe(false);
		expect(sameFiles(files, new Map([[NEW_CARD, 'A']]))).toBe(false);
		expect(sameFiles(files, new Map())).toBe(false);
	});
});

describe('holdsBacklogOrVision', () => {
	it('accepts a folder with a vision and no backlog yet', async () => {
		expect(await holdsBacklogOrVision(memoryFolder({ [BOARD_PATH]: '# Recipes\n' }))).toBe(true);
	});

	it('accepts a folder with a backlog and no vision', async () => {
		expect(await holdsBacklogOrVision(memoryFolder({ [CARD]: 'A' }))).toBe(true);
	});

	it('refuses a folder with neither', async () => {
		expect(await holdsBacklogOrVision(memoryFolder({ [OUTSIDE_FILE]: 'code' }))).toBe(false);
	});
});
