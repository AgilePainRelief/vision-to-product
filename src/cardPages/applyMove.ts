// The steps every move shares: read the cards, work out the changes, save them and record them.

import {
	type ActiveCard,
	type CardSource,
	type Write,
	idOf,
	readCards,
	writeProperties
} from '../cards/cards.ts';
import type { FileChange, FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { type Settings, readSettings, toSettings } from '../settings/settings.ts';
import { ChangeRefused } from '../page/changeRefused.ts';
import type { Edited } from './applyEdit.ts';

export class MoveRefused extends ChangeRefused {}

export function optionalText(body: Record<string, unknown>, name: string): string | null {
	const value = body[name];
	if (value === null || value === undefined) return null;
	if (typeof value !== 'string') throw new MoveRefused(`"${name}" must be text or null`);
	return value;
}

export interface NewFile {
	path: string;
	text: string;
}

export interface MoveChanges {
	writes: Write[];
	newFiles: NewFile[];
}

type ChangesFor<Move, Active> = (
	settings: Settings,
	activeCards: Active[],
	move: Move,
	takenIds: Set<string>
) => MoveChanges | Write[];

function saveAndRecord(files: FileStore, { writes, newFiles }: MoveChanges): FileChange[] {
	const before = new Map(writes.map(({ path }) => [path, files.read(path)]));
	for (const { path, text } of newFiles) files.write(path, text);
	for (const { path, changes } of writes) writeProperties(path, changes, files);
	return [...newFiles, ...writes].map(({ path }) => ({
		path,
		before: before.get(path) ?? null,
		after: files.read(path)
	}));
}

export function createMoveHandler<Move extends { card: string }, Active extends ActiveCard>(
	source: CardSource<Active>,
	parse: (body: unknown) => Move,
	changesFor: ChangesFor<Move, Active>
): (product: ProductFolders, files: FileStore, body: unknown) => Edited {
	return (product, files, body) => {
		const move = parse(body);
		const settings = toSettings(readSettings(product, files));
		const cards = readCards(source.dirOf(product), files);
		const activeCards = source.activeByRank(cards);
		const takenIds = new Set(cards.map((card) => idOf(card.path)));
		const planned = changesFor(settings, activeCards, move, takenIds);
		const changes = Array.isArray(planned) ? { writes: planned, newFiles: [] } : planned;
		const title = activeCards.find(({ id }) => id === move.card)?.title ?? move.card;
		return { title, changes: saveAndRecord(files, changes) };
	};
}
