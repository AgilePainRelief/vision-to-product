import {
	activeItemsByRank,
	idOf,
	readCards,
	readStoryMapConfig,
	toStoryMapConfig,
	writeProperties
} from '../backlog/cards.ts';
import { type FileStore, fileName } from '../backlog/fileStore.ts';
import { parseMove, planMove } from './planMove.ts';

export function applyMove(backlogDir: string, files: FileStore, body: unknown): string[] {
	const move = parseMove(body);
	const config = toStoryMapConfig(readStoryMapConfig(backlogDir, files));
	const cards = readCards(backlogDir, files);
	const takenIds = new Set(cards.map((card) => idOf(card.path)));
	const { writes, newFiles } = planMove(config, activeItemsByRank(cards), move, takenIds);
	for (const { path, text } of newFiles) files.write(path, text);
	for (const { path, changes } of writes) writeProperties(path, changes, files);
	return [...newFiles, ...writes].map(({ path }) => fileName(path));
}
