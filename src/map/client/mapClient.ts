// Browser half of the story map server: drag to move an item or change its layer, open a card in a dialog, reload on change.

import { type ItemType, SLICE_ROW_TYPES, inSliceRows } from '../../backlog/itemTypes.ts';

interface Move {
	card: string;
	type: ItemType;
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

new EventSource('/events').addEventListener('message', () => location.reload());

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

function targetAt(element: Element, event: DragEvent, item: HTMLElement): Target | null {
	const id = item.dataset.card ?? '';
	const type = item.dataset.type;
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
			hint: type === 'activity' ? null : 'Becomes an activity',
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
				type === 'step' ? null : `Becomes a step of ${stepLane.dataset.activityTitle ?? activity}`,
			refusal:
				activity === id ? 'An activity cannot be its own step' : (item.dataset.refuseStep ?? null)
		};
	}

	const cell = element.closest<HTMLElement>('.cell');
	if (!cell) return null;
	const parent = cell.dataset.parent ?? '';
	const cards = [...cell.querySelectorAll<HTMLElement>('.story, .defect')].filter(
		(card) => card !== item
	);
	const rowType = SLICE_ROW_TYPES.find((cellType) => cellType === type) ?? 'story';
	const rowRefusal = rowType === 'defect' ? item.dataset.refuseDefect : item.dataset.refuseStory;
	return {
		element: cell,
		move: {
			card: id,
			type: rowType,
			parent,
			slice: cell.dataset.slice ?? null,
			before: firstPast(cards, (box) => event.clientY < box.top + box.height / 2)
		},
		hint: type === rowType ? null : `Becomes a story in ${cell.dataset.slice ?? 'No slice'}`,
		refusal: parent === id ? 'A step cannot hold itself' : (rowRefusal ?? null)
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
	if (!inSliceRows(target.move.type) || item.dataset.type !== target.move.type) return;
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
	dragged?.classList.remove('dragging');
	dragged = null;
	showHint(null, event);
	if (!dropped) location.reload();
});

async function moveItem(move: Move): Promise<void> {
	const response = await fetch('/move', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(move)
	});
	if (response.ok) return;
	alert(`The item did not move: ${await response.text()}`);
	location.reload();
}

export {};
