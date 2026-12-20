// The web app: opens a project or product folder on the user's computer and edits its files in place.

import { checkBacklog } from '../backlog/check.ts';
import {
	type FolderFileStore,
	folderFileStore,
	productLocation,
	readFolder
} from '../backlog/folderFileStore.ts';
import { PRODUCT_DIR } from '../backlog/folderNames.ts';
import { version } from '../../package.json';
import { BRAVE_FOLDER_ACCESS_FLAG, LOCAL_MAP_URL, helpLinkFor } from '../links.ts';
import { GET_HELP_LABEL } from '../page/layout.ts';
import { ENGINEERING_PATH, MAP_PATH, VISION_PATH } from '../page/tools.ts';
import { checkVision } from '../vision/board.ts';
import { isPhotoName } from '../vision/box.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';
import {
	BACKLOG_DIR,
	ENGINEERING_DIR,
	type Site,
	VISION_DIR,
	editableHost,
	serveFromMemory,
	showEngineeringMap,
	showSource,
	showStoryMap,
	showVisionPage,
	ENGINEERING_QUERY,
	VISION_QUERY
} from './browserPages.ts';
import { loadSavedFolder, saveFolder } from './savedFolder.ts';

const CHANGE_CHECK_MS = 3000;
const READ_WRITE = { mode: 'readwrite' } as const;
const LOCAL_MAP_COMMAND = 'npx vision-to-product map';
const AGENT_REQUEST = 'Make a product vision board for <one sentence about your product>.';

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
	document
		.querySelector('.start')
		?.replaceChildren(
			element('h1', 'Vision to Product'),
			...content,
			paragraph(link(GET_HELP_LABEL, helpLinkFor(version)))
		);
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
			'Open project folder',
			() => void pickFolder(openFolder, (text) => showOpenButtons(saved, text))
		)
	);
	if (saved) buttons.append(button(`Open ${saved.name} again`, () => void reopen(saved)));
	showStart(
		paragraph(
			'Select your project folder: the folder your GenAI agent works in. The app finds the product folder in it, which holds ',
			element('code', BACKLOG_DIR),
			', ',
			element('code', VISION_DIR),
			' or ',
			element('code', SETTINGS_FILE),
			'. For a new product, select any folder. A card you drag is saved to its file. Nothing leaves your computer.'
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

const PRODUCT_PARTS = [BACKLOG_DIR, ENGINEERING_DIR, VISION_DIR, SETTINGS_FILE];

const readProduct = (product: FileSystemDirectoryHandle) =>
	readFolder(product, PRODUCT_PARTS, isPhotoName);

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

async function openFolder(selected: FileSystemDirectoryHandle): Promise<void> {
	await saveFolder(selected);
	const where = await productLocation(selected, PRODUCT_PARTS);
	if (where.found === 'none') return showNoProduct(selected);
	if (where.found === 'inside' && where.folders.length > 1) {
		return showProductChoice(selected, where.folders);
	}
	const [inside] = where.found === 'inside' ? where.folders : [];
	const folder = inside ? await selected.getDirectoryHandle(inside) : selected;
	const name = inside ? `${selected.name}/${inside}` : selected.name;
	const files = await readProduct(folder);
	const store = folderFileStore(folder, files, name);
	const site: Site = {
		files: store,
		pageHrefs: {
			[MAP_PATH]: '?',
			[VISION_PATH]: `?${VISION_QUERY}`,
			[ENGINEERING_PATH]: `?${ENGINEERING_QUERY}`
		},
		photoUrls: await photoUrls(folder, store)
	};
	let showChange: () => void | Promise<void> = () => location.reload();
	try {
		const query = new URLSearchParams(location.search);
		if (query.has(VISION_QUERY)) {
			showChange = showAppVisionPage(site, folder, store);
		} else if (query.has(ENGINEERING_QUERY)) {
			showChange = showAppEngineeringMap(site, store);
		} else {
			showChange = showAppStoryMap(site, store);
		}
	} catch (error) {
		showOpenButtons(selected, `The story map cannot be drawn: ${errorText(error)}`);
	}
	showProduct(name, store);
	showFileChanges(folder, name, store, showChange);
}

function showNoProduct(selected: FileSystemDirectoryHandle): void {
	showStart(
		paragraph(element('code', selected.name), ' holds no product folder yet.'),
		element('h2', 'Start with your agent'),
		paragraph('In this folder, ask your GenAI agent: ', element('code', AGENT_REQUEST)),
		paragraph(
			'This page opens the product folder as soon as it appears. ',
			link('Get started', '../get-started/'),
			' shows how to give your agent the skills.'
		),
		element('h2', 'Or start here'),
		paragraph(
			button(`Create ${PRODUCT_DIR} folder`, () => void createProductFolder(selected)),
			button('Open another folder', () => void pickFolder(switchToFolder, showProblemNotice))
		),
		paragraph(link('About Vision to Product', '../'))
	);
	watchForProduct(selected);
}

function showProductChoice(selected: FileSystemDirectoryHandle, folders: string[]): void {
	const openOne = async (name: string) => switchToFolder(await selected.getDirectoryHandle(name));
	showStart(
		paragraph(element('code', selected.name), ' holds more than one product folder. Select one:'),
		paragraph(...folders.map((name) => button(name, () => void openOne(name)))),
		paragraph(link('About Vision to Product', '../'))
	);
}

async function createProductFolder(selected: FileSystemDirectoryHandle): Promise<void> {
	try {
		await selected.getDirectoryHandle(PRODUCT_DIR, { create: true });
		location.assign(`?${VISION_QUERY}`);
	} catch (error) {
		showProblemNotice(`The ${PRODUCT_DIR} folder cannot be created: ${errorText(error)}`);
	}
}

function watchForProduct(selected: FileSystemDirectoryHandle): void {
	const check = async () => {
		try {
			if ((await productLocation(selected, PRODUCT_PARTS)).found !== 'none') {
				return location.reload();
			}
		} catch (error) {
			return showProblemNotice(`The folder cannot be read now: ${errorText(error)}`);
		}
		setTimeout(() => void check(), CHANGE_CHECK_MS);
	};
	setTimeout(() => void check(), CHANGE_CHECK_MS);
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

function showAppEngineeringMap(site: Site, store: FolderFileStore): () => void {
	showEngineeringMap(site);
	const redrawMap = serveFromMemory(
		site,
		editableHost(store, () => store.saved())
	);
	void import('../engineering/client/engineeringClient.ts');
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

function showCheck(name: string, store: FolderFileStore): void {
	document.querySelectorAll('.notice, .sidebar-footer .check').forEach((shown) => shown.remove());
	const backlog = checkBacklog(BACKLOG_DIR, store);
	const problems = [...backlog.problems, ...checkVision(VISION_DIR, store).problems];
	if (problems.length > 0) {
		const list = document.createElement('ul');
		list.append(...problems.map((problem) => element('li', problem)));
		showNotice(element('strong', `${problems.length} problem(s) in ${name}:`), list);
		return;
	}
	document
		.querySelector('.sidebar-footer')
		?.prepend(
			element(
				'span',
				allFollowText(store, backlog.cardCount + backlog.engineeringCardCount),
				'check'
			)
		);
}

function allFollowText(store: FolderFileStore, cardCount: number): string {
	if (store.exists(BACKLOG_DIR)) return `All ${cardCount} cards follow the rules.`;
	if (store.exists(VISION_DIR)) return 'No backlog yet. The vision files follow the rules.';
	return 'No backlog or vision yet.';
}

function showProduct(name: string, store: FolderFileStore): void {
	showSource({
		name,
		note: 'Changes are saved to its files.',
		action: button('Open another product', () => void pickFolder(switchToFolder, showProblemNotice))
	});
	showCheck(name, store);
}

function showFileChanges(
	product: FileSystemDirectoryHandle,
	name: string,
	store: FolderFileStore,
	showChange: () => void | Promise<void>
): void {
	const check = async () => {
		if (!store.isSaving()) {
			try {
				const onDisk = await readProduct(product);
				if (!store.isSaving() && store.replaceFiles(onDisk)) {
					showCheck(name, store);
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
	document.head.append(element('style', NOTICE_STYLE));
	if (!window.showDirectoryPicker) return showUnsupported();
	const saved = await loadSavedFolder();
	if (saved && (await saved.queryPermission(READ_WRITE)) === 'granted') {
		return openFolder(saved);
	}
	showOpenButtons(saved);
}

void start();
