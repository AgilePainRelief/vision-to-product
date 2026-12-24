// Starts a map page or the list page: drag to move, the card dialog, undo, and a redraw on every change.

import { mount } from 'svelte';
import { undoOnRequest } from '../../page/client/changes.ts';
import { pageRedrawer, redrawOnChange } from '../../page/client/redraw.ts';
import CardDialog from './CardDialog.svelte';
import { showCutGoalsOnHover } from './cutGoals.ts';
import { type MapDragging, dragToMove } from './dragToMove.ts';

export interface CardPage<Move extends { before: string | null }> extends Omit<
	MapDragging<Move>,
	'redraw'
> {
	path: string;
	parts: string[];
}

export function startCardPage<Move extends { before: string | null }>({
	path,
	parts,
	movePath,
	targetAt
}: CardPage<Move>): void {
	const isDragging = dragToMove({ movePath, targetAt, redraw });
	const redrawParts = pageRedrawer(path, parts, isDragging);
	const cardDialog = mount(CardDialog, { target: document.body, props: { onsaved: redraw } });

	async function redraw(): Promise<void> {
		if (!(await redrawParts())) return;
		showCutGoalsOnHover();
		await cardDialog.refresh();
	}

	// Every drag ends with a redraw, so a change that arrives during one is not lost.
	redrawOnChange(redraw, isDragging);
	undoOnRequest(redraw);
	void document.fonts.ready.then(showCutGoalsOnHover);
}
