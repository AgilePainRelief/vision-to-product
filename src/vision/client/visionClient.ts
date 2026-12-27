// Browser half of the vision page: create and edit the board, undo a change, redraw on change.

import { mount } from 'svelte';
import { postChange, undoOnRequest } from '../../page/client/changes.ts';
import { pageRedrawer, redrawOnChange } from '../../page/client/redraw.ts';
import { CREATE_BOARD_PATH } from '../../page/routes.ts';
import { VISION_PATH } from '../../page/tools.ts';
import BoardDialog from './BoardDialog.svelte';

const redrawPageParts = pageRedrawer(VISION_PATH, ['h1', '.vision-content']);
const boardDialog = mount(BoardDialog, { target: document.body, props: { onsaved: redraw } });

async function redraw(): Promise<void> {
	if (await redrawPageParts()) await boardDialog.refresh();
}

redrawOnChange(redraw);
undoOnRequest(redraw);

document.addEventListener('click', (event) => {
	if (!(event.target instanceof Element)) return;
	if (event.target.closest('.create-board')) {
		void postChange(CREATE_BOARD_PATH, {}, 'The board was not created').then(redraw);
	}
	if (event.target.closest('.edit-board')) void boardDialog.open();
});
