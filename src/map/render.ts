// Draws the story map: activities, user steps, then one row of cards per slice.

import MarkdownIt from 'markdown-it';
import type { Item } from '../backlog/cards.ts';
import { type Layer, countOf, isExtraType, layerOf } from '../backlog/itemTypes.ts';
import type { Settings } from '../settings/settings.ts';
import { GET_STARTED, PATTON_STORY_MAP } from '../links.ts';
import { layerRefusal, parentWhenDroppedInOwnColumn } from './planMove.ts';
import { type Column, type StoryMap, columnsOf, parentOfColumn } from './storyMap.ts';
import { BASE_STYLE, aboutFooter, escapeHtml, learnMore, pageNav } from '../page/layout.ts';
import { MAP_PATH, VISION_PATH } from '../page/tools.ts';

export const CLIENT_SCRIPT_PATH = '/map.js';
export const NO_SLICE = 'No slice';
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

const BUILT_IN_LABELS: Record<Layer, string> = {
	activity: 'Activity',
	step: 'User step',
	story: 'Story'
};

export function typeLabel(type: string): string {
	return isExtraType(type)
		? `${type.charAt(0).toUpperCase()}${type.slice(1)}`
		: BUILT_IN_LABELS[layerOf(type)];
}

export function cardColour(type: string, status: string | null, settings: Settings): string {
	const statusColour = type === 'story' && status !== null ? settings.statusColours[status] : null;
	return statusColour ?? settings.typeColours[type] ?? settings.typeColours.story ?? '';
}

export function backgroundStyle(colour: string): string {
	return `style="background: ${escapeHtml(colour)}"`;
}

function ownColumnAttributes(items: Item[], step: Item): string {
	const parent = parentWhenDroppedInOwnColumn(items, step);
	if (!parent) return '';
	return ` data-own-column-parent="${escapeHtml(parent.id)}" data-own-column-title="${escapeHtml(parent.title)}"`;
}

function dragAttributes(items: Item[], item: Item): string {
	const cellType = layerOf(item.type) === 'story' ? item.type : 'story';
	const refusals = {
		activity: layerRefusal(items, item, 'activity'),
		step: layerRefusal(items, item, 'step'),
		cell: layerRefusal(items, item, cellType)
	};
	const refusalText = Object.entries(refusals)
		.map(([target, refusal]) => (refusal ? ` data-refuse-${target}="${escapeHtml(refusal)}"` : ''))
		.join('');
	const canBecomeStory = item.type === 'step' && refusals.cell === null;
	return refusalText + (canBecomeStory ? ownColumnAttributes(items, item) : '');
}

function note(item: Item, items: Item[], settings: Settings): string {
	const id = escapeHtml(item.id);
	const label = item.status === null ? '' : statusLabel(item.status, settings.statuses);
	const background = backgroundStyle(cardColour(item.type, item.status, settings));
	return `<a class="note ${layerOf(item.type)}" ${background} draggable="true" data-card="${id}" data-type="${escapeHtml(item.type)}"${dragAttributes(items, item)} href="${escapeHtml(cardHref(item.id))}"><span>${escapeHtml(item.title)}</span>${label}</a>`;
}

function swatch(colour: string, label: string): string {
	return `<span><span class="swatch" ${backgroundStyle(colour)}></span>${escapeHtml(label)}</span>`;
}

