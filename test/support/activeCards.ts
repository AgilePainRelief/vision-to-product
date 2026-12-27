import type { ActiveBacklogCard } from '../../src/cards/backlogCards.ts';
import type { ActiveCard } from '../../src/cards/cards.ts';
import { ENGINEERING_DIR_NAME } from '../../src/files/folderNames.ts';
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

export const SIGN_UP_PAY_AND_PLAN: ActiveBacklogCard[] = [
	activeBacklogCard('sign-up', { type: 'activity', rank: 10 }),
	activeBacklogCard('pay', { type: 'activity', rank: 20 }),
	activeBacklogCard('plan', { type: 'activity', rank: 30 }),
	activeBacklogCard('create-an-account', { type: 'step', parent: 'sign-up', rank: 10 })
];

export function activeEngineeringCard(
	id: string,
	overrides: Partial<ActiveEngineeringCard> = {}
): ActiveEngineeringCard {
	const path = `${ENGINEERING_DIR_NAME}/${id}.md`;
	return { ...activeCard(id, path, 'component'), horizon: null, story: null, ...overrides };
}
