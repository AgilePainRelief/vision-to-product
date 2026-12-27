// Drag a card on a map or the list: the target lights up, a hint follows the pointer, and the drop sends the move.

import { postChange } from '../../page/client/changes.ts';
import { DROP_HINT_CLASS, byClass } from '../pageClasses.ts';

export interface DropTarget<Move extends { before: string | null }> {
	element: HTMLElement;
	move: Move;
	hint: string | null;
	refusal: string | null;
	previewInPlace: boolean;
}

export interface MapDragging<Move extends { before: string | null }> {
	movePath: string;
	targetAt: (element: Element, event: DragEvent, note: HTMLElement) => DropTarget<Move> | null;
	redraw: () => Promise<void>;
}

export function elements(selector: string): HTMLElement[] {
	return [...document.querySelectorAll<HTMLElement>(selector)];
}

export function firstPast(candidates: HTMLElement[], isPast: IsPast): string | null {
	return (
		candidates.find((candidate) => isPast(candidate.getBoundingClientRect()))?.dataset.card ?? null
	);
}

type IsPast = (box: DOMRect) => boolean;

export function leftOfMiddle(event: DragEvent): IsPast {
	return (box) => event.clientX < box.left + box.width / 2;
}

export function aboveMiddle(event: DragEvent): IsPast {
	return (box) => event.clientY < box.top + box.height / 2;
}

function draggedCardOf(event: DragEvent): HTMLElement | null {
	if (!(event.target instanceof Element)) return null;
	return event.target.closest<HTMLElement>('[data-card][draggable="true"]');
}

function markAsDragged(card: HTMLElement, transfer: DataTransfer): void {
	transfer.effectAllowed = 'move';
	transfer.setData('text/plain', card.dataset.card ?? '');
	card.classList.add('dragging');
}

function placeHint<Move extends { before: string | null }>(
	hintBox: HTMLElement,
	target: DropTarget<Move> | null,
	event: DragEvent
): void {
	const text = target?.refusal ?? target?.hint;
	hintBox.hidden = !text;
	hintBox.textContent = text ?? '';
	hintBox.classList.toggle('refused', Boolean(target?.refusal));
	hintBox.style.setProperty('--pointer-x', `${event.clientX}px`);
	hintBox.style.setProperty('--pointer-y', `${event.clientY}px`);
}

type ShowHint<Move extends { before: string | null }> = (
	target: DropTarget<Move> | null,
	event: DragEvent
) => void;

function hintOnThePage<Move extends { before: string | null }>(): ShowHint<Move> {
	let highlighted: HTMLElement | null = null;
	const hintBox = document.querySelector<HTMLElement>(byClass(DROP_HINT_CLASS));
	return (target, event) => {
		highlighted?.classList.remove('drop-target');
		highlighted = target?.element ?? null;
		highlighted?.classList.add('drop-target');
		if (hintBox) placeHint(hintBox, target, event);
	};
}

function preview<Move extends { before: string | null }>(
	{ element, move }: DropTarget<Move>,
	note: HTMLElement
): void {
	const before = [...element.children].find(
		(child) => child instanceof HTMLElement && child.dataset.card === move.before
	);
	if (note.parentElement !== element || note.nextElementSibling !== (before ?? null)) {
		element.insertBefore(note, before ?? null);
	}
}

// Returns whether a drag is under way, so a redraw can wait for it.
export function dragToMove<Move extends { before: string | null }>({
	movePath,
	targetAt,
	redraw
}: MapDragging<Move>): () => boolean {
	let dragged: HTMLElement | null = null;
	let dropped = false;
	const showHint = hintOnThePage<Move>();

	document.addEventListener('dragstart', (event) => {
		dragged = draggedCardOf(event);
		if (!dragged || !event.dataTransfer) return;
		dropped = false;
		markAsDragged(dragged, event.dataTransfer);
	});

	document.addEventListener('dragover', (event) => {
		if (!dragged || !(event.target instanceof Element)) return;
		const target = targetAt(event.target, event, dragged);
		showHint(target, event);
		if (!target || target.refusal) return;
		event.preventDefault();
		if (target.previewInPlace) preview(target, dragged);
	});

	document.addEventListener('drop', (event) => {
		if (!dragged || !(event.target instanceof Element)) return;
		const target = targetAt(event.target, event, dragged);
		if (!target || target.refusal) return;
		event.preventDefault();
		dropped = true;
		void postChange(movePath, target.move, 'The card did not move').then(redraw);
	});

	document.addEventListener('dragend', (event) => {
		if (!dragged) return;
		dragged.classList.remove('dragging');
		dragged = null;
		showHint(null, event);
		if (!dropped) void redraw();
	});

	return () => dragged !== null && !dropped;
}
