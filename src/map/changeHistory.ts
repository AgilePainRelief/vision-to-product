// The moves and edits made since the page opened, so the last one can be undone.

import { type FileChange, type FileStore, fileName } from '../backlog/fileStore.ts';
import { type Edited, applyBoardEdit, applyCardEdit } from './applyEdit.ts';
import { applyMove } from './applyMove.ts';
import { applyEngineeringMove } from '../engineering/applyEngineeringMove.ts';
import { ChangeRefused } from './changeRefused.ts';
import { visionDirOf } from '../vision/board.ts';

export interface ChangeHistory {
	move(body: unknown): string[];
	moveEngineering(body: unknown): string[];
	editCard(body: unknown): string[];
	editBoard(body: unknown): string[];
	undo(): string[];
	undoLabel(): string | null;
}

interface Change {
	kind: 'move' | 'edit';
	title: string;
	files: FileChange[];
}

function fileNames(files: FileChange[]): string[] {
	return files.map(({ path }) => fileName(path));
}

function undoFiles(files: FileStore, { kind, files: changed }: Change): void {
	const changedSince = changed.find(
		({ path, after }) => !files.exists(path) || files.read(path) !== after
	);
	if (changedSince) {
		throw new ChangeRefused(`${fileName(changedSince.path)} changed after the ${kind}`);
	}
	for (const { path, before } of changed) {
		if (before === null) files.remove(path);
		else files.write(path, before);
	}
}

export function changeHistory(backlogDir: string, files: FileStore): ChangeHistory {
	const changes: Change[] = [];
	const record = (kind: Change['kind'], { title, changes: changed }: Edited) => {
		if (changed.length > 0) changes.push({ kind, title, files: changed });
		return fileNames(changed);
	};
	return {
		move: (body) => record('move', applyMove(backlogDir, files, body)),
		moveEngineering: (body) => record('move', applyEngineeringMove(backlogDir, files, body)),
		editCard: (body) => record('edit', applyCardEdit(backlogDir, files, body)),
		editBoard: (body) => record('edit', applyBoardEdit(visionDirOf(backlogDir), files, body)),
		undo() {
			const change = changes.at(-1);
			if (!change) throw new ChangeRefused('There is nothing to undo');
			undoFiles(files, change);
			changes.pop();
			return fileNames(change.files);
		},
		undoLabel() {
			const change = changes.at(-1);
			return change ? `Undo ${change.kind} of ${change.title}` : null;
		}
	};
}
