// The web app: opens a project or product folder on the user's computer and edits its files in place.

import { checkBacklog } from '../cards/check.ts';
import {
	type FolderFileStore,
	folderFileStore,
	productLocation,
	readFolder
} from '../files/folderFileStore.ts';
import { joinPath, visibleFilesUnder } from '../files/fileStore.ts';
import { countOf } from '../cards/cardTypes.ts';
import { PRODUCT_DIR } from '../files/folderNames.ts';
import { errorText } from '../errorText.ts';
import { version } from '../../package.json';
import { BRAVE_FOLDER_ACCESS_FLAG, MAP_SERVER_URL, helpLinkFor } from '../links.ts';
import { flushSync, mount } from 'svelte';
import ProductDialog from '../page/client/ProductDialog.svelte';
import { GET_HELP_LABEL, OPEN_ANOTHER_PRODUCT, SAVED_TO_FILES } from '../page/layout.ts';
import { isDiagramImage } from '../diagrams/diagrams.ts';
import { checkVision, productNameOn, readBoard } from '../vision/board.ts';
import { isPhotoName } from '../vision/box.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';
import {
	BACKLOG_DIR,
	PRODUCT,
	DIAGRAMS_DIR,
	ENGINEERING_DIR,
	type Site,
	VISION_DIR,
	editableHost,
	showSource
} from './browserPages.ts';
import { QUERY_HREFS, VISION_QUERY, showPageInQuery } from './queryPages.ts';
import { productLabel } from '../page/productChoice.ts';
import { type RecentFolder, loadRecentFolders, rememberFolder } from './savedFolder.ts';
import { SITE_DEMO, SITE_GET_STARTED, SITE_HOME } from './sitePaths.ts';

const CHANGE_CHECK_MS = 3000;
const READ_WRITE = { mode: 'readwrite' } as const;
const MAP_SERVER_COMMAND = 'npx vision-to-product map';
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

const aboutLink = () => paragraph(link('About Vision to Product', SITE_HOME));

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
			element('code', MAP_SERVER_COMMAND),
			' in your project folder, then open ',
			link(MAP_SERVER_URL, MAP_SERVER_URL),
			'. This works in any browser, Safari included, and saves each card you drag to its file.'
		),
		paragraph(
			'Or open this page in a desktop browser built on Chromium, such as Google Chrome, Microsoft Edge or Opera. Or ',
			link('try the demo', SITE_DEMO),
			', which keeps your changes in the browser tab only.'
		),
		paragraph(
			'Brave turns folder access off. To turn it on, open ',
			element('code', BRAVE_FOLDER_ACCESS_FLAG),
			', select Enabled, and relaunch Brave.'
		)
	);
}

function showOpenButtons(saved: RecentFolder | undefined, error = ''): void {
	const buttons = paragraph(
		button(
			'Open project folder',
			() =>
				void pickFolder(openFolder, (text) => {
					showOpenButtons(saved, text);
				})
		)
	);
	if (saved)
		buttons.append(
			button(`Open ${saved.label.name} again`, () => {
				showIfFails(reopen(saved), cannotOpen(saved));
			})
		);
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
			link('Get started', SITE_GET_STARTED),
			' shows how to make one with your GenAI agent.'
		),
		aboutLink()
	);
}

