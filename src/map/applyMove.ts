import { activeItemsByRank, idOf, readCards, writeProperties } from '../backlog/cards.ts';
import type { FileChange, FileStore } from '../backlog/fileStore.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { parseMove, planMove } from './planMove.ts';

export function applyMove(
	backlogDir: string,
	files: FileStore,
	body: unknown
): { title: string; changes: FileChange[] } {
	const move = parseMove(body);
	const settings = toSettings(readSettings(backlogDir, files));
	const cards = readCards(backlogDir, files);
	const items = activeItemsByRank(cards);
	const takenIds = new Set(cards.map((card) => idOf(card.path)));
	const { writes, newFiles } = planMove(settings, items, move, takenIds);
	const title = items.find(({ id }) => id === move.card)?.title ?? move.card;
	const before = new Map(writes.map(({ path }) => [path, files.read(path)]));
	for (const { path, text } of newFiles) files.write(path, text);
	for (const { path, changes } of writes) writeProperties(path, changes, files);
	const changes = [...newFiles, ...writes].map(({ path }) => ({
		path,
		before: before.get(path) ?? null,
		after: files.read(path)
	}));
	return { title, changes };
}
