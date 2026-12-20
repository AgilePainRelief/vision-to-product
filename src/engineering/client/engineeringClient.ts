// Browser half of the engineering map: drag to move an item, open and edit a card, undo a change, redraw on change.

import { mount } from 'svelte';
import CardDialog from '../../map/client/CardDialog.svelte';
import { showCutGoalsOnHover } from '../../map/client/cutGoals.ts';
import { type DropTarget, dragToMove, elements, firstPast } from '../../map/client/dragToMove.ts';
import { ENGINEERING_MOVE_PATH, EVENTS_PATH } from '../../map/routes.ts';
import { undoOnRequest } from '../../page/client/changes.ts';
import { pageRedrawer } from '../../page/client/redraw.ts';
import { ENGINEERING_PATH } from '../../page/tools.ts';

interface Move {
	card: string;
	parent: string | null;
	horizon: string | null;
	before: string | null;
}

const isDragging = dragToMove({ movePath: ENGINEERING_MOVE_PATH, targetAt, redraw });
const redrawMapParts = pageRedrawer(ENGINEERING_PATH, ['.legend', '.map'], isDragging);
const cardDialog = mount(CardDialog, { target: document.body, props: { onsaved: redraw } });

// Every drag ends with a redraw, so a change that arrives during one is not lost.
new EventSource(EVENTS_PATH).addEventListener('message', () => {
	if (!isDragging()) void redraw();
});

function targetAt(element: Element, event: DragEvent, note: HTMLElement): DropTarget<Move> | null {
	const id = note.dataset.card ?? '';
	const isComponent = note.dataset.type === 'component';

	const lane = element.closest<HTMLElement>('.component-lane');
	if (lane) {
		const lanes = elements('.component-lane').filter((other) => other.dataset.card !== id);
		return {
			element: lane,
			move: {
				card: id,
				parent: null,
				horizon: null,
				before: firstPast(lanes, (box) => event.clientX < box.left + box.width / 2)
			},
			hint: null,
			refusal: isComponent ? null : 'Drop an improvement in a cell under a component',
			previewInPlace: false
		};
	}

	const cell = element.closest<HTMLElement>('.cell');
	if (!cell) return null;
	const cards = [...cell.querySelectorAll<HTMLElement>('.note')].filter((card) => card !== note);
	return {
		element: cell,
		move: {
			card: id,
			parent: cell.dataset.parent ?? null,
			horizon: cell.dataset.horizon ?? null,
			before: firstPast(cards, (box) => event.clientY < box.top + box.height / 2)
		},
		hint: null,
		refusal: isComponent ? 'Drop a component in the top row' : null,
		previewInPlace: !isComponent
	};
}

async function redraw(): Promise<void> {
	if (!(await redrawMapParts())) return;
	showCutGoalsOnHover();
	await cardDialog.refresh();
}

undoOnRequest(redraw);
void document.fonts.ready.then(showCutGoalsOnHover);
