// Draws the engineering map: components across the top, then one row of improvements per horizon.

import { NO_HORIZON } from '../backlog/cardFormat.ts';
import { countOf } from '../backlog/itemTypes.ts';
import { ENGINEERING_FOLDER_FORMAT, HURRICANE_MAP } from '../links.ts';
import {
	MAP_STYLE,
	backgroundStyle,
	cardColour,
	cardHref,
	goalHtml,
	statusLabel,
	statusLegend,
	swatch,
	typeLabel
} from '../map/render.ts';
import { aboutFooter, escapeHtml, learnMore, pageNav, undoButton } from '../page/layout.ts';
import { ENGINEERING_PATH } from '../page/tools.ts';
import type { EngineeringItem } from './engineeringCards.ts';
import type { EngineeringMap } from './engineeringMap.ts';

export const ENGINEERING_SCRIPT_PATH = '/engineering.js';

const BLANK_MAP = `<p class="no-map">There is no engineering folder yet. Add an <code>engineering</code> folder to the product folder, with a card for each component and each improvement. <a href="${ENGINEERING_FOLDER_FORMAT}">The card format</a> says how.</p>`;
const NO_COMPONENTS = `<p class="no-map">The engineering folder has no components yet. Each component is a column of the map. <a href="${ENGINEERING_FOLDER_FORMAT}">The card format</a> says how to add one.</p>`;

function note(item: EngineeringItem, map: EngineeringMap, detail: string): string {
	const id = escapeHtml(item.id);
	const label = item.status === null ? '' : statusLabel(item.status, map.settings.statuses);
	const background = backgroundStyle(cardColour(item.type, item.status, map.settings));
	return `<a class="note ${escapeHtml(item.type)}" ${background} draggable="true" data-card="${id}" data-type="${escapeHtml(item.type)}" href="${escapeHtml(cardHref(item.id))}"><span>${escapeHtml(item.title)}</span>${detail}${label}</a>`;
}

function improvementsOf(map: EngineeringMap, component: EngineeringItem): EngineeringItem[] {
	return map.improvements.filter((improvement) => improvement.parent === component.id);
}

function componentNote(map: EngineeringMap, component: EngineeringItem): string {
	const count = countOf(improvementsOf(map, component).length, 'improvement');
	return note(component, map, `<span class="improvement-count">${count}</span>`);
}

function improvementNote(map: EngineeringMap, improvement: EngineeringItem): string {
	const storyTitle = improvement.story === null ? undefined : map.storyTitles[improvement.story];
	const story =
		storyTitle === undefined
			? ''
			: `<span class="story-link">Story: ${escapeHtml(storyTitle)}</span>`;
	return note(improvement, map, story);
}

function backbone(map: EngineeringMap): string {
	const lanes = map.components.map(
		(component) =>
			`<div class="lane component-lane" data-card="${escapeHtml(component.id)}">${componentNote(map, component)}</div>`
	);
	return `<div class="backbone">${lanes.join('')}</div>`;
}

function cell(map: EngineeringMap, horizon: string | null, component: EngineeringItem): string {
	const horizonAttribute = horizon === null ? '' : ` data-horizon="${escapeHtml(horizon)}"`;
	const improvements = improvementsOf(map, component).filter(
		(improvement) => improvement.horizon === horizon
	);
	return `<div class="cell" data-parent="${escapeHtml(component.id)}"${horizonAttribute}>${improvements.map((improvement) => improvementNote(map, improvement)).join('')}</div>`;
}

function horizonBand(map: EngineeringMap, horizon: string | null): string {
	const goal = horizon === null ? undefined : map.settings.horizonGoals[horizon];
	return `<div class="horizon"><span class="horizon-name">${escapeHtml(horizon ?? NO_HORIZON)}</span>${goalHtml(goal)}</div>`;
}

function legend(map: EngineeringMap, undoLabel: string | null): string {
	const { typeColours, statuses } = map.settings;
	const counts = `${countOf(map.components.length, 'component')}, ${countOf(map.improvements.length, 'improvement')}.`;
	const swatches = ['component', 'improvement']
		.map((type) => swatch(typeColours[type] ?? '', typeLabel(type)))
		.join('');
	const undo = undoLabel === null ? '' : undoButton(undoLabel);
	return `<p class="legend"><span>${counts}<span class="drag-tip"> Drag any item to move it.</span></span>${undo}${swatches}${statusLegend(statuses)}</p>`;
}

function mapContent(map: EngineeringMap, undoLabel: string | null): string {
	if (map.components.length === 0) return NO_COMPONENTS;
	const rows = map.horizons
		.map(
			(horizon) =>
				`${horizonBand(map, horizon)}${map.components.map((component) => cell(map, horizon, component)).join('')}`
		)
		.join('');
	return `${legend(map, undoLabel)}
<div class="map" style="--columns: ${map.components.length}">${backbone(map)}${rows}</div>`;
}

export function renderEngineeringPage(
	map: EngineeringMap | null,
	version: string,
	{ undoLabel = null }: { undoLabel?: string | null } = {}
): string {
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Engineering map</title>
<style>
${MAP_STYLE}</style>
</head>
<body>
${pageNav(ENGINEERING_PATH, 'Engineering map', version)}
<h1>Engineering map</h1>
${map ? mapContent(map, undoLabel) : BLANK_MAP}
${aboutFooter(`The engineering map follows the <a href="${HURRICANE_MAP}">Product Hurricane Map</a> by Steve Freeman. ${learnMore('technical debt', 'technical-debt')}`)}
<p class="drop-hint" hidden></p>
<script type="module" src="${ENGINEERING_SCRIPT_PATH}"></script>
</body>
</html>
`;
}
