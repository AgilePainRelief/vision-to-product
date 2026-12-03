import { placedCardsByRank, readStoryMap, toStoryMap, writePlacement } from '../backlog/cards.ts';
import { type FileStore, fileName } from '../backlog/fileStore.ts';
import { parseMove, planMove } from './planMove.ts';

export function applyMove(backlogDir: string, files: FileStore, body: unknown): string[] {
	const move = parseMove(body);
	const storyMap = toStoryMap(readStoryMap(backlogDir, files));
	const writes = planMove(storyMap, placedCardsByRank(backlogDir, files), move);
	for (const { path, placement } of writes) writePlacement(path, placement, files);
	return writes.map(({ path }) => fileName(path));
}
