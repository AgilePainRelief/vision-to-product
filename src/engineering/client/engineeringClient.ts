// Browser half of the engineering map: where a dragged component or improvement lands.

import { type DropTarget, elements, firstPast } from '../../map/client/dragToMove.ts';
import { startMapPage } from '../../map/client/mapPage.ts';
import { ENGINEERING_MOVE_PATH } from '../../map/routes.ts';
import type { EngineeringMove } from '../engineeringMoveChanges.ts';
import { ENGINEERING_PATH } from '../../page/tools.ts';

function targetAt(
	element: Element,
	event: DragEvent,
	note: HTMLElement
): DropTarget<EngineeringMove> | null {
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

startMapPage({
	path: ENGINEERING_PATH,
	parts: ['.legend', '.map'],
	movePath: ENGINEERING_MOVE_PATH,
	targetAt
});
