// Browser half of the engineering map: where a dragged component or improvement lands.

import {
	type DropTarget,
	aboveMiddle,
	elements,
	firstPast,
	leftOfMiddle
} from '../../cardPages/client/dragToMove.ts';
import { startCardPage } from '../../cardPages/client/cardPage.ts';
import { ENGINEERING_MOVE_PATH } from '../../page/routes.ts';
import type { EngineeringMove } from '../engineeringMoveChanges.ts';
import { ENGINEERING_PATH } from '../../page/tools.ts';
import {
	CELL_CLASS,
	COMPONENT_LANE_CLASS,
	LEGEND_CLASS,
	MAP_CLASS,
	NOTE_CLASS,
	byClass
} from '../../cardPages/pageClasses.ts';

interface Dragged {
	note: HTMLElement;
	id: string;
	isComponent: boolean;
	event: DragEvent;
}

function componentLaneTarget(
	lane: HTMLElement,
	{ id, isComponent, event }: Dragged
): DropTarget<EngineeringMove> {
	const lanes = elements(byClass(COMPONENT_LANE_CLASS)).filter(
		(other) => other.dataset.card !== id
	);
	return {
		element: lane,
		move: {
			card: id,
			parent: null,
			horizon: null,
			before: firstPast(lanes, leftOfMiddle(event))
		},
		hint: null,
		refusal: isComponent ? null : 'Drop an improvement in a cell under a component',
		previewInPlace: false
	};
}

function cellTarget(
	cell: HTMLElement,
	{ note, id, isComponent, event }: Dragged
): DropTarget<EngineeringMove> {
	const cards = [...cell.querySelectorAll<HTMLElement>(byClass(NOTE_CLASS))].filter(
		(card) => card !== note
	);
	return {
		element: cell,
		move: {
			card: id,
			parent: cell.dataset.parent ?? null,
			horizon: cell.dataset.horizon ?? null,
			before: firstPast(cards, aboveMiddle(event))
		},
		hint: null,
		refusal: isComponent ? 'Drop a component in the top row' : null,
		previewInPlace: !isComponent
	};
}

function targetAt(
	element: Element,
	event: DragEvent,
	note: HTMLElement
): DropTarget<EngineeringMove> | null {
	const dragged = {
		note,
		event,
		id: note.dataset.card ?? '',
		isComponent: note.dataset.type === 'component'
	};
	const lane = element.closest<HTMLElement>(byClass(COMPONENT_LANE_CLASS));
	if (lane) return componentLaneTarget(lane, dragged);
	const cell = element.closest<HTMLElement>(byClass(CELL_CLASS));
	return cell ? cellTarget(cell, dragged) : null;
}

startCardPage({
	path: ENGINEERING_PATH,
	parts: [LEGEND_CLASS, MAP_CLASS].map(byClass),
	movePath: ENGINEERING_MOVE_PATH,
	targetAt
});
