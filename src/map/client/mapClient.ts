// Browser half of the story map server: drag to move an item or change its layer, undo a move, open a card in a dialog, redraw on change.

import { isExtraType, layerOf } from '../../backlog/itemTypes.ts';
import { MAP_PATH } from '../../page/tools.ts';
import { MOVE_PATH, UNDO_PATH } from '../routes.ts';

interface Move {
	card: string;
	type: string;
	parent: string | null;
	slice: string | null;
	before: string | null;
}

interface Target {
	element: HTMLElement;
	move: Move;
	hint: string | null;
	refusal: string | null;
}

let dragged: HTMLElement | null = null;
let dropped = false;
let highlighted: HTMLElement | null = null;
const hintBox = document.querySelector<HTMLElement>('.drop-hint');

const cardDialog = document.querySelector<HTMLDialogElement>('dialog.card');
const cardContent = cardDialog?.querySelector<HTMLElement>('.card-content');
const CARD_HASH = /^#card=(.+)$/;
const REDRAWN_PARTS = ['.vision-statement', '.legend', '.map'];
let latestRedraw = 0;

const isDragging = (): boolean => dragged !== null && !dropped;

// Every drag ends with a redraw, so a change that arrives during one is not lost.
new EventSource('/events').addEventListener('message', () => {
	if (!isDragging()) void redraw();
});

async function showCardInHash(): Promise<void> {
	if (!cardDialog || !cardContent) return;
	const encodedId = CARD_HASH.exec(location.hash)?.[1];
	if (!encodedId) return cardDialog.close();
	const response = await fetch(`/card/${encodeURIComponent(decodeURIComponent(encodedId))}`);
	if (response.ok) cardContent.innerHTML = await response.text();
	else cardContent.textContent = await response.text();
	if (!cardDialog.open) cardDialog.showModal();
}

function isOutside(box: DOMRect, event: MouseEvent): boolean {
	return (
		event.clientX < box.left ||
		event.clientX > box.right ||
		event.clientY < box.top ||
		event.clientY > box.bottom
	);
}

window.addEventListener('hashchange', () => void showCardInHash());
cardDialog?.addEventListener('close', () => {
	history.replaceState(null, '', location.pathname + location.search);
});
cardDialog?.querySelector('.close')?.addEventListener('click', () => cardDialog.close());
cardDialog?.addEventListener('click', (event) => {
	if (event.target === cardDialog && isOutside(cardDialog.getBoundingClientRect(), event)) {
		cardDialog.close();
	}
});
void showCardInHash();

function elements(selector: string): HTMLElement[] {
	return [...document.querySelectorAll<HTMLElement>(selector)];
}

function firstPast(candidates: HTMLElement[], isPast: (box: DOMRect) => boolean): string | null {
	return (
		candidates.find((candidate) => isPast(candidate.getBoundingClientRect()))?.dataset.card ?? null
	);
}

function becomes(type: string, result: string): string {
	return isExtraType(type) ? `Becomes ${result}, no longer a ${type}` : `Becomes ${result}`;
}

function targetAt(element: Element, event: DragEvent, item: HTMLElement): Target | null {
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
			refusal: item.dataset.refuseActivity ?? null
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
				activity === id ? 'An activity cannot be its own step' : (item.dataset.refuseStep ?? null)
		};
	}

	const cell = element.closest<HTMLElement>('.cell');
	if (!cell) return null;
	const isOwnColumn = cell.dataset.parent === id;
	const parent = isOwnColumn ? item.dataset.ownColumnParent : cell.dataset.parent;
	const cards = [...cell.querySelectorAll<HTMLElement>('.note')].filter((card) => card !== item);
	const cellType = layerOf(type) === 'story' ? type : 'story';
	const sliceName = cell.dataset.slice ?? 'No slice';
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
		refusal: item.dataset.refuseCell ?? (parent ? null : 'Drop it in another column')
	};
}

function showHint(target: Target | null, event: DragEvent): void {
	highlighted?.classList.remove('drop-target');
	highlighted = target?.element ?? null;
	highlighted?.classList.add('drop-target');
	if (!hintBox) return;
	const text = target?.refusal ?? target?.hint;
	hintBox.hidden = !text;
	hintBox.textContent = text ?? '';
	hintBox.classList.toggle('refused', Boolean(target?.refusal));
	hintBox.style.left = `${event.clientX + 14}px`;
	hintBox.style.top = `${event.clientY + 14}px`;
}

function previewInCell(target: Target, item: HTMLElement): void {
	if (layerOf(target.move.type) !== 'story' || item.dataset.type !== target.move.type) return;
	const before = [...target.element.children].find(
		(child) => child instanceof HTMLElement && child.dataset.card === target.move.before
	);
	if (item.parentElement !== target.element || item.nextElementSibling !== (before ?? null)) {
		target.element.insertBefore(item, before ?? null);
	}
}

document.addEventListener('dragstart', (event) => {
	if (!(event.target instanceof Element)) return;
	dragged = event.target.closest<HTMLElement>('a.note[draggable="true"]');
	if (!dragged || !event.dataTransfer) return;
	dropped = false;
	event.dataTransfer.effectAllowed = 'move';
	event.dataTransfer.setData('text/plain', dragged.dataset.card ?? '');
	dragged.classList.add('dragging');
});

document.addEventListener('dragover', (event) => {
	if (!dragged || !(event.target instanceof Element)) return;
	const target = targetAt(event.target, event, dragged);
	showHint(target, event);
	if (!target || target.refusal) return;
	event.preventDefault();
	previewInCell(target, dragged);
});

document.addEventListener('drop', (event) => {
	if (!dragged || !(event.target instanceof Element)) return;
	const target = targetAt(event.target, event, dragged);
	if (!target || target.refusal) return;
	event.preventDefault();
	dropped = true;
	void moveItem(target.move);
});

document.addEventListener('dragend', (event) => {
	if (!dragged) return;
	dragged.classList.remove('dragging');
	dragged = null;
	showHint(null, event);
	if (!dropped) void redraw();
});

async function redraw(): Promise<void> {
	latestRedraw += 1;
	const thisRedraw = latestRedraw;
	const response = await fetch(MAP_PATH);
	if (!response.ok) return location.reload();
	const page = new DOMParser().parseFromString(await response.text(), 'text/html');
	if (thisRedraw !== latestRedraw || isDragging()) return;
	for (const selector of REDRAWN_PARTS) {
		const shown = document.querySelector(selector);
		const fresh = page.querySelector(selector);
		if (!shown || !fresh) return location.reload();
		shown.replaceWith(fresh);
	}
	if (cardDialog?.open) await showCardInHash();
}

async function change(path: string, body: unknown, failure: string): Promise<void> {
	const response = await fetch(path, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});
	if (!response.ok) alert(`${failure}: ${await response.text()}`);
	await redraw();
}

function moveItem(move: Move): Promise<void> {
	return change(MOVE_PATH, move, 'The item did not move');
}

function undoMove(): Promise<void> {
	return change(UNDO_PATH, {}, 'The move was not undone');
}

function isUndoKey(event: KeyboardEvent): boolean {
	const isCommand = event.metaKey || event.ctrlKey;
	return isCommand && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'z';
}

document.addEventListener('click', (event) => {
	if (event.target instanceof Element && event.target.closest('button.undo')) void undoMove();
});

document.addEventListener('keydown', (event) => {
	if (!isUndoKey(event) || cardDialog?.open || !document.querySelector('button.undo')) return;
	if (
		event.target instanceof Element &&
		event.target.closest('input, textarea, [contenteditable]')
	) {
		return;
	}
	event.preventDefault();
	void undoMove();
});
