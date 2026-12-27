// The moves and edits made since the page opened, so the last one can be undone.

import { type FileChange, type FileStore, fileName } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { BOARD_TITLE, type Edited, applyBoardEdit, applyCardEdit } from '../cardPages/applyEdit.ts';
import { BACKLOG_CARDS } from '../cards/backlogCards.ts';
import { ENGINEERING_CARDS } from '../engineering/engineeringCards.ts';
import {
	changesForEngineeringMove,
	parseEngineeringMove
} from '../engineering/engineeringMoveChanges.ts';
import { changesForListMove, parseListMove } from '../list/listMoveChanges.ts';
import { createMoveHandler } from '../cardPages/applyMove.ts';
import { changesForMove, parseMove } from '../map/moveChanges.ts';
import { ChangeRefused } from '../page/changeRefused.ts';
import { NOT_FOUND } from '../page/httpStatus.ts';
import { createBoard } from '../vision/board.ts';
import {
	CREATE_BOARD_PATH,
	EDIT_BOARD_PATH,
	EDIT_CARD_PATH,
	ENGINEERING_MOVE_PATH,
	LIST_MOVE_PATH,
	MOVE_PATH
} from '../page/routes.ts';

type Kind = 'move' | 'edit' | 'creation';

interface ChangeRoute {
	kind: Kind;
	apply: (product: ProductFolders, files: FileStore, body: unknown) => Edited;
}

const CHANGE_ROUTES: Record<string, ChangeRoute> = {
	[MOVE_PATH]: { kind: 'move', apply: createMoveHandler(BACKLOG_CARDS, parseMove, changesForMove) },
	[LIST_MOVE_PATH]: {
		kind: 'move',
		apply: createMoveHandler(BACKLOG_CARDS, parseListMove, changesForListMove)
	},
	[ENGINEERING_MOVE_PATH]: {
		kind: 'move',
		apply: createMoveHandler(ENGINEERING_CARDS, parseEngineeringMove, changesForEngineeringMove)
	},
	[EDIT_CARD_PATH]: { kind: 'edit', apply: applyCardEdit },
	[EDIT_BOARD_PATH]: {
		kind: 'edit',
		apply: ({ visionDir }, files, body) => applyBoardEdit(visionDir, files, body)
	},
	[CREATE_BOARD_PATH]: {
		kind: 'creation',
		apply: ({ visionDir }, files) => ({
			title: BOARD_TITLE,
			changes: createBoard(visionDir, files)
		})
	}
};

const DONE_LABELS: Record<Kind, string> = {
	move: 'Moved',
	edit: 'Edited',
	creation: 'Created'
};

export function isChangeRoute(path: string): boolean {
	return Object.hasOwn(CHANGE_ROUTES, path);
}

function changeAt(route: string): ChangeRoute {
	const change = CHANGE_ROUTES[route];
	if (!change) throw new ChangeRefused(`No change at ${route}`, NOT_FOUND);
	return change;
}

export function doneLabel(route: string): string {
	return DONE_LABELS[changeAt(route).kind];
}

export interface ChangeHistory {
	change(route: string, body: unknown): string[];
	undo(): string[];
	undoLabel(): string | null;
}

interface Change {
	kind: Kind;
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

export function changeHistory(product: ProductFolders, files: FileStore): ChangeHistory {
	const changes: Change[] = [];
	return {
		change(route, body) {
			const { kind, apply } = changeAt(route);
			const { title, changes: changed } = apply(product, files, body);
			if (changed.length > 0) changes.push({ kind, title, files: changed });
			return fileNames(changed);
		},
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
