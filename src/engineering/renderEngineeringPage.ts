// Draws the engineering map: components across the top, then one row of improvements per horizon.

import { NO_HORIZON } from '../cards/cardFormat.ts';
import { countOf } from '../cards/cardTypes.ts';
import { ENGINEERING_FOLDER_FORMAT, HURRICANE_MAP } from '../links.ts';
import {
	DROP_HINT,
	backgroundStyle,
	cardColour,
	cardHref,
	goalHtml,
	stackedProperties,
	statusLegend,
	swatch,
	typeLabel
} from '../cardPages/drawCard.ts';
import { type PageState, escapeHtml, learnMore, toolPageHtml, undoButton } from '../page/layout.ts';
import { ENGINEERING_PATH } from '../page/tools.ts';
import type { ActiveEngineeringCard } from './engineeringCards.ts';
import type { EngineeringMap } from './engineeringMap.ts';
import {
	CELL_CLASS,
	COMPONENT_LANE_CLASS,
	DRAG_TIP_CLASS,
	LEGEND_CLASS,
	MAP_CLASS,
	NOTE_CLASS
} from '../cardPages/pageClasses.ts';

import { CARD_PAGE_STYLE } from '../cardPages/cardPageStyle.ts';

export const ENGINEERING_SCRIPT_PATH = '/engineering.js';

const ENGINEERING_STYLE = `
	.improvement-count { font-size: 11px; font-weight: 400; }
	.improvement { justify-content: space-between; gap: 8px; }
	.story-link { font-size: 11px; color: var(--ink-muted); }
`;

const BLANK_MAP = `<p class="no-map">There is no engineering folder yet. Add an <code>engineering</code> folder to the product folder, with a card for each component and each improvement. <a href="${ENGINEERING_FOLDER_FORMAT}">The card format</a> says how.</p>`;
const NO_COMPONENTS = `<p class="no-map">The engineering folder has no components yet. Each component is a column of the map. <a href="${ENGINEERING_FOLDER_FORMAT}">The card format</a> says how to add one.</p>`;

function note(card: ActiveEngineeringCard, map: EngineeringMap, detail: string): string {
	const id = escapeHtml(card.id);
	const background = backgroundStyle(cardColour(card.type, card.status, map.settings));
	return `<a class="${NOTE_CLASS} ${escapeHtml(card.type)}" ${background} draggable="true" data-card="${id}" data-type="${escapeHtml(card.type)}" href="${escapeHtml(cardHref(card.id))}"><span>${escapeHtml(card.title)}</span>${detail}${stackedProperties(card, map.settings.statuses)}</a>`;
}

function improvementsOf(
	map: EngineeringMap,
	component: ActiveEngineeringCard
): ActiveEngineeringCard[] {
	return map.improvements.filter((improvement) => improvement.parent === component.id);
}

function componentNote(map: EngineeringMap, component: ActiveEngineeringCard): string {
	const count = countOf(improvementsOf(map, component).length, 'improvement');
	return note(component, map, `<span class="improvement-count">${count}</span>`);
}

function improvementNote(map: EngineeringMap, improvement: ActiveEngineeringCard): string {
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
			`<div class="lane ${COMPONENT_LANE_CLASS}" data-card="${escapeHtml(component.id)}">${componentNote(map, component)}</div>`
	);
	return `<div class="backbone">${lanes.join('')}</div>`;
}

function cell(
	map: EngineeringMap,
	horizon: string | null,
	component: ActiveEngineeringCard
): string {
	const horizonAttribute = horizon === null ? '' : ` data-horizon="${escapeHtml(horizon)}"`;
	const improvements = improvementsOf(map, component).filter(
		(improvement) => improvement.horizon === horizon
	);
	return `<div class="${CELL_CLASS}" data-parent="${escapeHtml(component.id)}"${horizonAttribute}>${improvements.map((improvement) => improvementNote(map, improvement)).join('')}</div>`;
}

function horizonBand(map: EngineeringMap, horizon: string | null): string {
	const goal = horizon === null ? undefined : map.settings.horizonGoals[horizon];
	return `<div class="horizon"><h2 class="horizon-name">${escapeHtml(horizon ?? NO_HORIZON)}</h2>${goalHtml(goal)}</div>`;
}

function legend(map: EngineeringMap, undoLabel: string | null): string {
	const { typeColours, statuses } = map.settings;
	const counts = `${countOf(map.components.length, 'component')}, ${countOf(map.improvements.length, 'improvement')}.`;
	const swatches = ['component', 'improvement']
		.map((type) => swatch(typeColours[type] ?? '', typeLabel(type)))
		.join('');
	const undo = undoLabel === null ? '' : undoButton(undoLabel);
	return `<p class="${LEGEND_CLASS}"><span>${counts}<span class="${DRAG_TIP_CLASS}"> Drag any card to move it.</span></span>${undo}${swatches}${statusLegend(statuses)}</p>`;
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
<div class="${MAP_CLASS}" style="--columns: ${map.components.length}">${backbone(map)}${rows}</div>`;
}

export function renderEngineeringPage(
	map: EngineeringMap | null,
	version: string,
	{ undoLabel = null, source }: PageState = {}
): string {
	const content = `<h1>Engineering map</h1>
${map ? mapContent(map, undoLabel) : BLANK_MAP}
${DROP_HINT}`;
	return toolPageHtml(
		{
			path: ENGINEERING_PATH,
			title: 'Engineering map',
			style: CARD_PAGE_STYLE + ENGINEERING_STYLE,
			content,
			credit: `The engineering map follows the <a href="${HURRICANE_MAP}">Product Hurricane Map</a> by Steve Freeman. ${learnMore('technical debt', 'technical-debt')}`,
			scriptPath: ENGINEERING_SCRIPT_PATH,
			source
		},
		version
	);
}
