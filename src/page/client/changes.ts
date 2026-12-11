// Sends a change to the page's host, and undoes the last change on request.

import { UNDO_PATH } from '../../map/routes.ts';

export async function postChange(path: string, body: unknown, failure: string): Promise<void> {
	const response = await fetch(path, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});
	if (!response.ok) alert(`${failure}: ${await response.text()}`);
}

function isUndoKey(event: KeyboardEvent): boolean {
	const isCommand = event.metaKey || event.ctrlKey;
	return isCommand && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'z';
}

function isTyping(event: KeyboardEvent): boolean {
	return (
		event.target instanceof Element &&
		event.target.closest('input, textarea, [contenteditable]') !== null
	);
}

export function undoOnRequest(redraw: () => Promise<void>): void {
	const undo = async (): Promise<void> => {
		await postChange(UNDO_PATH, {}, 'The change was not undone');
		await redraw();
	};
	document.addEventListener('click', (event) => {
		if (event.target instanceof Element && event.target.closest('button.undo')) void undo();
	});
	document.addEventListener('keydown', (event) => {
		const canUndo =
			document.querySelector('button.undo') && !document.querySelector('dialog[open]');
		if (!isUndoKey(event) || !canUndo || isTyping(event)) return;
		event.preventDefault();
		void undo();
	});
}
