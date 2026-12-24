// Draws the product backlog: the stories of the story map as one ordered list, slice by slice.

import type { ActiveBacklogCard } from '../cards/backlogCards.ts';
import { layerOf } from '../cards/cardTypes.ts';
import { GET_STARTED, SCRUM_GUIDE } from '../links.ts';
import { cardCount, sliceBand } from '../map/render.ts';
import {
	DROP_HINT,
	cardColour,
	cardHref,
	extraTypeName,
	stackedProperties,
	statusLegend,
	typeLegend
} from '../cardPages/drawCard.ts';
import { type Column, type StoryMap, columnsOf, parentOfColumn } from '../map/storyMap.ts';
import { type PageState, escapeHtml, learnMore, toolPageHtml, undoButton } from '../page/layout.ts';
import { LIST_PATH, MAP_PATH } from '../page/tools.ts';
import {
	BACKLOG_LIST_CLASS,
	DRAG_TIP_CLASS,
	LEGEND_CLASS,
	ROW_CLASS,
	SLICE_LIST_CLASS
} from '../cardPages/pageClasses.ts';

import { CARD_PAGE_STYLE } from '../cardPages/cardPageStyle.ts';

export const LIST_SCRIPT_PATH = '/list.js';

const BLANK_LIST = `<p class="no-map">This list is blank: there is no backlog folder yet. <a href="${GET_STARTED}">Get started</a> shows how to make your first story map. Its stories appear here.</p>`;
const NO_STORIES = `<p class="no-map">There are no stories yet. Each story on the <a href="${MAP_PATH}">story map</a> appears here.</p>`;

const LIST_STYLE = `
	.backlog-list { max-width: 60rem; counter-reset: position; }
	.backlog-list ol { display: flex; flex-direction: column; gap: 6px; min-height: 44px; margin: 0; padding: 8px 0; list-style: none; }
	.row { display: flex; align-items: center; gap: 12px; min-height: 44px; box-sizing: border-box; padding: 6px 12px; border: 1px solid var(--hairline); border-left: 14px solid var(--card-colour); border-radius: var(--radius); background: color-mix(in srgb, var(--card-colour) 18%, #fff); counter-increment: position; }
	.row[draggable='true'] { cursor: grab; }
	.row.dragging { opacity: 0.4; }
	.row::before { content: counter(position); flex: none; width: 1.5em; text-align: right; font-variant-numeric: tabular-nums; }
	.row-text { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; overflow-wrap: anywhere; }
	.row-text a { align-self: flex-start; color: var(--ink); text-decoration: none; }
	.row-text a:is(:hover, :focus-visible) { text-decoration: underline; }
	.row-text .title { font-size: 14px; font-weight: 600; }
	.row-text .place { font-size: 12px; }
	.row .stacked-properties { flex: none; flex-direction: row; align-items: center; align-self: center; gap: 10px; }
`;

function placeOf({ activity, step }: Column): string {
	return step === null ? activity.title : `${activity.title} › ${step.title}`;
}

function row(card: ActiveBacklogCard, place: string, { settings }: StoryMap): string {
	const id = escapeHtml(card.id);
	const href = escapeHtml(cardHref(card.id));
	const colour = escapeHtml(cardColour(card.type, card.status, settings));
	const title = `<a class="title" draggable="false" href="${href}">${escapeHtml(card.title)}</a>`;
	const mapLink = `<a class="place" draggable="false" href="${MAP_PATH}${href}" title="Show on the story map">${escapeHtml(place)}</a>`;
	return `<li class="${ROW_CLASS}" draggable="true" data-card="${id}" style="--card-colour: ${colour}"><div class="row-text">${title}${mapLink}</div>${stackedProperties(card, settings.statuses, extraTypeName(card.type))}</li>`;
}

function sliceList(
	storyMap: StoryMap,
	slice: string | null,
	placeByParent: Map<string | null, string>
): string {
	const sliceAttribute = slice === null ? '' : ` data-slice="${escapeHtml(slice)}"`;
	const rows = storyMap.cellCards
		.filter((card) => card.slice === slice)
		.map((card) => row(card, placeByParent.get(card.parent) ?? '', storyMap));
	return `<section class="${SLICE_LIST_CLASS}"${sliceAttribute}>${sliceBand(storyMap, slice)}<ol>${rows.join('')}</ol></section>`;
}

function listContent(storyMap: StoryMap, undoLabel: string | null): string {
	const { settings, slices } = storyMap;
	const placeByParent = new Map<string | null, string>(
		columnsOf(storyMap).map((column) => [parentOfColumn(column).id, placeOf(column)])
	);
	const storyTypes = settings.types.filter((type) => layerOf(type) === 'story');
	const undo = undoLabel === null ? '' : undoButton(undoLabel);
	const lists = slices.map((slice) => sliceList(storyMap, slice, placeByParent)).join('');
	return `<p class="${LEGEND_CLASS}"><span>${cardCount(storyMap)}<span class="${DRAG_TIP_CLASS}"> Drag a story to change the order.</span></span>${undo}${typeLegend({ ...settings, types: storyTypes })}${statusLegend(settings.statuses)}</p>
<div class="${BACKLOG_LIST_CLASS}">${storyMap.cellCards.length === 0 ? NO_STORIES : ''}${lists}</div>`;
}

export function renderListPage(
	storyMap: StoryMap | null,
	version: string,
	{ undoLabel = null, source }: PageState = {}
): string {
	const content = `<h1>Product backlog</h1>
${storyMap ? listContent(storyMap, undoLabel) : BLANK_LIST}
${DROP_HINT}`;
	return toolPageHtml(
		{
			path: LIST_PATH,
			title: 'Product backlog',
			style: CARD_PAGE_STYLE + LIST_STYLE,
			content,
			credit: `The product backlog comes from the <a href="${SCRUM_GUIDE}">Scrum Guide</a> by Ken Schwaber and Jeff Sutherland. ${learnMore('the product backlog', 'product-backlog')}`,
			scriptPath: LIST_SCRIPT_PATH,
			source
		},
		version
	);
}
