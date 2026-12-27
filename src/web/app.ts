// The web app: opens a project or product folder on the user's computer and edits its files in place.

import '../styles/web-app.css';
import { errorText } from '../errorText.ts';
import {
	type FolderFileStore,
	folderFileStore,
	productLocation
} from '../files/folderFileStore.ts';
import { PRODUCT_DIR } from '../files/folderNames.ts';
import { BRAVE_FOLDER_ACCESS_FLAG, MAP_SERVER_URL } from '../links.ts';
import { OPEN_ANOTHER_PRODUCT, SAVED_TO_FILES } from '../page/layout.ts';
import { productLabel } from '../page/productChoice.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';
import { productNameOn, readBoard } from '../vision/board.ts';
import { BACKLOG_DIR, type Site, VISION_DIR, editableHost, showSource } from './browserPages.ts';
import { showCheck } from './checkNote.ts';
import { checkUntil } from './folderWatch.ts';
import {
	aboutLink,
	button,
	element,
	link,
	paragraph,
	showIfFails,
	showProblemNotice,
	showStart
} from './pageParts.ts';
import { READ_WRITE, pickFolder, switchToFolder } from './pickFolder.ts';
import { PRODUCT_PARTS, imageReader, readProduct } from './productFiles.ts';
import { QUERY_HREFS, VISION_QUERY, showPageInQuery } from './queryPages.ts';
import { showRecentFolders } from './recentFoldersDialog.ts';
import { type RecentFolder, loadRecentFolders, rememberFolder } from './savedFolder.ts';
import { SITE_DEMO, SITE_GET_STARTED } from './sitePaths.ts';

const MAP_SERVER_COMMAND = 'npx vision-to-product map';
const AGENT_REQUEST = 'Make a product vision board for <one sentence about your product>.';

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

function cannotOpen(saved: RecentFolder): (text: string) => void {
	return (text) => {
		showOpenButtons(saved, `${saved.label.name} cannot be opened: ${text}`);
	};
}

async function reopen(saved: RecentFolder): Promise<void> {
	if ((await saved.folder.requestPermission(READ_WRITE)) === 'granted') {
		await openFolder(saved.folder);
	} else showOpenButtons(saved, `The browser did not allow access to ${saved.label.name}.`);
}

interface OpenedProduct {
	folder: FileSystemDirectoryHandle;
	name: string;
	store: FolderFileStore;
	label: RecentFolder['label'];
}

async function readOpenedProduct(
	selected: FileSystemDirectoryHandle,
	inside: string | undefined
): Promise<OpenedProduct> {
	const folder = inside ? await selected.getDirectoryHandle(inside) : selected;
	const name = inside ? `${selected.name}/${inside}` : selected.name;
	const store = folderFileStore(folder, await readProduct(folder), name);
	const label = productLabel(productNameOn(readBoard(VISION_DIR, store)), name);
	return { folder, name, store, label };
}

type ShowChange = () => void | Promise<void>;

async function drawPages(
	selected: FileSystemDirectoryHandle,
	{ folder, store, label }: OpenedProduct
): Promise<ShowChange> {
	const readImageUrls = imageReader(folder, store);
	const site: Site = {
		files: store,
		pageHrefs: QUERY_HREFS,
		imageUrls: await readImageUrls()
	};
	try {
		await import('../styles/tools.css');
		const redraw = showPageInQuery(
			site,
			editableHost(store, () => store.saved())
		);
		return async () => {
			site.imageUrls = await readImageUrls();
			redraw();
		};
	} catch (error) {
		showOpenButtons(
			{ folder: selected, label },
			`The story map cannot be drawn: ${errorText(error)}`
		);
		return () => {
			location.reload();
		};
	}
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
	const opened = await readOpenedProduct(selected, inside);
	await rememberFolder(selected, opened.label, opened.folder);
	const showChange = await drawPages(selected, opened);
	showProduct(selected, opened.name, opened.store);
	showFileChanges(opened.folder, opened.name, opened.store, showChange);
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

function watchForProduct(selected: FileSystemDirectoryHandle): void {
	checkUntil(async () => {
		const isFound = (await productLocation(selected, PRODUCT_PARTS)).found !== 'none';
		if (isFound) location.reload();
		return isFound;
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
		action: button(
			OPEN_ANOTHER_PRODUCT,
			() => {
				showIfFails(showRecentFolders(selected));
			},
			''
		)
	});
	showCheck(name, store);
}

function showFileChanges(
	product: FileSystemDirectoryHandle,
	name: string,
	store: FolderFileStore,
	showChange: ShowChange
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
