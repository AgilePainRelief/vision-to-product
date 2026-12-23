// Draws the story map: activities, user steps, then one row of cards per slice.

import { NO_SLICE } from '../backlog/cardFormat.ts';
import type { ActiveBacklogCard } from '../backlog/backlogCards.ts';
import type { ActiveCard } from '../backlog/cards.ts';
import { countOf, isExtraType, layerOf } from '../backlog/cardTypes.ts';
import type { Settings } from '../settings/settings.ts';
import { GET_STARTED, PATTON_STORY_MAP } from '../links.ts';
import { dueText } from './dueDate.ts';
import { layerRefusal, parentWhenDroppedInOwnColumn } from './moveChanges.ts';
import { type Column, type StoryMap, columnsOf, parentOfColumn } from './storyMap.ts';
import {
	type PageSource,
	escapeHtml,
	learnMore,
	toolPageHtml,
	undoButton
} from '../page/layout.ts';
import { iconSvg } from '../page/icons.ts';
import { safeMarkdown } from '../page/safeMarkdown.ts';
import { MAP_PATH, VISION_PATH } from '../page/tools.ts';
import {
	ACTIVITY_LANE_CLASS,
	CELL_CLASS,
	DRAG_TIP_CLASS,
	DROP_HINT_CLASS,
	GOAL_CLASS,
	LEGEND_CLASS,
	MAP_CLASS,
	NOTE_CLASS,
	STEP_LANE_CLASS,
	VISION_STATEMENT_CLASS
} from './pageClasses.ts';

export const CLIENT_SCRIPT_PATH = '/map.js';
export function cardHref(id: string): string {
	return `#card=${encodeURIComponent(id)}`;
}

const STATUS_COLOURS = 4;

export function statusClass(status: string, statuses: string[]): string {
	const position = statuses.indexOf(status);
	return position === -1 ? 'status' : `status colour-${position % STATUS_COLOURS}`;
}

export function statusLabel(status: string, statuses: string[]): string {
	return `<span class="${statusClass(status, statuses)}">${escapeHtml(status)}</span>`;
}

export function stackedProperties(
	{ dueDate, status }: ActiveCard,
	statuses: string[],
	marker = ''
): string {
	const due = dueDate === null ? '' : `<span class="due">${escapeHtml(dueText(dueDate))}</span>`;
	const label = status === null ? '' : statusLabel(status, statuses);
	const lines = due + label + marker;
	return lines === '' ? '' : `<span class="stacked-properties">${lines}</span>`;
}

const BUILT_IN_LABELS: Record<string, string> = {
	activity: 'Activity',
	step: 'User step',
	story: 'Story',
	component: 'Component',
	improvement: 'Improvement'
};

export function typeLabel(type: string): string {
	return BUILT_IN_LABELS[type] ?? `${type.charAt(0).toUpperCase()}${type.slice(1)}`;
}

export function extraTypeName(type: string): string {
	return isExtraType(type) ? `<span class="type-name">${escapeHtml(typeLabel(type))}</span>` : '';
}

export function cardColour(type: string, status: string | null, settings: Settings): string {
	const statusColour = type === 'story' && status !== null ? settings.statusColours[status] : null;
	return statusColour ?? settings.typeColours[type] ?? settings.typeColours.story ?? '';
}

export function backgroundStyle(colour: string): string {
	return `style="background: ${escapeHtml(colour)}"`;
}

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

export function swatch(colour: string, label: string): string {
	return `<span><span class="swatch" ${backgroundStyle(colour)}></span>${escapeHtml(label)}</span>`;
}

export function typeLegend({
	types,
	typeColours,
	statuses,
	statusColours
}: Pick<Settings, 'types' | 'typeColours' | 'statuses' | 'statusColours'>): string {
	const typeSwatch = (type: string) => swatch(typeColours[type] ?? '', typeLabel(type));
	const colouredStories = statuses.flatMap((status) => {
		const colour = statusColours[status];
		return colour === undefined ? [] : [swatch(colour, `Story, ${status}`)];
	});
	return [
		...types.filter((type) => !isExtraType(type)).map(typeSwatch),
		...colouredStories,
		...types.filter(isExtraType).map(typeSwatch)
	].join('');
}

