// Draws the story map: activities, user steps, then one row of cards per slice.

import { NO_SLICE } from '../cards/cardFormat.ts';
import type { ActiveBacklogCard } from '../cards/backlogCards.ts';
import { countOf, isExtraType, layerOf } from '../cards/cardTypes.ts';
import type { Settings } from '../settings/settings.ts';
import { GET_STARTED, PATTON_STORY_MAP } from '../links.ts';
import { CARD_PAGE_STYLE } from '../cardPages/cardPageStyle.ts';
import {
	DROP_HINT,
	backgroundStyle,
	cardColour,
	cardHref,
	extraTypeName,
	goalHtml,
	stackedProperties,
	statusLegend,
	typeLegend
} from '../cardPages/drawCard.ts';
import { layerRefusal, parentWhenDroppedInOwnColumn } from './moveChanges.ts';
import { type Column, type StoryMap, columnsOf, parentOfColumn } from './storyMap.ts';
import { type PageState, escapeHtml, learnMore, toolPageHtml, undoButton } from '../page/layout.ts';
import { iconSvg } from '../page/icons.ts';
import { safeMarkdown } from '../page/safeMarkdown.ts';
import { MAP_PATH, VISION_PATH } from '../page/tools.ts';
import {
	ACTIVITY_LANE_CLASS,
	CELL_CLASS,
	DRAG_TIP_CLASS,
	LEGEND_CLASS,
	MAP_CLASS,
	NOTE_CLASS,
	STEP_LANE_CLASS,
	VISION_STATEMENT_CLASS
} from '../cardPages/pageClasses.ts';

export const CLIENT_SCRIPT_PATH = '/map.js';
function ownColumnAttributes(activeCards: ActiveBacklogCard[], step: ActiveBacklogCard): string {
	const parent = parentWhenDroppedInOwnColumn(activeCards, step);
	if (!parent) return '';
	return ` data-own-column-parent="${escapeHtml(parent.id)}" data-own-column-title="${escapeHtml(parent.title)}"`;
}

function dragAttributes(activeCards: ActiveBacklogCard[], card: ActiveBacklogCard): string {
	const cellType = layerOf(card.type) === 'story' ? card.type : 'story';
	const refusals = {
		activity: layerRefusal(activeCards, card, 'activity'),
		step: layerRefusal(activeCards, card, 'step'),
		cell: layerRefusal(activeCards, card, cellType)
	};
	const refusalText = Object.entries(refusals)
		.map(([target, refusal]) => (refusal ? ` data-refuse-${target}="${escapeHtml(refusal)}"` : ''))
		.join('');
	const canBecomeStory = card.type === 'step' && refusals.cell === null;
	return refusalText + (canBecomeStory ? ownColumnAttributes(activeCards, card) : '');
}

function improvementMarker(improvements: string[]): string {
	if (improvements.length === 0) return '';
	const count = countOf(improvements.length, 'improvement');
	const title = escapeHtml(`Needs ${improvements.join(', ')}`);
	return `<span class="needs-improvement" title="${title}">${iconSvg('engineeringMap', 12)}${count}</span>`;
}

function note(
	card: ActiveBacklogCard,
	activeCards: ActiveBacklogCard[],
	settings: Settings,
	improvements: string[] = []
): string {
	const id = escapeHtml(card.id);
	const background = backgroundStyle(cardColour(card.type, card.status, settings));
	return `<a class="${NOTE_CLASS} ${layerOf(card.type)}" ${background} draggable="true" data-card="${id}" data-type="${escapeHtml(card.type)}"${dragAttributes(activeCards, card)} href="${escapeHtml(cardHref(card.id))}"><span>${extraTypeName(card.type)}${escapeHtml(card.title)}</span>${stackedProperties(card, settings.statuses, improvementMarker(improvements))}</a>`;
}

export function cardCount({ cellCards, settings }: StoryMap): string {
	const extraTypes = settings.types.filter(isExtraType);
	const stories = cellCards.filter((card) => !extraTypes.includes(card.type)).length;
	const extraCounts = extraTypes.flatMap((type) => {
		const count = cellCards.filter((card) => card.type === type).length;
		return count === 0 ? [] : [countOf(count, type)];
	});
	return `${[countOf(stories, 'story'), ...extraCounts].join(', ')}.`;
}

