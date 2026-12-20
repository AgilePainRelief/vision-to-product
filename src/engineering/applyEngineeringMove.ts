import { ENGINEERING_PROPERTY_ORDER } from '../backlog/cardFormat.ts';
import { readCards, writeProperties } from '../backlog/cards.ts';
import type { FileChange, FileStore } from '../backlog/fileStore.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { activeEngineeringItemsByRank, engineeringDirOf } from './engineeringCards.ts';
import { parseEngineeringMove, planEngineeringMove } from './planEngineeringMove.ts';

export function applyEngineeringMove(
	backlogDir: string,
	files: FileStore,
	body: unknown
): { title: string; changes: FileChange[] } {
	const move = parseEngineeringMove(body);
	const settings = toSettings(readSettings(backlogDir, files));
	const items = activeEngineeringItemsByRank(readCards(engineeringDirOf(backlogDir), files));
	const writes = planEngineeringMove(settings, items, move);
	const title = items.find(({ id }) => id === move.card)?.title ?? move.card;
	const before = new Map(writes.map(({ path }) => [path, files.read(path)]));
	for (const { path, changes } of writes) {
		writeProperties(path, changes, files, ENGINEERING_PROPERTY_ORDER);
	}
	const changes = writes.map(({ path }) => ({
		path,
		before: before.get(path) ?? null,
		after: files.read(path)
	}));
	return { title, changes };
}
