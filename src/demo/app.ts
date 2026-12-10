// The web app: opens a product folder on the user's computer and edits its files in place.

import { checkBacklog } from '../backlog/check.ts';
import {
	type FolderFileStore,
	folderFileStore,
	hasFolder,
	holdsBacklogOrVision,
	readFolder,
	sameFiles
} from '../backlog/folderFileStore.ts';
import { PRODUCT_DIR } from '../backlog/folderNames.ts';
import { BRAVE_FOLDER_ACCESS_FLAG, LOCAL_MAP_URL } from '../links.ts';
import { applyMove } from '../map/applyMove.ts';
import { MoveRefused } from '../map/planMove.ts';
import { MAP_PATH, VISION_PATH } from '../page/tools.ts';
import { checkVision, createBoard } from '../vision/board.ts';
import { isPhotoName } from '../vision/box.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';
import {
	BACKLOG_DIR,
	type Site,
	VISION_DIR,
	serveFromMemory,
	showSource,
	showStoryMap,
	showVisionPage
} from './browserPages.ts';
import { loadSavedFolder, saveFolder } from './savedFolder.ts';

const VISION_QUERY = 'vision';
const RELOAD_CHECK_MS = 3000;
const READ_WRITE = { mode: 'readwrite' } as const;
const LOCAL_MAP_COMMAND = 'npx vision-to-product map';

function element<Tag extends keyof HTMLElementTagNameMap>(
	tag: Tag,
	text: string,
	className = ''
): HTMLElementTagNameMap[Tag] {
	const created = document.createElement(tag);
	created.textContent = text;
	if (className) created.className = className;
	return created;
}

function button(text: string, onClick: () => void): HTMLButtonElement {
	const created = element('button', text);
	created.type = 'button';
	created.addEventListener('click', onClick);
	return created;
}

function link(text: string, href: string): HTMLAnchorElement {
	const created = element('a', text);
	created.href = href;
	return created;
}

function paragraph(...parts: (string | Node)[]): HTMLParagraphElement {
	const created = document.createElement('p');
	created.append(...parts);
	return created;
}

function showStart(...content: Node[]): void {
	document.querySelector('.start')?.replaceChildren(element('h1', 'Vision to Product'), ...content);
}

function showUnsupported(): void {
	showStart(
		paragraph('This browser does not let a web page open a folder on your computer.'),
		paragraph(
			'To use this browser, run ',
			element('code', LOCAL_MAP_COMMAND),
			' in your project folder, then open ',
			link(LOCAL_MAP_URL, LOCAL_MAP_URL),
			'. This works in any browser, Safari included, and saves each card you drag to its file.'
		),
		paragraph(
			'Or open this page in a desktop browser built on Chromium, such as Google Chrome, Microsoft Edge or Opera. Or ',
			link('try the demo', '../demo/'),
			', which keeps your changes in the browser tab only.'
		),
		paragraph(
			'Brave turns folder access off. To turn it on, open ',
			element('code', BRAVE_FOLDER_ACCESS_FLAG),
			', select Enabled, and relaunch Brave.'
		)
	);
}

function showOpenButtons(saved: FileSystemDirectoryHandle | undefined, error = ''): void {
	const buttons = paragraph(button('Open product folder', () => void pickFolder()));
	if (saved) buttons.append(button(`Open ${saved.name} again`, () => void reopen(saved)));
	showStart(
		paragraph(
			'Select the product folder, such as ',
			element('code', PRODUCT_DIR),
			' in your project. It holds ',
			element('code', BACKLOG_DIR),
			', ',
			element('code', VISION_DIR),
			' and ',
			element('code', SETTINGS_FILE),
			'. The story map reads the cards there, and a card you drag is saved to its file. Nothing leaves your computer.'
		),
		buttons,
		...(error ? [element('p', error, 'error')] : []),
		paragraph(
			'No vision yet? ',
			link('Get started', '../get-started/'),
			' shows how to make one with your GenAI agent.'
		),
		paragraph(link('About Vision to Product', '../'))
	);
}

function isPickerCancelled(error: unknown): boolean {
	return error instanceof DOMException && error.name === 'AbortError';
}