function typeLegend({ types, typeColours, statuses, statusColours }: Settings): string {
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

function statusLegend(statuses: string[]): string {
	if (statuses.length === 0) return '';
	return `<span>Status: ${statuses.map((status) => statusLabel(status, statuses)).join(' ')}</span>`;
}

function cardCount({ cellCards, settings }: StoryMap): string {
	const extraTypes = settings.types.filter(isExtraType);
	const stories = cellCards.filter((card) => !extraTypes.includes(card.type)).length;
	const extraCounts = extraTypes.flatMap((type) => {
		const count = cellCards.filter((card) => card.type === type).length;
		return count === 0 ? [] : [countOf(count, type)];
	});
	return `${[countOf(stories, 'story'), ...extraCounts].join(', ')}.`;
}

function backbone(storyMap: StoryMap, items: Item[]): string {
	const activities = storyMap.activities
		.map(
			({ activity, steps }) =>
				`<div class="lane activity-lane" data-card="${escapeHtml(activity.id)}" style="grid-column: span ${Math.max(steps.length, 1)}">${note(activity, items, storyMap.settings)}</div>`
		)
		.join('');
	const steps = columnsOf(storyMap)
		.map(({ activity, step }) => {
			const target = `class="lane step-lane" data-activity="${escapeHtml(activity.id)}" data-activity-title="${escapeHtml(activity.title)}"`;
			return step === null
				? `<div ${target}></div>`
				: `<div ${target} data-card="${escapeHtml(step.id)}">${note(step, items, storyMap.settings)}</div>`;
		})
		.join('');
	return `<div class="backbone"><div class="lane corner"></div>${activities}${steps}</div>`;
}

function cell(storyMap: StoryMap, items: Item[], slice: string | null, column: Column): string {
	const parent = parentOfColumn(column);
	const sliceAttribute = slice === null ? '' : ` data-slice="${escapeHtml(slice)}"`;
	const cards = storyMap.cellCards.filter(
		(card) => card.parent === parent.id && card.slice === slice
	);
	return `<div class="cell" data-parent="${escapeHtml(parent.id)}"${sliceAttribute}>${cards.map((card) => note(card, items, storyMap.settings)).join('')}</div>`;
}

function sliceGoal(storyMap: StoryMap, slice: string | null): string {
	const goal = slice === null ? undefined : storyMap.settings.goals[slice];
	return goal === undefined ? '' : `<p class="goal">${escapeHtml(goal)}</p>`;
}

const markdown = new MarkdownIt({ html: false, linkify: false });

function visionStatement(vision: string): string {
	if (vision === '') {
		return `<p class="vision-statement empty">No vision statement yet. <a href="${VISION_PATH}">Create a vision</a> so everyone works toward the same goal.</p>`;
	}
	return `<div class="vision-statement"><a class="label" href="${VISION_PATH}">Vision</a>${markdown.render(vision)}</div>`;
}

const BLANK_MAP = `<p class="no-map">This map is blank: there is no backlog folder yet. <a href="${GET_STARTED}">Get started</a> shows how to make your first story map.</p>`;

function undoButton(label: string): string {
	const text = escapeHtml(label);
	return `<button type="button" class="undo" title="${text} (⌘Z or Ctrl+Z)">${text}</button>`;
}

function mapContent(storyMap: StoryMap, items: Item[], undoLabel: string | null): string {
	const columns = columnsOf(storyMap);
	const sliceRows = storyMap.slices
		.map(
			(slice) =>
				`<div class="slice">${escapeHtml(slice ?? NO_SLICE)}${sliceGoal(storyMap, slice)}</div>${columns.map((column) => cell(storyMap, items, slice, column)).join('')}`
		)
		.join('');
	return `<p class="legend"><span>${cardCount(storyMap)}<span class="drag-tip"> Drag any item to move it.</span></span>${undoLabel === null ? '' : undoButton(undoLabel)}${typeLegend(storyMap.settings)}${statusLegend(storyMap.settings.statuses)}</p>
<div class="map" style="--columns: ${columns.length}">${backbone(storyMap, items)}${sliceRows}</div>`;
}

export interface PageState {
	vision?: string;
	undoLabel?: string | null;
}

export function renderPage(
	storyMap: StoryMap | null,
	items: Item[],
	version: string,
	{ vision = '', undoLabel = null }: PageState = {}
): string {
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Story map</title>
<style>
${BASE_STYLE}
	.status { align-self: flex-start; padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; background: rgb(255 255 255 / 0.7); color: var(--ink-muted); box-shadow: inset 0 0 0 1px var(--hairline); }
	.status.colour-0 { background: hsl(36 84% 93%); color: hsl(28 78% 24%); }
	.status.colour-1 { background: hsl(120 17% 90%); color: hsl(120 17% 15%); }
	.status.colour-2 { background: hsl(350 70% 94%); color: hsl(350 60% 30%); }
	.status.colour-3 { background: hsl(265 50% 94%); color: hsl(265 40% 30%); }
	.legend { margin: 0 0 20px; color: var(--ink-muted); display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
	.swatch { display: inline-block; width: 14px; height: 14px; margin-right: 6px; vertical-align: -3px; border-radius: 3px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); }
	.map { display: grid; grid-template-columns: 108px repeat(var(--columns), var(--column)); align-items: start; width: max-content; }
	.backbone { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; grid-template-rows: auto auto; position: sticky; top: 0; z-index: 1; background: #fff; }
	.lane, .cell, .slice { box-sizing: border-box; padding: 12px var(--gutter) 12px 0; border-bottom: 1px solid var(--hairline); }
	.corner { grid-row: span 2; }
	.activity-lane { border-bottom: 0; }
	.map + .about { border-top: 0; }
	.note { display: flex; flex-direction: column; justify-content: center; min-height: 64px; box-sizing: border-box; padding: 10px 12px; border-radius: var(--radius); color: var(--ink); box-shadow: 0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08); overflow-wrap: anywhere; }
	a.note { text-decoration: none; cursor: grab; }
	a.note:hover, a.note:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	.note.dragging { opacity: 0.4; }
	.activity { width: calc(var(--column) - var(--gutter)); font-weight: 600; text-align: center; }
	.step { text-align: center; }
	.drop-target { background: hsl(210 60% 96%); }
	.drop-hint { position: fixed; z-index: 2; margin: 0; padding: 4px 8px; border-radius: var(--radius); background: var(--ink); color: #fff; pointer-events: none; }
	.drop-hint.refused { background: var(--accent); }
	.undo { padding: 3px 10px; border: 1px solid var(--hairline); border-radius: 6px; background: #fff; color: var(--ink); font: inherit; cursor: pointer; }
	.undo:hover, .undo:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	.vision-statement { max-width: 48rem; margin: 8px 0 16px; padding: 8px 16px; border-left: 4px solid var(--activity); font-size: 15px; }
	.vision-statement p { margin: 4px 0; }
	.vision-statement .label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--ink-muted); text-decoration: none; }
	.vision-statement.empty { color: var(--ink-muted); font-size: 13px; }
	.vision-statement a { color: var(--accent); }
	.no-map { max-width: 48rem; font-size: 15px; }
	.no-map a { color: var(--accent); }
	.slice { grid-column: 1; align-self: stretch; font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; }
	.slice::first-letter { text-transform: uppercase; }
	.goal { margin: 6px 0 0; font: 13px/1.4 'Noto Sans Variable', 'Noto Sans', system-ui, sans-serif; color: var(--ink-muted); }
	.cell { display: flex; flex-direction: column; gap: 10px; align-self: stretch; min-height: 64px; }
	.story { justify-content: space-between; gap: 8px; }
	dialog.card { width: min(42rem, calc(100vw - 64px)); max-height: calc(100vh - 64px); box-sizing: border-box; padding: 20px 24px; border: 0; border-radius: var(--radius); color: var(--ink); box-shadow: 0 8px 32px rgb(0 0 0 / 0.25); }
	dialog.card::backdrop { background: rgb(0 0 0 / 0.35); }
	dialog.card .dialog-buttons { position: absolute; top: 12px; right: 12px; display: flex; align-items: center; gap: 8px; }
	dialog.card .close { border: 0; background: none; font-size: 20px; line-height: 1; color: var(--ink-muted); cursor: pointer; }
	dialog.card .edit, dialog.card .edit-notice button, .card-editor button { padding: 3px 10px; border: 1px solid var(--hairline); border-radius: 6px; background: #fff; color: var(--ink); font: inherit; cursor: pointer; }
	.card-editor .save { border-color: var(--ink); background: var(--ink); color: #fff; }
	.card-editor .save:disabled { opacity: 0.4; cursor: not-allowed; }
	dialog.card .edit-notice { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 0 88px 12px 0; padding: 8px 12px; border-radius: 6px; background: hsl(40 100% 92%); font-size: 14px; }
	.card-editor { display: flex; flex-direction: column; gap: 12px; margin-top: 32px; }
	.card-editor label { display: flex; flex-direction: column; gap: 4px; font-weight: 600; font-size: 14px; }
	.card-editor input, .card-editor textarea { padding: 6px 8px; border: 1px solid var(--hairline); border-radius: 6px; font: inherit; font-weight: 400; color: var(--ink); }
	.card-editor textarea { min-height: 5lh; max-height: 50vh; field-sizing: content; resize: vertical; font: 13px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; }
	.card-editor .problems { margin: 0; padding-left: 20px; color: var(--accent); font-size: 14px; }
	.card-editor .actions { display: flex; gap: 8px; }
	dialog.card header { display: flex; flex-direction: column; gap: 6px; margin-right: 88px; padding: 16px 20px; border-radius: var(--radius); }
	dialog.card .type { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
	dialog.card dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 16px 0; }
	dialog.card dt { color: var(--ink-muted); }
	dialog.card dd { margin: 0; }
	dialog.card h2 { font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; margin: 24px 0 8px; padding-bottom: 4px; border-bottom: 1px solid var(--hairline); }
	dialog.card section { font-size: 14px; line-height: 1.5; }
	dialog.card pre, dialog.card code { font-size: 12px; background: hsl(210 20% 96%); border-radius: 4px; }
	dialog.card code { padding: 1px 4px; }
	dialog.card pre { padding: 8px 12px; overflow-x: auto; }
	dialog.card pre code { padding: 0; }
	dialog.card .empty { color: var(--ink-muted); font-style: italic; }
</style>
</head>
<body>
${pageNav(MAP_PATH, 'Story map', version)}
<h1>Story map</h1>
${visionStatement(vision)}
${storyMap ? mapContent(storyMap, items, undoLabel) : BLANK_MAP}
${aboutFooter(`Story mapping comes from <a href="${PATTON_STORY_MAP}">Jeff Patton</a>. ${learnMore('story mapping', 'story-mapping')}`)}
<p class="drop-hint" hidden></p>
<script type="module" src="${CLIENT_SCRIPT_PATH}"></script>
</body>
</html>
`;
}
