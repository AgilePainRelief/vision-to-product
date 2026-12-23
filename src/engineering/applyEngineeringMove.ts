import { readCards } from '../cards/cards.ts';
import type { FileChange, FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { saveAndRecord } from '../map/applyMove.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { activeEngineeringCardsByRank } from './engineeringCards.ts';
import { parseEngineeringMove, changesForEngineeringMove } from './engineeringMoveChanges.ts';

export function applyEngineeringMove(
	product: ProductFolders,
	files: FileStore,
	body: unknown
): { title: string; changes: FileChange[] } {
	const move = parseEngineeringMove(body);
	const settings = toSettings(readSettings(product, files));
	const activeCards = activeEngineeringCardsByRank(readCards(product.engineeringDir, files));
	const writes = changesForEngineeringMove(settings, activeCards, move);
	const title = activeCards.find(({ id }) => id === move.card)?.title ?? move.card;
	return { title, changes: saveAndRecord(files, writes) };
}
