// Closes the sidebar to icons and opens it again. The choice lasts from page to page.

import { startMapServerProductSwitch } from './mapServerProductSwitch.ts';

const CLOSED_KEY = 'vision-to-product-sidebar-closed';
const CLOSED_CLASS = 'sidebar-closed';

export function startSidebar(): void {
	startMapServerProductSwitch();
	const toggle = document.querySelector<HTMLButtonElement>('.sidebar-toggle');
	const label = toggle?.querySelector('.toggle-label');
	if (!toggle || !label) return;
	const show = (closed: boolean): void => {
		document.documentElement.classList.toggle(CLOSED_CLASS, closed);
		toggle.setAttribute('aria-expanded', String(!closed));
		label.textContent = closed ? 'Open sidebar' : 'Close sidebar';
	};
	show(localStorage.getItem(CLOSED_KEY) === 'true');
	toggle.addEventListener('click', () => {
		const closed = !document.documentElement.classList.contains(CLOSED_CLASS);
		localStorage.setItem(CLOSED_KEY, String(closed));
		show(closed);
	});
}
