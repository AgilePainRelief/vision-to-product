// The small parts the web app builds its start page and notices from.

import { version } from '../../package.json';
import { errorText } from '../errorText.ts';
import { helpLinkFor } from '../links.ts';
import { GET_HELP_LABEL } from '../page/layout.ts';
import { SITE_HOME } from './sitePaths.ts';

export function element<Tag extends keyof HTMLElementTagNameMap>(
	tag: Tag,
	text: string,
	className = ''
): HTMLElementTagNameMap[Tag] {
	const created = document.createElement(tag);
	created.textContent = text;
	if (className) created.className = className;
	return created;
}

export function button(
	text: string,
	onClick: () => void,
	className = 'start-button'
): HTMLButtonElement {
	const created = element('button', text, className);
	created.type = 'button';
	created.addEventListener('click', onClick);
	return created;
}

export function link(text: string, href: string): HTMLAnchorElement {
	const created = element('a', text, 'start-link');
	created.href = href;
	return created;
}

export function paragraph(...parts: (string | Node)[]): HTMLParagraphElement {
	const created = document.createElement('p');
	created.append(...parts);
	return created;
}

export const aboutLink = () => paragraph(link('About Vision to Product', SITE_HOME));

export function showStart(...content: Node[]): void {
	document
		.querySelector('.start')
		?.replaceChildren(
			element('h1', 'Vision to Product'),
			...content,
			paragraph(link(GET_HELP_LABEL, helpLinkFor(version)))
		);
}

export function showNotice(...content: Node[]): void {
	const notice = element('section', '', 'notice');
	notice.append(...content);
	const heading = document.querySelector('h1');
	if (heading) heading.after(notice);
	else document.body.prepend(notice);
}

export function showProblemNotice(text: string): void {
	showNotice(element('span', text));
}

export function showIfFails(work: Promise<void>, showProblem = showProblemNotice): void {
	work.catch((error: unknown) => {
		showProblem(errorText(error));
	});
}
