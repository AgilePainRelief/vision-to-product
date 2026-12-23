// Browser half of the product backlog list: where a dragged story lands.

import { type DropTarget, aboveMiddle, firstPast } from '../../map/client/dragToMove.ts';
import { startMapPage } from '../../map/client/mapPage.ts';
import { LIST_MOVE_PATH } from '../../map/routes.ts';
import { LIST_PATH } from '../../page/tools.ts';
import type { ListMove } from '../listMoveChanges.ts';
import {
	BACKLOG_LIST_CLASS,
	LEGEND_CLASS,
	ROW_CLASS,
	SLICE_LIST_CLASS,
	byClass
} from '../../map/pageClasses.ts';

function targetAt(
	element: Element,
	event: DragEvent,
	row: HTMLElement
): DropTarget<ListMove> | null {
	const section = element.closest<HTMLElement>(byClass(SLICE_LIST_CLASS));
	const list = section?.querySelector('ol');
	if (!section || !list) return null;
	const others = [...list.querySelectorAll<HTMLElement>(byClass(ROW_CLASS))].filter(
		(other) => other !== row
	);
	return {
		element: list,
		move: {
			card: row.dataset.card ?? '',
			slice: section.dataset.slice ?? null,
			before: firstPast(others, aboveMiddle(event))
		},
		hint: null,
		refusal: null,
		previewInPlace: true
	};
}

startMapPage({
	path: LIST_PATH,
	parts: [LEGEND_CLASS, BACKLOG_LIST_CLASS].map(byClass),
	movePath: LIST_MOVE_PATH,
	targetAt
});
