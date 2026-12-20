// Swaps parts of the page for the same parts of a fresh copy, so focus and scrolling stay.

import { EVENTS_PATH } from '../../map/routes.ts';

export function pageRedrawer(
	path: string,
	parts: string[],
	isBusy: () => boolean = () => false
): () => Promise<boolean> {
	let latestRedraw = 0;
	return async () => {
		latestRedraw += 1;
		const thisRedraw = latestRedraw;
		const response = await fetch(path);
		if (!response.ok) {
			location.reload();
			return false;
		}
		const page = new DOMParser().parseFromString(await response.text(), 'text/html');
		if (thisRedraw !== latestRedraw || isBusy()) return false;
		for (const selector of parts) {
			const shown = document.querySelector(selector);
			const fresh = page.querySelector(selector);
			if (!shown || !fresh) {
				location.reload();
				return false;
			}
			shown.replaceWith(fresh);
		}
		return true;
	};
}

export function redrawOnChange(
	redraw: () => Promise<void>,
	isBusy: () => boolean = () => false
): void {
	new EventSource(EVENTS_PATH).addEventListener('message', () => {
		if (!isBusy()) void redraw();
	});
}
