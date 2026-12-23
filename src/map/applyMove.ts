import { activeBacklogCardsByRank } from '../backlog/backlogCards.ts';
import { idOf, readCards, writeProperties } from '../backlog/cards.ts';
import type { FileChange, FileStore } from '../backlog/fileStore.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { type NewFile, type Write, parseMove, changesForMove } from './moveChanges.ts';

export function saveAndRecord(
	files: FileStore,
	writes: Write[],
	newFiles: NewFile[] = []
): FileChange[] {
	const before = new Map(writes.map(({ path }) => [path, files.read(path)]));
	for (const { path, text } of newFiles) files.write(path, text);
	for (const { path, changes } of writes) writeProperties(path, changes, files);
	return [...newFiles, ...writes].map(({ path }) => ({
		path,
		before: before.get(path) ?? null,
		after: files.read(path)
	}));
}

export function applyMove(
	backlogDir: string,
	files: FileStore,
	body: unknown
): { title: string; changes: FileChange[] } {
	const move = parseMove(body);
	const settings = toSettings(readSettings(backlogDir, files));
	const cards = readCards(backlogDir, files);
	const activeCards = activeBacklogCardsByRank(cards);
	const takenIds = new Set(cards.map((card) => idOf(card.path)));
	const { writes, newFiles } = changesForMove(settings, activeCards, move, takenIds);
	const title = activeCards.find(({ id }) => id === move.card)?.title ?? move.card;
	return { title, changes: saveAndRecord(files, writes, newFiles) };
}
