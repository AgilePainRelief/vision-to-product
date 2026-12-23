// Closes the sidebar to icons and opens it again. The choice lasts from page to page.

import { NARROW_PAGE } from '../styleValues.ts';
import { startMapServerProductSwitch } from './mapServerProductSwitch.ts';

const CLOSED_KEY = 'vision-to-product-sidebar-closed';
const CLOSED_CLASS = 'sidebar-closed';
const TOOLTIPS_DISMISSED_CLASS = 'tooltips-dismissed';

function dismissTooltipsOnEscape(): void {
	const root = document.documentElement;
	const sidebar = document.querySelector<HTMLElement>('.sidebar');
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') root.classList.add(TOOLTIPS_DISMISSED_CLASS);
	});
	const showAgain = (): void => {
		root.classList.remove(TOOLTIPS_DISMISSED_CLASS);
	};
	sidebar?.addEventListener('focusin', showAgain);
	sidebar?.addEventListener('mouseover', (event) => {
		const from = event.relatedTarget instanceof Element ? event.relatedTarget.closest('li') : null;
		const to = event.target instanceof Element ? event.target.closest('li') : null;
		if (from !== to) showAgain();
	});
}

export function startSidebar(): void {
	startMapServerProductSwitch();
	dismissTooltipsOnEscape();
	const toggle = document.querySelector<HTMLButtonElement>('.sidebar-toggle');
	const label = toggle?.querySelector('.toggle-label');
	if (!toggle || !label) return;
	const narrowPage = matchMedia(NARROW_PAGE);
	const show = (closed: boolean): void => {
		document.documentElement.classList.toggle(CLOSED_CLASS, closed);
		toggle.setAttribute('aria-expanded', String(!closed));
		label.textContent = closed ? 'Open sidebar' : 'Close sidebar';
	};
	const showChoice = (): void => {
		const choice = localStorage.getItem(CLOSED_KEY);
		show(choice === null ? narrowPage.matches : choice === 'true');
	};
	showChoice();
	narrowPage.addEventListener('change', showChoice);
	toggle.addEventListener('click', () => {
		const closed = !document.documentElement.classList.contains(CLOSED_CLASS);
		localStorage.setItem(CLOSED_KEY, String(closed));
		show(closed);
	});
}
