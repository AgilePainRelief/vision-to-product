// Draws the Diagrams page: the list of files, then each file. The browser script shows one file and draws its Mermaid.

import { joinPath } from '../files/fileStore.ts';
import { MERMAID } from '../links.ts';
import { type PageState, escapeHtml, learnMore, toolPageHtml } from '../page/layout.ts';
import { safeMarkdown } from '../page/safeMarkdown.ts';
import { DIAGRAMS_PATH } from '../page/tools.ts';
import type { Diagram } from './diagrams.ts';

// The script loads its Mermaid files from its own folder, so it has a folder in the address too.
export const DIAGRAMS_SCRIPT_FOLDER = '/diagrams-script/';
export const DIAGRAMS_SCRIPT_FILE = 'diagramsClient.js';

const PAGE_TITLE = 'Diagrams';
const CREDIT = `<a class="link" href="${MERMAID}">Mermaid</a> draws the diagrams in the Markdown and <code>.mmd</code> files. ${learnMore('causal loop diagrams', 'causal-loop-diagram')}`;

function mermaidSource(source: string): string {
	return `<pre class="mermaid-source">${escapeHtml(source)}</pre>`;
}

const markdown = safeMarkdown((source, language) =>
	language === 'mermaid' ? mermaidSource(source) : ''
);

function listEntry({ name }: Diagram, position: number): string {
	const current = position === 0 ? ' aria-current="true"' : '';
	return `<li><a class="diagram-link" href="#diagram=${encodeURIComponent(name)}"${current}>${escapeHtml(name)}</a></li>`;
}

function diagramHtml(diagram: Diagram): string {
	if (diagram.kind === 'image') {
		return `<img src="${escapeHtml(diagram.href)}" alt="${escapeHtml(diagram.name)}" loading="lazy">`;
	}
	return diagram.kind === 'mermaid' ? mermaidSource(diagram.text) : markdown.render(diagram.text);
}

function article(diagram: Diagram, position: number): string {
	return `<article class="diagram markdown" aria-label="${escapeHtml(diagram.name)}"${position === 0 ? '' : ' hidden'}>${diagramHtml(diagram)}</article>`;
}

function noDiagrams(diagramsDir: string): string {
	const example = escapeHtml(joinPath(diagramsDir, 'strategy.md'));
	return `<p class="blank-message">There are no diagrams yet. Put them in <code>${escapeHtml(diagramsDir)}</code>, for example <code>${example}</code>. A diagram is a Markdown file with text and Mermaid, a Mermaid file (<code>.mmd</code>), or an SVG or PNG image.</p>`;
}

export function renderDiagramsPage(
	diagrams: Diagram[],
	diagramsDir: string,
	version: string,
	{ source }: PageState = {}
): string {
	const list = `<nav class="diagram-list" aria-label="Diagram files"><ul class="diagram-links">${diagrams.map(listEntry).join('')}</ul></nav>`;
	const files = `${list}<div>${diagrams.map(article).join('')}</div>`;
	const content = `<h1 class="page-title">${PAGE_TITLE}</h1>
<div class="diagrams">${diagrams.length > 0 ? files : noDiagrams(diagramsDir)}</div>`;
	return toolPageHtml(
		{
			path: DIAGRAMS_PATH,
			title: PAGE_TITLE,
			content,
			credit: CREDIT,
			scriptPath: `${DIAGRAMS_SCRIPT_FOLDER}${DIAGRAMS_SCRIPT_FILE}`,
			source
		},
		version
	);
}
