// "Open another product" on pages from the map server only: the web app has its own, in src/web/app.ts.
// Only pages that `vision-to-product map` serves have its button, so it does nothing elsewhere.

import { mount } from 'svelte';
import { CHOOSE_PRODUCT_PATH, OPEN_PRODUCT_PATH, RECENT_PRODUCTS_PATH } from '../../map/routes.ts';
import { MAP_SERVER_OPEN_PRODUCT_CLASS } from '../layout.ts';
import { postJson } from './postJson.ts';
import ProductDialog from './ProductDialog.svelte';

interface RecentProducts {
	products: { name: string; folder: string; found: boolean }[];
	canChoose: boolean;
}

const ADD_PRODUCT_COMMAND = 'vision-to-product map';

async function askToOpen(path: string, body: unknown): Promise<void> {
	const response = await postJson(path, body);
	if (!response.ok) {
		alert(`The product did not open: ${await response.text()}`);
		return;
	}
	const { opened } = (await response.json()) as { opened: boolean };
	if (opened) location.reload();
}

export function startMapServerProductSwitch(): void {
	const button = document.querySelector(`.${MAP_SERVER_OPEN_PRODUCT_CLASS}`);
	if (!button) return;
	let recent: RecentProducts = { products: [], canChoose: false };
	const dialog = mount(ProductDialog, {
		target: document.body,
		props: {
			onopen: (index: number) => {
				void askToOpen(OPEN_PRODUCT_PATH, { folder: recent.products[index]?.folder });
			},
			onchoose: () => void askToOpen(CHOOSE_PRODUCT_PATH, {})
		}
	});
	const showRecentProducts = async (): Promise<void> => {
		const response = await fetch(RECENT_PRODUCTS_PATH);
		if (!response.ok) {
			alert(`The recent products did not load: ${await response.text()}`);
			return;
		}
		recent = (await response.json()) as RecentProducts;
		const inPlainBrowser = !recent.canChoose;
		dialog.open({
			products: recent.products.map(({ name, folder, found }) => ({ name, detail: folder, found })),
			canChoose: recent.canChoose,
			...(inPlainBrowser ? { addProductCommand: ADD_PRODUCT_COMMAND } : {})
		});
	};
	button.addEventListener('click', () => void showRecentProducts());
}
