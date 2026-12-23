// Browser half of the Diagrams page: shows the file that the address names, and draws its Mermaid.

import type { MermaidConfig } from 'mermaid';
import { errorText } from '../../errorText.ts';
import { pageRedrawer, redrawOnChange } from '../../page/client/redraw.ts';
import { DIAGRAMS_PATH } from '../../page/tools.ts';

// The style of the diagrams on agilepainrelief.com. A diagram can set its own in its front matter.
// Line hops are off because Mermaid draws a dotted link with a hop as solid.
const HOUSE_STYLE: MermaidConfig = {
	theme: 'redux-color',
	look: 'neo',
	elk: { lineHops: false }
};

const drawings = new Map<string, string>();
let drawingCount = 0;

async function mermaidSvg(source: string): Promise<string> {
	const { default: mermaid } = await import('mermaid');
	mermaid.initialize({ startOnLoad: false, suppressErrorRendering: true, ...HOUSE_STYLE });
	drawingCount += 1;
	return (await mermaid.render(`mermaid-${drawingCount}`, source)).svg;
}

function showDrawing(source: HTMLElement, svg: string): void {
	const drawing = document.createElement('div');
	drawing.className = 'mermaid-drawing';
	drawing.innerHTML = svg;
	source.replaceWith(drawing);
	const name = drawing.closest('.diagram')?.getAttribute('aria-label');
	const picture = drawing.querySelector('svg');
	if (name && picture && !picture.hasAttribute('aria-labelledby')) {
		picture.setAttribute('aria-label', `Diagram in ${name}`);
	}
}

function showError(source: HTMLElement, error: unknown): void {
	const message = document.createElement('p');
	message.className = 'mermaid-error';
	message.textContent = `Mermaid cannot draw this diagram. ${errorText(error)}`;
	source.before(message);
}

async function draw(source: HTMLElement, fileHref: string): Promise<void> {
	source.dataset.drawn = '';
	const text = source.textContent;
	// The file is in the key because two files that share a drawing would share the ids inside it.
	const key = `${fileHref}\n${text}`;
	const known = drawings.get(key);
	if (known !== undefined) {
		showDrawing(source, known);
		return;
	}
	try {
		const svg = await mermaidSvg(text);
		drawings.set(key, svg);
		showDrawing(source, svg);
	} catch (error) {
		showError(source, error);
	}
}

function showSelected(): void {
	const links = [...document.querySelectorAll<HTMLAnchorElement>('.diagram-list a')];
	const selected = links.find((link) => link.hash === location.hash) ?? links[0];
	const articles = document.querySelectorAll<HTMLElement>('.diagram');
	links.forEach((link, position) => {
		const article = articles[position];
		if (link === selected) link.setAttribute('aria-current', 'true');
		else link.removeAttribute('aria-current');
		if (!article) return;
		article.hidden = link !== selected;
		if (article.hidden) return;
		article
			.querySelectorAll<HTMLElement>('.mermaid-source:not([data-drawn])')
			.forEach((source) => void draw(source, link.hash));
	});
}

const redrawPageParts = pageRedrawer(DIAGRAMS_PATH, ['.diagrams']);

redrawOnChange(async () => {
	if (await redrawPageParts()) showSelected();
});
window.addEventListener('hashchange', showSelected);
showSelected();
