import type { Item, MapItem } from '../../src/backlog/cards.ts';
import { ENGINEERING_DIR_NAME } from '../../src/backlog/folderNames.ts';
import type { EngineeringItem } from '../../src/engineering/engineeringCards.ts';
import { inBacklog } from './paths.ts';

function mapItem(id: string, path: string, type: string): MapItem {
	return { id, path, type, title: id, parent: null, rank: 10, status: null, dueDate: null };
}

export function item(id: string, overrides: Partial<Item> = {}): Item {
	return { ...mapItem(id, inBacklog(`${id}.md`), 'story'), slice: null, ...overrides };
}

export function engineeringItem(
	id: string,
	overrides: Partial<EngineeringItem> = {}
): EngineeringItem {
	const path = `${ENGINEERING_DIR_NAME}/${id}.md`;
	return { ...mapItem(id, path, 'component'), horizon: null, story: null, ...overrides };
}
