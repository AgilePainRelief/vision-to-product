import { activeBacklogCardsByRank } from '../cards/backlogCards.ts';
import { readCards } from '../cards/cards.ts';
import type { FileChange, FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { saveAndRecord } from '../map/applyMove.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { parseListMove, changesForListMove } from './listMoveChanges.ts';

export function applyListMove(
	product: ProductFolders,
	files: FileStore,
	body: unknown
): { title: string; changes: FileChange[] } {
	const move = parseListMove(body);
	const settings = toSettings(readSettings(product, files));
	const activeCards = activeBacklogCardsByRank(readCards(product.backlogDir, files));
	const writes = changesForListMove(settings, activeCards, move);
	const title = activeCards.find(({ id }) => id === move.card)?.title ?? move.card;
	return { title, changes: saveAndRecord(files, writes) };
}
