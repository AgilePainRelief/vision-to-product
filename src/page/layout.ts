// The frame of every tool page: shared style, sidebar, breadcrumb and footer.

import { AGILE_PAIN_RELIEF, VISION_TO_PRODUCT, helpLinkFor } from '../links.ts';
import { iconSvg } from './icons.ts';
import { NARROW_PAGE, SHARED_STYLE_VALUES, type StyleValues, rootRule } from './styleValues.ts';
import { TOOLS, type Tool } from './tools.ts';

export const SIDEBAR_SCRIPT_PATH = '/sidebar.js';
export const GET_HELP_LABEL = 'Get help: open a GitHub issue';
export const OPEN_ANOTHER_PRODUCT = 'Open another product';
export const SAVED_TO_FILES = 'Changes are saved to its files.';
export const MAP_SERVER_OPEN_PRODUCT_CLASS = 'map-server-open-product';
export const CONTENT_ID = 'content';
export const SKIP_TO_CONTENT = 'Skip to content';

const TOOL_PAGE_VALUES: StyleValues = {
	...SHARED_STYLE_VALUES,
	'--accent': 'hsl(5 86% 45%)',
	'--panel-hover': 'hsl(210 20% 92%)',
	'--column': '180px',
	'--gutter': '12px',
	'--sidebar': '13.5rem'
};

