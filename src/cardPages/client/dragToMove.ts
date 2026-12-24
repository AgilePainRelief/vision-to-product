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

// Returns whether a drag is under way, so a redraw can wait for it.
export function dragToMove<Move extends { before: string | null }>({
	movePath,
	targetAt,
	redraw
}: MapDragging<Move>): () => boolean {
	let dragged: HTMLElement | null = null;
	let dropped = false;
	let highlighted: HTMLElement | null = null;
	const hintBox = document.querySelector<HTMLElement>(byClass(DROP_HINT_CLASS));

	function showHint(target: DropTarget<Move> | null, event: DragEvent): void {
		highlighted?.classList.remove('drop-target');
		highlighted = target?.element ?? null;
		highlighted?.classList.add('drop-target');
		if (!hintBox) return;
		const text = target?.refusal ?? target?.hint;
		hintBox.hidden = !text;
		hintBox.textContent = text ?? '';
		hintBox.classList.toggle('refused', Boolean(target?.refusal));
		hintBox.style.setProperty('--pointer-x', `${event.clientX}px`);
		hintBox.style.setProperty('--pointer-y', `${event.clientY}px`);
	}

	function preview({ element, move }: DropTarget<Move>, note: HTMLElement): void {
		const before = [...element.children].find(
			(child) => child instanceof HTMLElement && child.dataset.card === move.before
		);
		if (note.parentElement !== element || note.nextElementSibling !== (before ?? null)) {
			element.insertBefore(note, before ?? null);
		}
	}

	document.addEventListener('dragstart', (event) => {
		if (!(event.target instanceof Element)) return;
		dragged = event.target.closest<HTMLElement>('[data-card][draggable="true"]');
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
