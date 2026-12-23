// Draws the Diagrams page: the list of files, then each file. The browser script shows one file and draws its Mermaid.

import MarkdownIt from 'markdown-it';
import { joinPath } from '../backlog/fileStore.ts';
import { MERMAID } from '../links.ts';
import { type PageSource, escapeHtml, learnMore, toolPageHtml } from '../page/layout.ts';
import { DIAGRAMS_PATH } from '../page/tools.ts';
import type { Diagram } from './diagrams.ts';

// The script loads its Mermaid files from its own folder, so it has a folder in the address too.
export const DIAGRAMS_SCRIPT_FOLDER = '/diagrams-script/';
export const DIAGRAMS_SCRIPT_FILE = 'diagramsClient.js';

const PAGE_TITLE = 'Diagrams';
const CREDIT = `<a href="${MERMAID}">Mermaid</a> draws the diagrams in the Markdown and <code>.mmd</code> files. ${learnMore('causal loop diagrams', 'causal-loop-diagram')}`;

function mermaidSource(source: string): string {
	return `<pre class="mermaid-source">${escapeHtml(source)}</pre>`;
}

const markdown = new MarkdownIt({
	html: false,
	linkify: false,
	highlight: (source, language) => (language === 'mermaid' ? mermaidSource(source) : '')
});

function listEntry({ name }: Diagram, position: number): string {
	const current = position === 0 ? ' aria-current="true"' : '';
	return `<li><a href="#diagram=${encodeURIComponent(name)}"${current}>${escapeHtml(name)}</a></li>`;
}

function diagramHtml(diagram: Diagram): string {
	if (diagram.kind === 'image') {
		return `<img src="${escapeHtml(diagram.href)}" alt="${escapeHtml(diagram.name)}" loading="lazy">`;
	}
	return diagram.kind === 'mermaid' ? mermaidSource(diagram.text) : markdown.render(diagram.text);
}

function article(diagram: Diagram, position: number): string {
	return `<article class="diagram" aria-label="${escapeHtml(diagram.name)}"${position === 0 ? '' : ' hidden'}>${diagramHtml(diagram)}</article>`;
}

function noDiagrams(diagramsDir: string): string {
	const example = escapeHtml(joinPath(diagramsDir, 'strategy.md'));
	return `<p class="no-diagrams">There are no diagrams yet. Put them in <code>${escapeHtml(diagramsDir)}</code>, for example <code>${example}</code>. A diagram is a Markdown file with text and Mermaid, a Mermaid file (<code>.mmd</code>), or an SVG or PNG image.</p>`;
}

const DIAGRAMS_STYLE = `
	.diagrams { display: grid; grid-template-columns: minmax(10rem, 16rem) minmax(0, 1fr); gap: 24px; align-items: start; margin-top: 16px; }
	.diagram-list ul { margin: 0; padding: 0; list-style: none; }
	.diagram-list a { display: block; padding: 6px 8px; border-radius: 6px; color: var(--ink); text-decoration: none; overflow-wrap: anywhere; }
	.diagram-list a:hover { background: var(--panel-hover); }
	.diagram-list a[aria-current] { background: hsl(210 30% 88%); font-weight: 600; }
	.diagram { font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
	.diagram > :first-child { margin-top: 0; }
	.diagram > :is(p, ul, ol, blockquote) { max-width: 48rem; }
	.diagram :is(h1, h2, h3) { font-family: 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; }
	.diagram h1 { font-size: 24px; }
	.diagram img { max-width: 100%; }
	.diagram pre { padding: 8px 12px; background: var(--code-background); border-radius: 4px; overflow-x: auto; }
	.mermaid-drawing { margin: 16px 0; overflow-x: auto; }
	.mermaid-error { padding: 4px 12px; border-left: 4px solid var(--accent); color: var(--accent); white-space: pre-wrap; }
	.no-diagrams { grid-column: 1 / -1; max-width: 48rem; color: var(--ink-muted); }
	@media (max-width: 48rem) { .diagrams { grid-template-columns: minmax(0, 1fr); } }
`;

export function renderDiagramsPage(
	diagrams: Diagram[],
	diagramsDir: string,
	version: string,
	source?: PageSource
): string {
	const list = `<nav class="diagram-list" aria-label="Diagram files"><ul>${diagrams.map(listEntry).join('')}</ul></nav>`;
	const files = `${list}<div>${diagrams.map(article).join('')}</div>`;
	const content = `<h1>${PAGE_TITLE}</h1>
<div class="diagrams">${diagrams.length > 0 ? files : noDiagrams(diagramsDir)}</div>`;
	return toolPageHtml(
		{
			path: DIAGRAMS_PATH,
			title: PAGE_TITLE,
			style: DIAGRAMS_STYLE,
			content,
			credit: CREDIT,
			scriptPath: `${DIAGRAMS_SCRIPT_FOLDER}${DIAGRAMS_SCRIPT_FILE}`,
			source
		},
		version
	);
}
