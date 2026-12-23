// Records what a page shows, and what its files hold, after each change and undo.

import { type FileStore, memoryFileStore } from '../../src/files/fileStore.ts';
import { BACKLOG_DIR_NAME } from '../../src/files/folderNames.ts';
import { changeHistory } from '../../src/map/changeHistory.ts';
import { frames } from './approve.ts';
import { changedLines } from './changedLines.ts';
import { boardText } from './pageText.ts';

type PageText = (html: string, htmlBefore: string) => string;
type DrawPage = (files: FileStore, undoLabel: string | null) => string;

function fileChanges(before: Map<string, string>, after: Map<string, string>): string {
	const paths = [...new Set([...before.keys(), ...after.keys()])].sort();
	const changes = paths.flatMap((path) => {
		const old = before.get(path);
		const current = after.get(path);
		if (old === current) return [];
		if (current === undefined) return [`${path} (removed)`];
		return [old === undefined ? `${path} (new)` : path, changedLines(old ?? '', current)];
	});
	return changes.join('\n') || 'No file changed';
}

export function storyboard(
	files: Map<string, string>,
	drawPage: DrawPage,
	pageText: PageText = boardText
) {
	const store = memoryFileStore(files);
	const history = changeHistory(BACKLOG_DIR_NAME, store);
	const pictures = frames();
	let html = drawPage(store, null);

	function draw(caption: string, act: () => void = () => undefined): void {
		const before = new Map(files);
		const htmlBefore = html;
		act();
		html = drawPage(store, history.undoLabel());
		pictures.add(caption, `${pageText(html, htmlBefore)}\n\n${fileChanges(before, files)}`);
	}

	return {
		start: () => {
			draw('Start');
		},
		change: (caption: string, route: string, body: object) => {
			draw(caption, () => void history.change(route, body));
		},
		undo: () => {
			draw(history.undoLabel() ?? 'Undo', () => void history.undo());
		},
		text: pictures.text
	};
}