function backbone(storyMap: StoryMap, activeCards: ActiveBacklogCard[]): string {
	const activities = storyMap.activities
		.map(
			({ activity, steps }) =>
				`<div class="lane ${ACTIVITY_LANE_CLASS}" data-card="${escapeHtml(activity.id)}" style="grid-column: span ${Math.max(steps.length, 1)}">${note(activity, activeCards, storyMap.settings)}</div>`
		)
		.join('');
	const steps = columnsOf(storyMap)
		.map(({ activity, step }) => {
			const target = `class="lane ${STEP_LANE_CLASS}" data-activity="${escapeHtml(activity.id)}" data-activity-title="${escapeHtml(activity.title)}"`;
			return step === null
				? `<div ${target}></div>`
				: `<div ${target} data-card="${escapeHtml(step.id)}">${note(step, activeCards, storyMap.settings)}</div>`;
		})
		.join('');
	return `<div class="backbone">${activities}${steps}</div>`;
}

function cell(
	storyMap: StoryMap,
	activeCards: ActiveBacklogCard[],
	slice: string | null,
	column: Column
): string {
	const parent = parentOfColumn(column);
	const sliceAttribute = slice === null ? '' : ` data-slice="${escapeHtml(slice)}"`;
	const cards = storyMap.cellCards.filter(
		(card) => card.parent === parent.id && card.slice === slice
	);
	const notes = cards.map((card) =>
		note(card, activeCards, storyMap.settings, storyMap.improvementsByStory[card.id])
	);
	return `<div class="${CELL_CLASS}" data-parent="${escapeHtml(parent.id)}"${sliceAttribute}>${notes.join('')}</div>`;
}

export function sliceBand({ settings }: StoryMap, slice: string | null): string {
	const goal = slice === null ? undefined : settings.goals[slice];
	return `<div class="slice"><h2 class="slice-name">${escapeHtml(slice ?? NO_SLICE)}</h2>${goalHtml(goal)}</div>`;
}

const markdown = safeMarkdown();

function visionStatement(vision: string): string {
	if (vision === '') {
		return `<p class="${VISION_STATEMENT_CLASS} empty">No vision statement yet. <a href="${VISION_PATH}">Create a vision</a> so everyone works toward the same goal.</p>`;
	}
	return `<div class="${VISION_STATEMENT_CLASS}"><a class="label" href="${VISION_PATH}">Vision</a>${markdown.render(vision)}</div>`;
}

const BLANK_MAP = `<p class="no-map">This map is blank: there is no backlog folder yet. <a href="${GET_STARTED}">Get started</a> shows how to make your first story map.</p>`;

function mapContent(
	storyMap: StoryMap,
	activeCards: ActiveBacklogCard[],
	undoLabel: string | null
): string {
	const columns = columnsOf(storyMap);
	const sliceRows = storyMap.slices
		.map(
			(slice) =>
				`${sliceBand(storyMap, slice)}${columns.map((column) => cell(storyMap, activeCards, slice, column)).join('')}`
		)
		.join('');
	return `<p class="${LEGEND_CLASS}"><span>${cardCount(storyMap)}<span class="${DRAG_TIP_CLASS}"> Drag any card to move it.</span></span>${undoLabel === null ? '' : undoButton(undoLabel)}${typeLegend(storyMap.settings)}${statusLegend(storyMap.settings.statuses)}</p>
<div class="${MAP_CLASS}" style="--columns: ${columns.length}">${backbone(storyMap, activeCards)}${sliceRows}</div>`;
}

const MAP_STYLE = `
	.activity-lane { border-bottom: 0; }
	.needs-improvement { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; }
	.step { text-align: center; }
	.vision-statement { max-width: 48rem; margin: 8px 0 16px; padding: 8px 16px; border-left: 4px solid var(--activity); font-size: 15px; }
	.vision-statement p { margin: 4px 0; }
	.vision-statement .label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--ink-muted); text-decoration: none; }
	.vision-statement.empty { color: var(--ink-muted); font-size: 13px; }
	.vision-statement a { color: var(--accent); }
	.story { justify-content: space-between; gap: 8px; }
`;

export function renderPage(
	storyMap: StoryMap | null,
	activeCards: ActiveBacklogCard[],
	vision: string,
	version: string,
	{ undoLabel = null, source }: PageState = {}
): string {
	const content = `<h1>Story map</h1>
${visionStatement(vision)}
${storyMap ? mapContent(storyMap, activeCards, undoLabel) : BLANK_MAP}
${DROP_HINT}`;
	return toolPageHtml(
		{
			path: MAP_PATH,
			title: 'Story map',
			style: CARD_PAGE_STYLE + MAP_STYLE,
			content,
			credit: `Story mapping comes from <a href="${PATTON_STORY_MAP}">Jeff Patton</a>. ${learnMore('story mapping', 'story-mapping')}`,
			scriptPath: CLIENT_SCRIPT_PATH,
			source
		},
		version
	);
}
