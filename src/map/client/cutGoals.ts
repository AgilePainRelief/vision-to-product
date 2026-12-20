// A goal too long for its row ends in "…"; pointing at it shows all of it.

export function showCutGoalsOnHover(): void {
	for (const goal of document.querySelectorAll<HTMLElement>('.goal')) {
		if (goal.scrollWidth > goal.clientWidth) goal.title = goal.textContent ?? '';
		else goal.removeAttribute('title');
	}
}