function errorText(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

async function pickFolder(): Promise<void> {
	try {
		const picked = await window.showDirectoryPicker?.({ id: 'backlog', mode: 'readwrite' });
		if (picked) await openFolder(picked);
	} catch (error) {
		if (!isPickerCancelled(error)) showOpenButtons(undefined, errorText(error));
	}
}

async function reopen(saved: FileSystemDirectoryHandle): Promise<void> {
	if ((await saved.requestPermission(READ_WRITE)) === 'granted') await openFolder(saved);
	else showOpenButtons(saved, `The browser did not allow access to ${saved.name}.`);
}

async function notProductFolderText(folder: FileSystemDirectoryHandle): Promise<string> {
	if (await hasFolder(folder, PRODUCT_DIR)) {
		return `${folder.name} holds a ${PRODUCT_DIR} folder. Select that folder instead.`;
	}
	return `${folder.name} holds no ${BACKLOG_DIR} or ${VISION_DIR} folder. Select the product folder, which holds them.`;
}

const readProduct = (product: FileSystemDirectoryHandle) =>
	readFolder(product, [BACKLOG_DIR, VISION_DIR, SETTINGS_FILE], isPhotoName);

async function photoUrls(
	product: FileSystemDirectoryHandle,
	files: Map<string, string>
): Promise<Record<string, string>> {
	const prefix = `${VISION_DIR}/`;
	const names = [...files.keys()]
		.filter((path) => path.startsWith(prefix))
		.map((path) => path.slice(prefix.length))
		.filter(isPhotoName);
	if (names.length === 0) return {};
	const vision = await product.getDirectoryHandle(VISION_DIR);
	const entries = await Promise.all(
		names.map(async (name) => {
			const file = await (await vision.getFileHandle(name)).getFile();
			return [name, URL.createObjectURL(file)] as const;
		})
	);
	return Object.fromEntries(entries);
}

async function openFolder(folder: FileSystemDirectoryHandle): Promise<void> {
	if (!(await holdsBacklogOrVision(folder))) {
		showOpenButtons(folder, await notProductFolderText(folder));
		return;
	}
	await saveFolder(folder);
	const files = await readProduct(folder);
	const store = folderFileStore(folder, files, folder.name);
	const site: Site = {
		files: store,
		pageHrefs: { [MAP_PATH]: '?', [VISION_PATH]: `?${VISION_QUERY}` },
		photoUrls: await photoUrls(folder, files)
	};
	try {
		if (new URLSearchParams(location.search).has(VISION_QUERY)) showAppVisionPage(site, store);
		else showAppStoryMap(site, store);
	} catch (error) {
		showOpenButtons(folder, `The story map cannot be drawn: ${errorText(error)}`);
	}
	showProduct(folder, store);
	reloadWhenFilesChange(folder, store, files);
}

function moveResponse(store: FolderFileStore): (body: string) => Promise<Response> {
	return async (body) => {
		try {
			const moved = applyMove(BACKLOG_DIR, store, JSON.parse(body));
			await store.saved();
			return Response.json({ written: moved.length });
		} catch (error) {
			const status = error instanceof MoveRefused || error instanceof SyntaxError ? 400 : 500;
			return new Response(errorText(error), { status });
		}
	};
}

function showAppStoryMap(site: Site, store: FolderFileStore): void {
	showStoryMap(site);
	serveFromMemory(store, moveResponse(store));
	void import('../map/client/mapClient.ts');
}

function showAppVisionPage(site: Site, store: FolderFileStore): void {
	showVisionPage(site);
	document.querySelector('.create-board')?.addEventListener('click', () => {
		createBoard(VISION_DIR, store);
		void store.saved().then(() => location.reload());
	});
}

const NOTICE_STYLE = `
	.notice { max-width: 72rem; margin: 8px 0 16px; padding: 4px 12px; border-left: 4px solid #a4161a; color: #a4161a; }
	.notice ul { margin: 4px 0 0; padding-left: 1.2em; }`;

function showNotice(...content: Node[]): void {
	const notice = element('section', '', 'notice');
	notice.append(...content);
	const heading = document.querySelector('h1');
	if (heading) heading.after(notice);
	else document.body.prepend(notice);
}

function showCheck(folder: FileSystemDirectoryHandle, store: FolderFileStore): void {
	const backlog = checkBacklog(BACKLOG_DIR, store);
	const problems = [...backlog.problems, ...checkVision(VISION_DIR, store).problems];
	if (problems.length > 0) {
		const list = document.createElement('ul');
		list.append(...problems.map((problem) => element('li', problem)));
		showNotice(element('strong', `${problems.length} problem(s) in ${folder.name}:`), list);
		return;
	}
	const allFollow = store.exists(BACKLOG_DIR)
		? `All ${backlog.cardCount} cards follow the rules.`
		: 'No backlog yet. The vision files follow the rules.';
	document.querySelector('.sidebar-footer')?.prepend(element('span', allFollow, 'check'));
}

function showProduct(folder: FileSystemDirectoryHandle, store: FolderFileStore): void {
	document.head.append(element('style', NOTICE_STYLE));
	showSource({
		name: folder.name,
		note: 'Changes are saved to its files.',
		action: button('Open another product', () => void pickFolder())
	});
	showCheck(folder, store);
}

function reloadWhenFilesChange(
	product: FileSystemDirectoryHandle,
	store: FolderFileStore,
	shown: Map<string, string>
): void {
	const check = async () => {
		if (!store.isSaving()) {
			try {
				const onDisk = await readProduct(product);
				if (!store.isSaving() && !sameFiles(onDisk, shown)) return location.reload();
			} catch (error) {
				return showNotice(element('span', `The folder cannot be read now: ${errorText(error)}`));
			}
		}
		setTimeout(() => void check(), RELOAD_CHECK_MS);
	};
	setTimeout(() => void check(), RELOAD_CHECK_MS);
}

async function start(): Promise<void> {
	if (!window.showDirectoryPicker) return showUnsupported();
	const saved = await loadSavedFolder();
	if (saved && (await saved.queryPermission(READ_WRITE)) === 'granted') {
		return openFolder(saved);
	}
	showOpenButtons(saved);
}

void start();
