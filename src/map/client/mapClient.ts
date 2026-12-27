// Browser half of the story map: where a dragged card lands, and what it becomes.

import { NO_SLICE } from '../../cards/cardFormat.ts';
import { isExtraType, layerOf } from '../../cards/cardTypes.ts';
import { MAP_PATH } from '../../page/tools.ts';
import type { Move } from '../moveChanges.ts';
import { MOVE_PATH } from '../../page/routes.ts';
import {
	type DropTarget,
	aboveMiddle,
	elements,
	firstPast,
	leftOfMiddle
} from '../../cardPages/client/dragToMove.ts';
import { startCardPage } from '../../cardPages/client/cardPage.ts';
import {
	ACTIVITY_LANE_CLASS,
	CELL_CLASS,
	LEGEND_CLASS,
	MAP_CLASS,
	NOTE_CLASS,
	STEP_LANE_CLASS,
	VISION_STATEMENT_CLASS,
	byClass
} from '../../cardPages/pageClasses.ts';

function becomes(type: string, result: string): string {
	return isExtraType(type) ? `Becomes ${result}, no longer a ${type}` : `Becomes ${result}`;
}

interface Dragged {
	draggedCard: HTMLElement;
	id: string;
	type: string;
	event: DragEvent;
}

function activityLaneTarget(
	activityLane: HTMLElement,
	{ draggedCard, id, type, event }: Dragged
): DropTarget<Move> {
	const lanes = elements(byClass(ACTIVITY_LANE_CLASS)).filter((lane) => lane.dataset.card !== id);
	return {
		element: activityLane,
		move: {
			card: id,
			type: 'activity',
			parent: null,
			slice: null,
			before: firstPast(lanes, leftOfMiddle(event))
		},
		hint: type === 'activity' ? null : becomes(type, 'an activity'),
		refusal: draggedCard.dataset.refuseActivity ?? null,
		previewInPlace: false
	};
}

function stepLaneTarget(
	stepLane: HTMLElement,
	{ draggedCard, id, type, event }: Dragged
): DropTarget<Move> {
	const activity = stepLane.dataset.activity ?? '';
	const lanes = elements(`${byClass(STEP_LANE_CLASS)}[data-card]`).filter(
		(lane) => lane.dataset.activity === activity && lane.dataset.card !== id
	);
	return {
		element: stepLane,
		move: {
			card: id,
			type: 'step',
			parent: activity,
			slice: null,
			before: firstPast(lanes, leftOfMiddle(event))
		},
		hint:
			type === 'step'
				? null
				: becomes(type, `a step of ${stepLane.dataset.activityTitle ?? activity}`),
		refusal:
			activity === id
				? 'An activity cannot be its own step'
				: (draggedCard.dataset.refuseStep ?? null),
		previewInPlace: false
	};
}

function storyIn(sliceName: string, ownColumnCard: HTMLElement | null): string {
	if (!ownColumnCard) return `a story in ${sliceName}`;
	return `a story of ${ownColumnCard.dataset.ownColumnTitle ?? ''} in ${sliceName}`;
}

function cellTarget(
	cell: HTMLElement,
	{ draggedCard, id, type, event }: Dragged
): DropTarget<Move> {
	const isOwnColumn = cell.dataset.parent === id;
	const parent = isOwnColumn ? draggedCard.dataset.ownColumnParent : cell.dataset.parent;
	const cards = [...cell.querySelectorAll<HTMLElement>(byClass(NOTE_CLASS))].filter(
		(card) => card !== draggedCard
	);
	const cellType = layerOf(type) === 'story' ? type : 'story';
	const story = storyIn(cell.dataset.slice ?? NO_SLICE, isOwnColumn ? draggedCard : null);
	return {
		element: cell,
		move: {
			card: id,
			type: cellType,
			parent: parent ?? '',
			slice: cell.dataset.slice ?? null,
			before: firstPast(cards, aboveMiddle(event))
		},
		hint: type === cellType ? null : becomes(type, story),
		refusal: draggedCard.dataset.refuseCell ?? (parent ? null : 'Drop it in another column'),
		previewInPlace: type === cellType
	};
}

function targetAt(
	element: Element,
	event: DragEvent,
	draggedCard: HTMLElement
): DropTarget<Move> | null {
	const dragged = {
		draggedCard,
		event,
		id: draggedCard.dataset.card ?? '',
		type: draggedCard.dataset.type ?? 'story'
	};
	const activityLane = element.closest<HTMLElement>(byClass(ACTIVITY_LANE_CLASS));
	if (activityLane) return activityLaneTarget(activityLane, dragged);
	const stepLane = element.closest<HTMLElement>(byClass(STEP_LANE_CLASS));
	if (stepLane) return stepLaneTarget(stepLane, dragged);
	const cell = element.closest<HTMLElement>(byClass(CELL_CLASS));
	return cell ? cellTarget(cell, dragged) : null;
}

startCardPage({
	path: MAP_PATH,
	parts: [VISION_STATEMENT_CLASS, LEGEND_CLASS, MAP_CLASS].map(byClass),
	movePath: MOVE_PATH,
	targetAt
});
