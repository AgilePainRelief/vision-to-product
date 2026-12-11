import { activeItemsByRank, idOf, readCards, writeProperties } from '../backlog/cards.ts';
import type { FileStore } from '../backlog/fileStore.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { parseMove, planMove } from './planMove.ts';

export interface FileChange {
	path: string;
	before: string | null;
	after: string;
}

export function applyMove(backlogDir: string, files: FileStore, body: unknown): FileChange[] {
	const move = parseMove(body);
	const settings = toSettings(readSettings(backlogDir, files));
	const cards = readCards(backlogDir, files);
	const takenIds = new Set(cards.map((card) => idOf(card.path)));
	const { writes, newFiles } = planMove(settings, activeItemsByRank(cards), move, takenIds);
	const before = new Map(writes.map(({ path }) => [path, files.read(path)]));
	for (const { path, text } of newFiles) files.write(path, text);
	for (const { path, changes } of writes) writeProperties(path, changes, files);
	return [...newFiles, ...writes].map(({ path }) => ({
		path,
		before: before.get(path) ?? null,
		after: files.read(path)
	}));
}
