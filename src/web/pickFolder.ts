// Asks the user for a folder, and opens the page again on the folder they chose.

import { errorText } from '../errorText.ts';
import { rememberFolder } from './savedFolder.ts';

export const READ_WRITE = { mode: 'readwrite' } as const;

function isPickerCancelled(error: unknown): boolean {
	return error instanceof DOMException && error.name === 'AbortError';
}

export async function pickFolder(
	open: (folder: FileSystemDirectoryHandle) => Promise<void>,
	showProblem: (text: string) => void
): Promise<void> {
	try {
		const picked = await window.showDirectoryPicker?.({ id: 'backlog', mode: 'readwrite' });
		if (picked) await open(picked);
	} catch (error) {
		if (!isPickerCancelled(error)) showProblem(errorText(error));
	}
}

export async function switchToFolder(folder: FileSystemDirectoryHandle): Promise<void> {
	await rememberFolder(folder);
	location.reload();
}
