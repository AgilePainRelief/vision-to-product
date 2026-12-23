import { readCards } from '../backlog/cards.ts';
import type { FileChange, FileStore } from '../backlog/fileStore.ts';
import { saveAndRecord } from '../map/applyMove.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { activeEngineeringItemsByRank, engineeringDirOf } from './engineeringCards.ts';
import { parseEngineeringMove, changesForEngineeringMove } from './engineeringMoveChanges.ts';

export function applyEngineeringMove(
	backlogDir: string,
	files: FileStore,
	body: unknown
): { title: string; changes: FileChange[] } {
	const move = parseEngineeringMove(body);
	const settings = toSettings(readSettings(backlogDir, files));
	const items = activeEngineeringItemsByRank(readCards(engineeringDirOf(backlogDir), files));
	const writes = changesForEngineeringMove(settings, items, move);
	const title = items.find(({ id }) => id === move.card)?.title ?? move.card;
	return { title, changes: saveAndRecord(files, writes) };
}
