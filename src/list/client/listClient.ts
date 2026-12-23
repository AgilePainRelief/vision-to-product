// Browser half of the product backlog list: where a dragged story lands.

import { type DropTarget, firstPast } from '../../map/client/dragToMove.ts';
import { startMapPage } from '../../map/client/mapPage.ts';
import { LIST_MOVE_PATH } from '../../map/routes.ts';
import { LIST_PATH } from '../../page/tools.ts';
import type { ListMove } from '../listMoveChanges.ts';

function targetAt(
	element: Element,
	event: DragEvent,
	row: HTMLElement
): DropTarget<ListMove> | null {
	const section = element.closest<HTMLElement>('.slice-list');
	const list = section?.querySelector('ol');
	if (!section || !list) return null;
	const others = [...list.querySelectorAll<HTMLElement>('.row')].filter((other) => other !== row);
	return {
		element: list,
		move: {
			card: row.dataset.card ?? '',
			slice: section.dataset.slice ?? null,
			before: firstPast(others, (box) => event.clientY < box.top + box.height / 2)
		},
		hint: null,
		refusal: null,
		previewInPlace: true
	};
}

startMapPage({
	path: LIST_PATH,
	parts: ['.legend', '.backlog-list'],
	movePath: LIST_MOVE_PATH,
	targetAt
});