export const BASE_STYLE = `	${rootRule(TOOL_PAGE_VALUES)}
	html.sidebar-closed { --sidebar: 3rem; }
	body { margin: 0; padding: 24px 32px 24px calc(var(--sidebar) + 32px); font: 13px/1.4 'Noto Sans Variable', 'Noto Sans', system-ui, sans-serif; background: #fff; color: var(--ink); }
	h1 { font: 600 28px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; margin: 0 0 4px; }
	ul, ol { padding-left: 1.5em; }
	@media ${NARROW_PAGE} { body { padding: 16px 12px 16px calc(var(--sidebar) + 12px); } }
	.skip-link { position: fixed; top: 8px; left: 8px; z-index: 5; padding: 6px 10px; border-radius: 6px; background: var(--ink); color: #fff; transform: translateY(-200%); }
	.skip-link:focus { transform: none; }
	.sidebar { position: fixed; inset: 0 auto 0 0; z-index: 3; display: flex; flex-direction: column; width: var(--sidebar); box-sizing: border-box; padding: 12px 8px; background: var(--panel); border-right: 1px solid var(--hairline); }
	.sidebar ul { margin: 0; padding: 0; list-style: none; }
	.sidebar li { position: relative; }
	.sidebar a, .sidebar-toggle { display: flex; align-items: center; gap: 10px; width: 100%; box-sizing: border-box; padding: 6px 8px; border: 0; border-radius: 6px; background: none; color: var(--ink); font: inherit; text-align: left; text-decoration: none; cursor: pointer; }
	.sidebar a:hover, .sidebar-toggle:hover { background: var(--panel-hover); }
	.sidebar a[aria-current] { background: hsl(210 30% 88%); font-weight: 600; }
	.sidebar-toggle { color: var(--ink-muted); }
	.sidebar .group { margin: 16px 8px 4px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--ink-muted); }
	.icon { flex: none; }
	.tooltip { position: absolute; top: 50%; left: calc(100% + 12px); z-index: 4; width: 16rem; padding: 8px 10px; border-radius: var(--radius); background: var(--ink); color: #fff; font-size: 12px; line-height: 1.4; transform: translateY(-50%); visibility: hidden; }
	.tooltip::before { content: ''; position: absolute; inset: 0 100% 0 -12px; }
	.sidebar li:hover .tooltip, .sidebar a:focus-visible + .tooltip { visibility: visible; }
	.tooltips-dismissed .sidebar li .tooltip { visibility: hidden; }
	.tooltip-name { display: none; }
	.sidebar-closed .tooltip-name { display: block; margin-bottom: 2px; }
	.sidebar-closed .sidebar ul { margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--hairline); }
	.sidebar-source { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 8px; padding: 6px 8px 12px; border-bottom: 1px solid var(--hairline); }
	.source-badge { flex: none; display: grid; place-items: center; width: 16px; height: 16px; border-radius: 4px; background: var(--ink); color: #fff; font-size: 10px; font-weight: 600; line-height: 1; }
	.source-text { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
	.source-note { color: var(--ink-muted); font-size: 12px; }
	.sidebar .source-action { display: inline-block; width: auto; margin-top: 2px; padding: 3px 8px; border: 1px solid var(--hairline); border-radius: 6px; background: #fff; color: var(--ink); font: inherit; font-size: 12px; text-decoration: none; cursor: pointer; }
	.sidebar .source-action:hover { background: var(--panel-hover); }
	.sidebar-footer { margin-top: auto; padding-top: 8px; border-top: 1px solid var(--hairline); color: var(--ink-muted); font-size: 12px; }
	.sidebar-footer a { color: var(--ink-muted); }
	.sidebar-footer :is(.version, .check) { display: block; padding: 2px 8px; }
	.sidebar-closed .sidebar :is(.label, .toggle-label, .group, .source-text, .sidebar-footer) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
	.topbar { display: flex; align-items: center; gap: 16px; margin: 0 0 12px; }
	.breadcrumb ol { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; color: var(--ink-muted); }
	.breadcrumb li + li::before { content: '›'; margin-right: 6px; }
	.breadcrumb [aria-current] { color: var(--ink); font-weight: 600; }
	.about { max-width: 72rem; margin-top: 32px; padding-top: 12px; border-top: 1px solid var(--hairline); color: var(--ink-muted); }
	.about a { color: var(--accent); }
	dialog.products h2 { margin: 0 0 12px; font-size: 18px; }
	dialog.products ul { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }
	dialog.products li button { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; width: 100%; padding: 8px 10px; border: 1px solid var(--hairline); border-radius: 6px; background: #fff; color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
	dialog.products li button:hover:not(:disabled) { background: var(--panel-hover); }
	dialog.products li button:disabled { color: var(--ink-muted); cursor: not-allowed; }
	dialog.products :is(.folder, .hint) { color: var(--ink-muted); font-size: 12px; overflow-wrap: anywhere; }
	dialog.products .missing { color: var(--accent); font-size: 12px; }
	dialog.products .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; }
	.undo, .edit, .edit-notice button, .text-editor button, dialog.products .actions button { padding: 3px 10px; border: 1px solid var(--hairline); border-radius: 6px; background: #fff; color: var(--ink); font: inherit; cursor: pointer; }
	.edit { display: inline-flex; align-items: center; gap: 6px; }
	.undo:hover, .undo:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	dialog.modal { width: min(42rem, calc(100vw - 64px)); max-height: calc(100vh - 64px); box-sizing: border-box; padding: 20px 24px; border: 0; border-radius: var(--radius); color: var(--ink); box-shadow: 0 8px 32px rgb(0 0 0 / 0.25); }
	dialog.modal::backdrop { background: rgb(0 0 0 / 0.35); }
	dialog.modal .dialog-buttons { position: absolute; top: 12px; right: 12px; display: flex; align-items: center; gap: 8px; }
	dialog.modal .close { display: inline-flex; padding: 2px; border: 0; background: none; color: var(--ink-muted); cursor: pointer; }
	.edit-notice { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0 88px 12px 0; padding: 8px 12px; border-radius: 6px; background: hsl(40 100% 92%); font-size: 14px; }
	.text-editor { display: flex; flex-direction: column; gap: 12px; margin-top: 32px; }
	.text-editor label { display: flex; flex-direction: column; gap: 4px; font-weight: 600; font-size: 14px; }
	.text-editor :is(input, select, textarea) { padding: 6px 8px; border: 1px solid var(--hairline); border-radius: 6px; font: inherit; font-weight: 400; color: var(--ink); }
	.text-editor .property-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); gap: 12px; }
	.text-editor .property-fields :is(input, select) { width: 100%; height: 32px; box-sizing: border-box; background: #fff; }
	.text-editor textarea { min-height: 5lh; max-height: 50vh; field-sizing: content; resize: vertical; font: 13px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; }
	.text-editor .problems { margin: 0; padding-left: 20px; color: var(--accent); font-size: 14px; }
	.text-editor .problem-status { flex: 1; min-width: 0; }
	.text-editor .actions { position: sticky; bottom: -20px; display: flex; justify-content: flex-end; align-items: flex-end; gap: 8px; margin: 0 -24px -20px; padding: 12px 24px 20px; border-top: 1px solid var(--hairline); background: #fff; }
	.text-editor .save { border-color: var(--ink); background: var(--ink); color: #fff; }
	.text-editor .save:disabled { opacity: 0.4; cursor: not-allowed; }
`;

export function undoButton(label: string): string {
	const text = escapeHtml(label);
	return `<button type="button" class="undo" title="${text} (⌘Z or Ctrl+Z)">${text}</button>`;
}

