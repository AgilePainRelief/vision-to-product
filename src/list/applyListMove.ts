import { activeBacklogCardsByRank } from '../backlog/backlogCards.ts';
import { readCards } from '../backlog/cards.ts';
import type { FileChange, FileStore } from '../backlog/fileStore.ts';
import { saveAndRecord } from '../map/applyMove.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { parseListMove, changesForListMove } from './listMoveChanges.ts';

export function applyListMove(
	backlogDir: string,
	files: FileStore,
	body: unknown
): { title: string; changes: FileChange[] } {
	const move = parseListMove(body);
	const settings = toSettings(readSettings(backlogDir, files));
	const activeCards = activeBacklogCardsByRank(readCards(backlogDir, files));
	const writes = changesForListMove(settings, activeCards, move);
	const title = activeCards.find(({ id }) => id === move.card)?.title ?? move.card;
	return { title, changes: saveAndRecord(files, writes) };
}
