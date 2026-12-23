import type { ActiveBacklogCard } from '../../src/backlog/backlogCards.ts';
import type { ActiveCard } from '../../src/backlog/cards.ts';
import { ENGINEERING_DIR_NAME } from '../../src/backlog/folderNames.ts';
import type { ActiveEngineeringCard } from '../../src/engineering/engineeringCards.ts';
import { inBacklog } from './paths.ts';

function activeCard(id: string, path: string, type: string): ActiveCard {
	return { id, path, type, title: id, parent: null, rank: 10, status: null, dueDate: null };
}

export function activeBacklogCard(
	id: string,
	overrides: Partial<ActiveBacklogCard> = {}
): ActiveBacklogCard {
	return { ...activeCard(id, inBacklog(`${id}.md`), 'story'), slice: null, ...overrides };
}

export function activeEngineeringCard(
	id: string,
	overrides: Partial<ActiveEngineeringCard> = {}
): ActiveEngineeringCard {
	const path = `${ENGINEERING_DIR_NAME}/${id}.md`;
	return { ...activeCard(id, path, 'component'), horizon: null, story: null, ...overrides };
}
