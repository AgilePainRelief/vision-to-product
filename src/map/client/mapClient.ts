// Browser half of the story map server: drag to move an item, open and edit a card, undo a change, redraw on change.

import { mount } from 'svelte';
import { NO_SLICE } from '../../backlog/cardFormat.ts';
import { isExtraType, layerOf } from '../../backlog/itemTypes.ts';
import { undoOnRequest } from '../../page/client/changes.ts';
import { pageRedrawer } from '../../page/client/redraw.ts';
import { MAP_PATH } from '../../page/tools.ts';
import { EVENTS_PATH, MOVE_PATH } from '../routes.ts';
import CardDialog from './CardDialog.svelte';
import { showCutGoalsOnHover } from './cutGoals.ts';
import { type DropTarget, dragToMove, elements, firstPast } from './dragToMove.ts';

interface Move {
	card: string;
	type: string;
	parent: string | null;
	slice: string | null;
	before: string | null;
}

const isDragging = dragToMove({ movePath: MOVE_PATH, targetAt, redraw });
const redrawMapParts = pageRedrawer(MAP_PATH, ['.vision-statement', '.legend', '.map'], isDragging);
const cardDialog = mount(CardDialog, { target: document.body, props: { onsaved: redraw } });

// Every drag ends with a redraw, so a change that arrives during one is not lost.
new EventSource(EVENTS_PATH).addEventListener('message', () => {
	if (!isDragging()) void redraw();
});

function becomes(type: string, result: string): string {
	return isExtraType(type) ? `Becomes ${result}, no longer a ${type}` : `Becomes ${result}`;
}

function targetAt(element: Element, event: DragEvent, item: HTMLElement): DropTarget<Move> | null {
	const id = item.dataset.card ?? '';
	const type = item.dataset.type ?? 'story';
	const rightOfPointer = (box: DOMRect) => event.clientX < box.left + box.width / 2;

	const activityLane = element.closest<HTMLElement>('.activity-lane');
	if (activityLane) {
		const lanes = elements('.activity-lane').filter((lane) => lane.dataset.card !== id);
		return {
			element: activityLane,
			move: {
				card: id,
				type: 'activity',
				parent: null,
				slice: null,
				before: firstPast(lanes, rightOfPointer)
			},
			hint: type === 'activity' ? null : becomes(type, 'an activity'),
			refusal: item.dataset.refuseActivity ?? null,
			previewInPlace: false
		};
	}

	const stepLane = element.closest<HTMLElement>('.step-lane');
	if (stepLane) {
		const activity = stepLane.dataset.activity ?? '';
		const lanes = elements('.step-lane[data-card]').filter(
			(lane) => lane.dataset.activity === activity && lane.dataset.card !== id
		);
		return {
			element: stepLane,
			move: {
				card: id,
				type: 'step',
				parent: activity,
				slice: null,
				before: firstPast(lanes, rightOfPointer)
			},
			hint:
				type === 'step'
					? null
					: becomes(type, `a step of ${stepLane.dataset.activityTitle ?? activity}`),
			refusal:
				activity === id ? 'An activity cannot be its own step' : (item.dataset.refuseStep ?? null),
			previewInPlace: false
		};
	}

	const cell = element.closest<HTMLElement>('.cell');
	if (!cell) return null;
	const isOwnColumn = cell.dataset.parent === id;
	const parent = isOwnColumn ? item.dataset.ownColumnParent : cell.dataset.parent;
	const cards = [...cell.querySelectorAll<HTMLElement>('.note')].filter((card) => card !== item);
	const cellType = layerOf(type) === 'story' ? type : 'story';
	const sliceName = cell.dataset.slice ?? NO_SLICE;
	const story = isOwnColumn
		? `a story of ${item.dataset.ownColumnTitle ?? ''} in ${sliceName}`
		: `a story in ${sliceName}`;
	return {
		element: cell,
		move: {
			card: id,
			type: cellType,
			parent: parent ?? '',
			slice: cell.dataset.slice ?? null,
			before: firstPast(cards, (box) => event.clientY < box.top + box.height / 2)
		},
		hint: type === cellType ? null : becomes(type, story),
		refusal: item.dataset.refuseCell ?? (parent ? null : 'Drop it in another column'),
		previewInPlace: type === cellType
	};
}

async function redraw(): Promise<void> {
	if (!(await redrawMapParts())) return;
	showCutGoalsOnHover();
	await cardDialog.refresh();
}

undoOnRequest(redraw);
void document.fonts.ready.then(showCutGoalsOnHover);