function isPickerCancelled(error: unknown): boolean {
	return error instanceof DOMException && error.name === 'AbortError';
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

function showIfFails(work: Promise<void>, showProblem = showProblemNotice): void {
	work.catch((error: unknown) => {
		showProblem(errorText(error));
	});
}

function cannotOpen(saved: RecentFolder): (text: string) => void {
	return (text) => {
		showOpenButtons(saved, `${saved.label.name} cannot be opened: ${text}`);
	};
}

async function switchToFolder(folder: FileSystemDirectoryHandle): Promise<void> {
	await rememberFolder(folder);
	location.reload();
}

async function reopen(saved: RecentFolder): Promise<void> {
	if ((await saved.folder.requestPermission(READ_WRITE)) === 'granted') {
		await openFolder(saved.folder);
	} else showOpenButtons(saved, `The browser did not allow access to ${saved.label.name}.`);
}

const PRODUCT_PARTS = [BACKLOG_DIR, ENGINEERING_DIR, VISION_DIR, SETTINGS_FILE];

const isImage = (name: string) => isPhotoName(name) || isDiagramImage(name);

// A diagrams folder alone does not mark a product folder: many projects have one, for example in docs.
const readProduct = (product: FileSystemDirectoryHandle) =>
	readFolder(product, [...PRODUCT_PARTS, DIAGRAMS_DIR], isImage);

async function fileAt(folder: FileSystemDirectoryHandle, path: string): Promise<File> {
	const [name = '', ...rest] = path.split('/');
	if (rest.length > 0) return fileAt(await folder.getDirectoryHandle(name), rest.join('/'));
	return (await folder.getFileHandle(name)).getFile();
}

function imageReader(
	product: FileSystemDirectoryHandle,
	store: FolderFileStore
): () => Promise<Record<string, string>> {
	const known = new Map<string, { changed: string; url: string }>();
	const urlOf = async (path: string): Promise<string> => {
		const changed = store.read(path);
		const image = known.get(path);
		if (image?.changed === changed) return image.url;
		const url = URL.createObjectURL(await fileAt(product, path));
		known.set(path, { changed, url });
		return url;
	};
	return async () => {
		const paths = [VISION_DIR, DIAGRAMS_DIR].flatMap((dir) =>
			visibleFilesUnder(dir, store)
				.filter(isImage)
				.map((name) => joinPath(dir, name))
		);
		const entries = paths.map(async (path) => [path, await urlOf(path)] as const);
		return Object.fromEntries(await Promise.all(entries));
	};
}

async function openFolder(selected: FileSystemDirectoryHandle): Promise<void> {
	await rememberFolder(selected);
	const where = await productLocation(selected, PRODUCT_PARTS);
	if (where.found === 'none') {
		showNoProduct(selected);
		return;
	}
	if (where.found === 'inside' && where.folders.length > 1) {
		showProductChoice(selected, where.folders);
		return;
	}
	const [inside] = where.found === 'inside' ? where.folders : [];
	const folder = inside ? await selected.getDirectoryHandle(inside) : selected;
	const name = inside ? `${selected.name}/${inside}` : selected.name;
	const files = await readProduct(folder);
	const store = folderFileStore(folder, files, name);
	const label = productLabel(productNameOn(readBoard(VISION_DIR, store)), name);
	await rememberFolder(selected, label, folder);
	const readImageUrls = imageReader(folder, store);
	const site: Site = {
		files: store,
		pageHrefs: QUERY_HREFS,
		imageUrls: await readImageUrls()
	};
	let showChange: () => void | Promise<void> = () => {
		location.reload();
	};
	try {
		const redraw = showPageInQuery(
			site,
			editableHost(store, () => store.saved())
		);
		showChange = async () => {
			site.imageUrls = await readImageUrls();
			redraw();
		};
	} catch (error) {
		showOpenButtons(
			{ folder: selected, label },
			`The story map cannot be drawn: ${errorText(error)}`
		);
	}
	showProduct(selected, name, store);
	showFileChanges(folder, name, store, showChange);
}

function showNoProduct(selected: FileSystemDirectoryHandle): void {
	showStart(
		paragraph(element('code', selected.name), ' holds no product folder yet.'),
		element('h2', 'Start with your agent'),
		paragraph('In this folder, ask your GenAI agent: ', element('code', AGENT_REQUEST)),
		paragraph(
			'This page opens the product folder as soon as it appears. ',
			link('Get started', SITE_GET_STARTED),
			' shows how to give your agent the skills.'
		),
		element('h2', 'Or start here'),
		paragraph(
			button(`Create ${PRODUCT_DIR} folder`, () => void createProductFolder(selected)),
			button('Open another folder', () => void pickFolder(switchToFolder, showProblemNotice))
		),
		aboutLink()
	);
	watchForProduct(selected);
}

function showProductChoice(selected: FileSystemDirectoryHandle, folders: string[]): void {
	const openOne = async (name: string) => switchToFolder(await selected.getDirectoryHandle(name));
	showStart(
		paragraph(element('code', selected.name), ' holds more than one product folder. Select one:'),
		paragraph(
			...folders.map((name) =>
				button(name, () => {
					showIfFails(openOne(name));
				})
			)
		),
		aboutLink()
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

function checkUntil(isFinished: () => Promise<boolean>): void {
	const check = async () => {
		try {
			if (await isFinished()) return;
		} catch (error) {
			showProblemNotice(`The folder cannot be read now: ${errorText(error)}`);
			return;
		}
		setTimeout(() => void check(), CHANGE_CHECK_MS);
	};
	setTimeout(() => void check(), CHANGE_CHECK_MS);
}

function watchForProduct(selected: FileSystemDirectoryHandle): void {
	checkUntil(async () => {
		const isFound = (await productLocation(selected, PRODUCT_PARTS)).found !== 'none';
		if (isFound) location.reload();
		return isFound;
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

function showCheck(name: string, store: FolderFileStore): void {
	document.querySelectorAll('.notice, .sidebar-footer .check').forEach((shown) => {
		shown.remove();
	});
	const backlog = checkBacklog(PRODUCT, store);
	const problems = [...backlog.problems, ...checkVision(VISION_DIR, store).problems];
	if (problems.length > 0) {
		const list = document.createElement('ul');
		list.append(...problems.map((problem) => element('li', problem)));
		showNotice(element('strong', `${countOf(problems.length, 'problem')} in ${name}:`), list);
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

let recentFolders: RecentFolder[] = [];
let productDialog: ReturnType<typeof mount> | undefined;

async function reopenRecent(recent: RecentFolder | undefined): Promise<void> {
	if (!recent) return;
	const { folder, label } = recent;
	if ((await folder.requestPermission(READ_WRITE)) === 'granted') await switchToFolder(folder);
	else showProblemNotice(`The browser did not allow access to ${label.name}.`);
}

async function showRecentFolders(current: FileSystemDirectoryHandle): Promise<void> {
	recentFolders = [];
	for (const recent of await loadRecentFolders()) {
		if (!(await recent.folder.isSameEntry(current))) recentFolders.push(recent);
	}
	const dialog = (productDialog ??= mount(ProductDialog, {
		target: document.body,
		props: {
			onopen: (index: number) => {
				showIfFails(reopenRecent(recentFolders[index]));
			},
			onchoose: () => void pickFolder(switchToFolder, showProblemNotice)
		}
	}));
	// A dialog mounted by this click cannot open until Svelte has put it on the page.
	flushSync();
	dialog.open({
		products: recentFolders.map(({ label }) => ({ ...label, found: true })),
		canChoose: true
	});
}

function showProduct(
	selected: FileSystemDirectoryHandle,
	name: string,
	store: FolderFileStore
): void {
	showSource({
		name,
		note: SAVED_TO_FILES,
		action: button(OPEN_ANOTHER_PRODUCT, () => {
			showIfFails(showRecentFolders(selected));
		})
	});
	showCheck(name, store);
}

function showFileChanges(
	product: FileSystemDirectoryHandle,
	name: string,
	store: FolderFileStore,
	showChange: () => void | Promise<void>
): void {
	checkUntil(async () => {
		if (store.isSaving()) return false;
		const onDisk = await readProduct(product);
		if (!store.isSaving() && store.replaceFiles(onDisk)) {
			showCheck(name, store);
			await showChange();
		}
		return false;
	});
}

async function start(): Promise<void> {
	document.head.append(element('style', NOTICE_STYLE));
	if (!window.showDirectoryPicker) {
		showUnsupported();
		return;
	}
	const [saved] = await loadRecentFolders();
	if (saved && (await saved.folder.queryPermission(READ_WRITE)) === 'granted') {
		showIfFails(openFolder(saved.folder), cannotOpen(saved));
		return;
	}
	showOpenButtons(saved);
}

showIfFails(start());
