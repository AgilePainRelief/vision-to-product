// A goal too long for its row ends in "…"; pointing at it shows all of it.

import { GOAL_CLASS, byClass } from '../pageClasses.ts';

export function showCutGoalsOnHover(): void {
	for (const goal of document.querySelectorAll<HTMLElement>(byClass(GOAL_CLASS))) {
		if (goal.scrollWidth > goal.clientWidth) goal.title = goal.textContent ?? '';
		else goal.removeAttribute('title');
	}
}
