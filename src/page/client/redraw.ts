// Swaps parts of the page for the same parts of a fresh copy, so focus and scrolling stay.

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