export function statusLegend(statuses: string[]): string {
	if (statuses.length === 0) return '';
	return `<span>Status: ${statuses.map((status) => statusLabel(status, statuses)).join(' ')}</span>`;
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

const goalMarkdown = safeMarkdown().disable(['link', 'image', 'autolink']);

export function goalHtml(goal: string | undefined): string {
	return goal === undefined
		? ''
		: `<span class="${GOAL_CLASS}">${goalMarkdown.renderInline(goal)}</span>`;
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

export const DROP_HINT = `<p class="${DROP_HINT_CLASS}" hidden></p>`;

export const MAP_STYLE = `
	.stacked-properties { align-self: flex-end; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
	.due { font-size: 11px; font-weight: 700; }
	.type-name { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
	.status { padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; background: rgb(255 255 255 / 0.7); color: var(--ink-muted); box-shadow: inset 0 0 0 1px var(--hairline); }
	.status.colour-0 { background: hsl(36 84% 93%); color: hsl(28 78% 24%); }
	.status.colour-1 { background: hsl(120 17% 90%); color: hsl(120 17% 15%); }
	.status.colour-2 { background: hsl(350 70% 94%); color: hsl(350 60% 30%); }
	.status.colour-3 { background: hsl(265 50% 94%); color: hsl(265 40% 30%); }
	.legend { margin: 0 0 20px; color: var(--ink-muted); display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
	.swatch { display: inline-block; width: 14px; height: 14px; margin-right: 6px; vertical-align: -3px; border-radius: 3px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); }
	.map { display: grid; grid-template-columns: repeat(var(--columns), var(--column)); align-items: start; width: max-content; }
	.backbone { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; grid-template-rows: auto auto; position: sticky; top: 0; z-index: 1; background: #fff; }
	.lane, .cell { box-sizing: border-box; padding: 12px var(--gutter) 12px 0; border-bottom: 1px solid var(--hairline); }
	.activity-lane { border-bottom: 0; }
	.map + .about { border-top: 0; }
	.note { display: flex; flex-direction: column; justify-content: center; min-height: 64px; box-sizing: border-box; padding: 10px 12px; border-radius: var(--radius); color: var(--ink); box-shadow: 0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08); overflow-wrap: anywhere; }
	a.note { text-decoration: none; cursor: grab; }
	a.note:hover, a.note:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	.note.dragging { opacity: 0.4; }
	.activity, .component { width: calc(var(--column) - var(--gutter)); font-weight: 600; text-align: center; }
	.improvement-count { font-size: 11px; font-weight: 400; }
	.improvement { justify-content: space-between; gap: 8px; }
	.story-link { font-size: 11px; color: var(--ink-muted); }
	.needs-improvement { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; }
	.step { text-align: center; }
	.drop-target { background: hsl(210 60% 96%); }
	.drop-hint { position: fixed; z-index: 2; margin: 0; padding: 4px 8px; border-radius: var(--radius); background: var(--ink); color: #fff; pointer-events: none; }
	.drop-hint.refused { background: var(--accent); }
	.vision-statement { max-width: 48rem; margin: 8px 0 16px; padding: 8px 16px; border-left: 4px solid var(--activity); font-size: 15px; }
	.vision-statement p { margin: 4px 0; }
	.vision-statement .label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--ink-muted); text-decoration: none; }
	.vision-statement.empty { color: var(--ink-muted); font-size: 13px; }
	.vision-statement a { color: var(--accent); }
	.no-map { max-width: 48rem; font-size: 15px; }
	.no-map a { color: var(--accent); }
	.slice, .horizon { grid-column: 1 / -1; display: flex; align-items: baseline; gap: 12px; min-width: 0; padding: 16px var(--gutter) 0 0; white-space: nowrap; }
	.slice-name, .horizon-name { flex: none; margin: 0; font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; }
	:is(.slice-name, .horizon-name)::first-letter { text-transform: uppercase; }
	.goal { min-width: 0; overflow: hidden; text-overflow: ellipsis; font: 13px/1.4 'Noto Sans Variable', 'Noto Sans', system-ui, sans-serif; color: var(--ink-muted); }
	.goal strong { color: var(--ink); }
	.goal code { padding: 1px 4px; border-radius: 4px; background: var(--code-background); font-size: 12px; }
	.cell { display: flex; flex-direction: column; gap: 10px; align-self: stretch; min-height: 64px; }
	.story { justify-content: space-between; gap: 8px; }
	dialog.card header { display: flex; flex-direction: column; gap: 6px; margin-right: 88px; padding: 16px 20px; border-radius: var(--radius); }
	dialog.card .status { align-self: flex-start; }
	dialog.card .type { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
	dialog.card dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 16px 0; }
	dialog.card dt { color: var(--ink-muted); }
	dialog.card dd { margin: 0; }
	dialog.card .needs { display: flex; align-items: center; gap: 4px; }
	dialog.card .improvements { display: flex; flex-direction: column; gap: 2px; }
	dialog.card h2 { font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; margin: 24px 0 8px; padding-bottom: 4px; border-bottom: 1px solid var(--hairline); }
	dialog.card section { font-size: 14px; line-height: 1.5; }
	dialog.card pre, dialog.card code { font-size: 12px; background: var(--code-background); border-radius: 4px; }
	dialog.card code { padding: 1px 4px; }
	dialog.card pre { padding: 8px 12px; overflow-x: auto; }
	dialog.card pre code { padding: 0; }
	dialog.card .empty { color: var(--ink-muted); font-style: italic; }
`;

export interface PageState {
	vision?: string;
	undoLabel?: string | null;
	source?: PageSource | undefined;
}

export function renderPage(
	storyMap: StoryMap | null,
	activeCards: ActiveBacklogCard[],
	version: string,
	{ vision = '', undoLabel = null, source }: PageState = {}
): string {
	const content = `<h1>Story map</h1>
${visionStatement(vision)}
${storyMap ? mapContent(storyMap, activeCards, undoLabel) : BLANK_MAP}
${DROP_HINT}`;
	return toolPageHtml(
		{
			path: MAP_PATH,
			title: 'Story map',
			style: MAP_STYLE,
			content,
			credit: `Story mapping comes from <a href="${PATTON_STORY_MAP}">Jeff Patton</a>. ${learnMore('story mapping', 'story-mapping')}`,
			scriptPath: CLIENT_SCRIPT_PATH,
			source
		},
		version
	);
}
