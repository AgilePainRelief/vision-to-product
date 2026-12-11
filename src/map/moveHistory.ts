// The moves made since the map opened, so the last one can be undone.

import { type FileStore, fileName } from '../backlog/fileStore.ts';
import { type FileChange, applyMove } from './applyMove.ts';
import { MoveRefused } from './planMove.ts';

export interface MoveHistory {
	move(body: unknown): string[];
	undo(): string[];
	canUndo(): boolean;
}

function fileNames(changes: FileChange[]): string[] {
	return changes.map(({ path }) => fileName(path));
}

function undoChanges(files: FileStore, changes: FileChange[]): void {
	const changedSince = changes.find(
		({ path, after }) => !files.exists(path) || files.read(path) !== after
	);
	if (changedSince) {
		throw new MoveRefused(`${fileName(changedSince.path)} changed after the move`);
	}
	for (const { path, before } of changes) {
		if (before === null) files.remove(path);
		else files.write(path, before);
	}
}

export function moveHistory(backlogDir: string, files: FileStore): MoveHistory {
	const moves: FileChange[][] = [];
	return {
		move(body) {
			const changes = applyMove(backlogDir, files, body);
			if (changes.length > 0) moves.push(changes);
			return fileNames(changes);
		},
		undo() {
			const changes = moves.pop();
			if (!changes) throw new MoveRefused('There is no move to undo');
			undoChanges(files, changes);
			return fileNames(changes);
		},
		canUndo: () => moves.length > 0
	};
}