export function escapeHtml(text: unknown): string {
	return String(text)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function slug(text: string): string {
	return text.toLowerCase().replaceAll(' ', '-');
}

function toolLink({ label, path, section, explanation, icon }: Tool, currentPath: string): string {
	const href = section === undefined ? path : `${path}#${section}`;
	const current = path === currentPath ? ' aria-current="page"' : '';
	const tooltipId = `tool-${slug(label)}`;
	const tooltip = `<span class="tooltip" role="tooltip" id="${tooltipId}"><strong class="tooltip-name">${label}</strong> ${explanation}</span>`;
	return `<li><a href="${href}"${current} aria-describedby="${tooltipId}">${icon}<span class="label">${label}</span></a>${tooltip}</li>`;
}

export interface PageSource {
	name: string;
	canOpenAnother: boolean;
}

export interface PageState {
	undoLabel?: string | null;
	source?: PageSource | undefined;
}

export function sourceHtml(name: string, note: string, actionHtml = ''): string {
	const badge = `<span class="source-badge" aria-hidden="true">${escapeHtml(name.charAt(0).toUpperCase())}</span>`;
	const text = `<strong>${escapeHtml(name)}</strong><span class="source-note">${escapeHtml(note)}</span>${actionHtml}`;
	return `<div class="sidebar-source">${badge}<div class="source-text">${text}</div></div>`;
}

function pageSourceHtml(source: PageSource | undefined): string {
	if (!source) return '';
	const openAnother = `<button type="button" class="source-action ${MAP_SERVER_OPEN_PRODUCT_CLASS}">${OPEN_ANOTHER_PRODUCT}</button>`;
	return sourceHtml(source.name, SAVED_TO_FILES, source.canOpenAnother ? openAnother : '');
}

function sidebar(currentPath: string, version: string, source?: PageSource): string {
	const groups = [...new Set(TOOLS.map((tool) => tool.group))];
	const lists = groups.map((group) => {
		const id = `group-${slug(group)}`;
		const links = TOOLS.filter((tool) => tool.group === group).map((tool) =>
			toolLink(tool, currentPath)
		);
		return `<p class="group" id="${id}">${group}</p><ul aria-labelledby="${id}">${links.join('')}</ul>`;
	});
	const toggle = `<button type="button" class="sidebar-toggle" aria-expanded="true">${iconSvg('sidebar')}<span class="toggle-label">Close sidebar</span></button>`;
	const footer = `<div class="sidebar-footer"><a href="${VISION_TO_PRODUCT}">About Vision to Product</a><a href="${escapeHtml(helpLinkFor(version))}">${GET_HELP_LABEL}</a><span class="version">v${escapeHtml(version)}</span></div>`;
	return `<nav class="sidebar" aria-label="Tools">${pageSourceHtml(source)}${toggle}${lists.join('')}${footer}</nav>`;
}

function breadcrumb(currentPath: string, pageTitle: string): string {
	const group = TOOLS.find((tool) => tool.path === currentPath)?.group ?? '';
	return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li>${group}</li><li aria-current="page">${escapeHtml(pageTitle)}</li></ol></nav>`;
}

function pageNav(
	currentPath: string,
	pageTitle: string,
	version: string,
	source?: PageSource
): string {
	const startSidebar = `<script type="module">import { startSidebar } from '${SIDEBAR_SCRIPT_PATH}'; startSidebar();</script>`;
	return `${sidebar(currentPath, version, source)}${startSidebar}<header class="topbar">${breadcrumb(currentPath, pageTitle)}</header>`;
}

export function learnMore(topic: string, glossaryId: string): string {
	return `Learn more about ${topic} at <a href="${AGILE_PAIN_RELIEF}/glossary/${glossaryId}/">Agile Pain Relief</a>.`;
}

function aboutFooter(text: string): string {
	return `<footer class="about"><p>${text}</p></footer>`;
}

export interface ToolPage {
	path: string;
	title: string;
	style: string;
	content: string;
	credit: string;
	scriptPath: string;
	source?: PageSource | undefined;
}

export function toolPageHtml(
	{ path, title, style, content, credit, scriptPath, source }: ToolPage,
	version: string
): string {
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
${BASE_STYLE}${style}</style>
</head>
<body>
<a class="skip-link" href="#${CONTENT_ID}">${SKIP_TO_CONTENT}</a>
${pageNav(path, title, version, source)}
<main id="${CONTENT_ID}">
${content}
</main>
${aboutFooter(credit)}
<script type="module" src="${scriptPath}"></script>
</body>
</html>
`;
}
