// Shows what the check finds in the open product folder.

import { countOf } from '../cards/cardTypes.ts';
import { checkBacklog } from '../cards/check.ts';
import type { FolderFileStore } from '../files/folderFileStore.ts';
import { checkVision } from '../vision/board.ts';
import { BACKLOG_DIR, PRODUCT, VISION_DIR } from './browserPages.ts';
import { element, showNotice } from './pageParts.ts';

export function showCheck(name: string, store: FolderFileStore): void {
	document.querySelectorAll('.notice, .sidebar-footer .check').forEach((shown) => {
		shown.remove();
	});
	const backlog = checkBacklog(PRODUCT, store);
	const problems = [...backlog.problems, ...checkVision(VISION_DIR, store).problems];
	if (problems.length > 0) {
		const list = element('ul', '', 'notice-list');
		list.append(...problems.map((problem) => element('li', problem)));
		showNotice(element('strong', `${countOf(problems.length, 'problem')} in ${name}:`), list);
		return;
	}
	document
		.querySelector('.sidebar-footer')
		?.prepend(
			element(
				'span',
				allFollowText(store, backlog.cardCount + backlog.engineeringCardCount),
				'check footer-note'
			)
		);
}

function allFollowText(store: FolderFileStore, cardCount: number): string {
	if (store.exists(BACKLOG_DIR)) return `All ${cardCount} cards follow the rules.`;
	if (store.exists(VISION_DIR)) return 'No backlog yet. The vision files follow the rules.';
	return 'No backlog or vision yet.';
}
