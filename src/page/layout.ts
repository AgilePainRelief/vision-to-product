// The frame of every tool page: shared style, sidebar, breadcrumb and footer.

import { AGILE_PAIN_RELIEF, VISION_TO_PRODUCT, helpLinkFor } from '../links.ts';
import { iconSvg } from './icons.ts';
import { TOOLS, type Tool } from './tools.ts';

export const SIDEBAR_SCRIPT_PATH = '/sidebar.js';
export const GET_HELP_LABEL = 'Get help: open a GitHub issue';
export const OPEN_ANOTHER_PRODUCT = 'Open another product';
export const SAVED_TO_FILES = 'Changes are saved to its files.';
export const MAP_SERVER_OPEN_PRODUCT_CLASS = 'map-server-open-product';
export const STYLES_FOLDER_PATH = '/styles/';
export const STYLE_SHEET_PATH = `${STYLES_FOLDER_PATH}tools.css`;
export const CONTENT_ID = 'content';
export const SKIP_TO_CONTENT = 'Skip to content';

export function undoButton(label: string): string {
	const text = escapeHtml(label);
	return `<button type="button" class="undo button" title="${text} (⌘Z or Ctrl+Z)">${text}</button>`;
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
	return `<li class="tool-item"><a href="${href}" class="sidebar-link"${current} aria-describedby="${tooltipId}">${icon}<span class="label">${label}</span></a>${tooltip}</li>`;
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
	const text = `<strong>${escapeHtml(name)}</strong><span class="small-note">${escapeHtml(note)}</span>${actionHtml}`;
	return `<div class="sidebar-source">${badge}<div class="source-text">${text}</div></div>`;
}

function pageSourceHtml(source: PageSource | undefined): string {
	if (!source) return '';
	const openAnother = `<button type="button" class="button source-action ${MAP_SERVER_OPEN_PRODUCT_CLASS}">${OPEN_ANOTHER_PRODUCT}</button>`;
	return sourceHtml(source.name, SAVED_TO_FILES, source.canOpenAnother ? openAnother : '');
}

function sidebar(currentPath: string, version: string, source?: PageSource): string {
	const groups = [...new Set(TOOLS.map((tool) => tool.group))];
	const lists = groups.map((group) => {
		const id = `group-${slug(group)}`;
		const links = TOOLS.filter((tool) => tool.group === group).map((tool) =>
			toolLink(tool, currentPath)
		);
		return `<p class="group small-label" id="${id}">${group}</p><ul class="tool-list" aria-labelledby="${id}">${links.join('')}</ul>`;
	});
	const toggle = `<button type="button" class="sidebar-link sidebar-toggle" aria-expanded="true">${iconSvg('sidebar')}<span class="toggle-label">Close sidebar</span></button>`;
	const footer = `<div class="sidebar-footer small-note"><a href="${VISION_TO_PRODUCT}" class="sidebar-link footer-link">About Vision to Product</a><a href="${escapeHtml(helpLinkFor(version))}" class="sidebar-link footer-link">${GET_HELP_LABEL}</a><span class="version footer-note">v${escapeHtml(version)}</span></div>`;
	return `<nav class="sidebar" aria-label="Tools">${pageSourceHtml(source)}${toggle}${lists.join('')}${footer}</nav>`;
}

function breadcrumb(currentPath: string, pageTitle: string): string {
	const group = TOOLS.find((tool) => tool.path === currentPath)?.group ?? '';
	return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol class="breadcrumb-list"><li class="breadcrumb-step">${group}</li><li class="breadcrumb-step" aria-current="page">${escapeHtml(pageTitle)}</li></ol></nav>`;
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
	return `Learn more about ${topic} at <a class="link" href="${AGILE_PAIN_RELIEF}/glossary/${glossaryId}/">Agile Pain Relief</a>.`;
}

function aboutFooter(text: string): string {
	return `<footer class="about"><p>${text}</p></footer>`;
}

export interface ToolPage {
	path: string;
	title: string;
	content: string;
	credit: string;
	scriptPath: string;
	source?: PageSource | undefined;
}

export function toolPageHtml(
	{ path, title, content, credit, scriptPath, source }: ToolPage,
	version: string
): string {
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="${STYLE_SHEET_PATH}">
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
