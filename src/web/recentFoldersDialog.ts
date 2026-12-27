// The "Open another product" dialog of the web app, filled with the folders saved in the browser.

import { flushSync, mount } from 'svelte';
import ProductDialog from '../page/client/ProductDialog.svelte';
import { showIfFails, showProblemNotice } from './pageParts.ts';
import { READ_WRITE, pickFolder, switchToFolder } from './pickFolder.ts';
import { type RecentFolder, loadRecentFolders } from './savedFolder.ts';

let recentFolders: RecentFolder[] = [];
let productDialog: ReturnType<typeof mount> | undefined;

async function reopenRecent(recent: RecentFolder | undefined): Promise<void> {
	if (!recent) return;
	const { folder, label } = recent;
	if ((await folder.requestPermission(READ_WRITE)) === 'granted') await switchToFolder(folder);
	else showProblemNotice(`The browser did not allow access to ${label.name}.`);
}

export async function showRecentFolders(current: FileSystemDirectoryHandle): Promise<void> {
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
