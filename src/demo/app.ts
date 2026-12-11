// The web app: opens a product folder on the user's computer and edits its files in place.

import { checkBacklog } from '../backlog/check.ts';
import { type FolderFileStore, folderFileStore, readFolder } from '../backlog/folderFileStore.ts';
import { PRODUCT_DIR } from '../backlog/folderNames.ts';
import { BRAVE_FOLDER_ACCESS_FLAG, LOCAL_MAP_URL } from '../links.ts';
import { MAP_PATH, VISION_PATH } from '../page/tools.ts';
import { checkVision } from '../vision/board.ts';
import { isPhotoName } from '../vision/box.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';
import {
	BACKLOG_DIR,
	type Site,
	VISION_DIR,
	editableHost,
	serveFromMemory,
	showSource,
	showStoryMap,
	showVisionPage
} from './browserPages.ts';
import { loadSavedFolder, saveFolder } from './savedFolder.ts';

const VISION_QUERY = 'vision';
const CHANGE_CHECK_MS = 3000;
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
	const buttons = paragraph(
		button(
			'Open product folder',
			() => void pickFolder(openFolder, (text) => showOpenButtons(saved, text))
		)
	);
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
			'. For a new product, select any folder. The story map reads the cards there, and a card you drag is saved to its file. Nothing leaves your computer.'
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

async function pickFolder(
	open: (folder: FileSystemDirectoryHandle) => Promise<void>,
	showProblem: (text: string) => void
): Promise<void> {
	try {
		const picked = await window.showDirectoryPicker?.({ id: 'backlog', mode: 'readwrite' });
		if (picked) await open(picked);
	} catch (error) {
		if (!isPickerCancelled(error)) showProblem(errorText(error));
	}
}

function showProblemNotice(text: string): void {
	showNotice(element('span', text));
}

async function switchToFolder(folder: FileSystemDirectoryHandle): Promise<void> {
	await saveFolder(folder);
	location.reload();
}

async function reopen(saved: FileSystemDirectoryHandle): Promise<void> {
	if ((await saved.requestPermission(READ_WRITE)) === 'granted') await openFolder(saved);
	else showOpenButtons(saved, `The browser did not allow access to ${saved.name}.`);
}

const readProduct = (product: FileSystemDirectoryHandle) =>
	readFolder(product, [BACKLOG_DIR, VISION_DIR, SETTINGS_FILE], isPhotoName);

async function photoUrls(
	product: FileSystemDirectoryHandle,
	store: FolderFileStore,
	known: Record<string, string> = {}
): Promise<Record<string, string>> {
	const names = store.exists(VISION_DIR) ? store.listFilesUnder(VISION_DIR) : [];
	const newNames = names.filter((name) => isPhotoName(name) && !(name in known));
	if (newNames.length === 0) return known;
	const vision = await product.getDirectoryHandle(VISION_DIR);
	const entries = await Promise.all(
		newNames.map(async (name) => {
			const file = await (await vision.getFileHandle(name)).getFile();
			return [name, URL.createObjectURL(file)] as const;
		})
	);
	return { ...known, ...Object.fromEntries(entries) };
}

async function openFolder(folder: FileSystemDirectoryHandle): Promise<void> {
	await saveFolder(folder);
	const files = await readProduct(folder);
	const store = folderFileStore(folder, files, folder.name);
	const site: Site = {
		files: store,
		pageHrefs: { [MAP_PATH]: '?', [VISION_PATH]: `?${VISION_QUERY}` },
		photoUrls: await photoUrls(folder, store)
	};
	let showChange: () => void | Promise<void> = () => location.reload();
	try {
		if (new URLSearchParams(location.search).has(VISION_QUERY)) {
			showChange = showAppVisionPage(site, folder, store);
		} else {
			showChange = showAppStoryMap(site, store);
		}
	} catch (error) {
		showOpenButtons(folder, `The story map cannot be drawn: ${errorText(error)}`);
	}
	showProduct(folder, store);
	showFileChanges(folder, store, showChange);
}

function showAppStoryMap(site: Site, store: FolderFileStore): () => void {
	showStoryMap(site);
	const redrawMap = serveFromMemory(
		site,
		editableHost(store, () => store.saved())
	);
	void import('../map/client/mapClient.ts');
	return redrawMap;
}

function showAppVisionPage(
	site: Site,
	folder: FileSystemDirectoryHandle,
	store: FolderFileStore
): () => Promise<void> {
	showVisionPage(site);
	const redrawVision = serveFromMemory(
		site,
		editableHost(store, () => store.saved())
	);
	void import('../vision/client/visionClient.ts');
	return async () => {
		site.photoUrls = await photoUrls(folder, store, site.photoUrls);
		redrawVision();
	};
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
	document.querySelectorAll('.notice, .sidebar-footer .check').forEach((shown) => shown.remove());
	const backlog = checkBacklog(BACKLOG_DIR, store);
	const problems = [...backlog.problems, ...checkVision(VISION_DIR, store).problems];
	if (problems.length > 0) {
		const list = document.createElement('ul');
		list.append(...problems.map((problem) => element('li', problem)));
		showNotice(element('strong', `${problems.length} problem(s) in ${folder.name}:`), list);
		return;
	}
	document
		.querySelector('.sidebar-footer')
		?.prepend(element('span', allFollowText(store, backlog.cardCount), 'check'));
}

function allFollowText(store: FolderFileStore, cardCount: number): string {
	if (store.exists(BACKLOG_DIR)) return `All ${cardCount} cards follow the rules.`;
	if (store.exists(VISION_DIR)) return 'No backlog yet. The vision files follow the rules.';
	return 'No backlog or vision yet.';
}

function showProduct(folder: FileSystemDirectoryHandle, store: FolderFileStore): void {
	document.head.append(element('style', NOTICE_STYLE));
	showSource({
		name: folder.name,
		note: 'Changes are saved to its files.',
		action: button('Open another product', () => void pickFolder(switchToFolder, showProblemNotice))
	});
	showCheck(folder, store);
}

function showFileChanges(
	product: FileSystemDirectoryHandle,
	store: FolderFileStore,
	showChange: () => void | Promise<void>
): void {
	const check = async () => {
		if (!store.isSaving()) {
			try {
				const onDisk = await readProduct(product);
				if (!store.isSaving() && store.replaceFiles(onDisk)) {
					showCheck(product, store);
					await showChange();
				}
			} catch (error) {
				return showNotice(element('span', `The folder cannot be read now: ${errorText(error)}`));
			}
		}
		setTimeout(() => void check(), CHANGE_CHECK_MS);
	};
	setTimeout(() => void check(), CHANGE_CHECK_MS);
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
