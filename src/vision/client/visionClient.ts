// Browser half of the vision page: create the board, redraw on change.

import { pageRedrawer } from '../../page/client/redraw.ts';
import { VISION_PATH } from '../../page/tools.ts';

const redraw = pageRedrawer(VISION_PATH, ['h1', '.vision-content']);

async function createBoard(): Promise<void> {
	const response = await fetch(VISION_PATH, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: '{}'
	});
	if (!response.ok) alert(await response.text());
	await redraw();
}

new EventSource('/events').addEventListener('message', () => void redraw());

document.addEventListener('click', (event) => {
	if (event.target instanceof Element && event.target.closest('.create-board')) void createBoard();
});
