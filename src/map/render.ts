// Draws the story map: activities, user steps, then one row of cards per slice.
// Colours match the story map in the "Oversized Product Backlog" blog post.

import MarkdownIt from 'markdown-it';
import { CARD_COLOURS, type CardColour, type Item } from '../backlog/cards.ts';
import type { ItemType } from '../backlog/itemTypes.ts';
import { GET_STARTED, PATTON_STORY_MAP } from '../links.ts';
import { layerRefusal } from './planMove.ts';
import { type Column, type StoryMap, columnsOf, parentOfColumn } from './storyMap.ts';
import { BASE_STYLE, aboutFooter, escapeHtml, learnMore, pageNav } from '../page/layout.ts';
import { MAP_PATH, VISION_PATH } from '../page/tools.ts';

export const CLIENT_SCRIPT_PATH = '/map.js';
export const NO_SLICE = 'No slice';
export const CARD_PATH = '/card/';

export function cardHref(id: string): string {
	return `#card=${encodeURIComponent(id)}`;
}

const STATUS_COLOURS = 4;

export function statusLabel(status: string, statuses: string[]): string {
	const position = statuses.indexOf(status);
	const colour = position === -1 ? '' : ` colour-${position % STATUS_COLOURS}`;
	return `<span class="status${colour}">${escapeHtml(status)}</span>`;
}

const COLOUR_VALUES: Record<CardColour, string> = {
	blue: 'var(--story)',
	'dark blue': '#4aa8e8',
	yellow: '#fde68a',
	orange: '#fdba74',
	purple: '#d8c4f5',
	grey: '#d9d9d9'
};

function fillClass(colour: CardColour): string {
	return `fill-${colour.replace(' ', '-')}`;
}

const FILL_STYLE = CARD_COLOURS.map(
	(colour) => `	.${fillClass(colour)} { background: ${COLOUR_VALUES[colour]}; }`
).join('\n');

function refusalAttributes(items: Item[], item: Item): string {
	const rowType = item.type === 'defect' ? 'defect' : 'story';
	return (['activity', 'step', rowType] satisfies ItemType[])
		.map((type) => {
			const refusal = layerRefusal(items, item, type);
			return refusal ? ` data-refuse-${type}="${escapeHtml(refusal)}"` : '';
		})
		.join('');
}

function storyColour(item: Item, storyMap: StoryMap): CardColour | undefined {
	return item.type === 'story' && item.status !== null
		? storyMap.statusColours[item.status]
		: undefined;
}

function note(item: Item, items: Item[], storyMap: StoryMap): string {
	const id = escapeHtml(item.id);
	const label = item.status === null ? '' : statusLabel(item.status, storyMap.statuses);
	const colour = storyColour(item, storyMap);
	const fill = colour === undefined ? '' : ` ${fillClass(colour)}`;
	return `<a class="note ${item.type}${fill}" draggable="true" data-card="${id}" data-type="${item.type}"${refusalAttributes(items, item)} href="${escapeHtml(cardHref(item.id))}"><span>${escapeHtml(item.title)}</span>${label}</a>`;
}

function swatch(background: string, label: string): string {
	return `<span><span class="swatch" style="background: ${background}"></span>${escapeHtml(label)}</span>`;
}

function typeLegend(storyMap: StoryMap): string {
	const colouredStories = storyMap.statuses.flatMap((status) => {
		const colour = storyMap.statusColours[status];
		return colour === undefined ? [] : [swatch(COLOUR_VALUES[colour], `Story, ${status}`)];
	});
	return [
		swatch('var(--activity)', 'Activity'),
		swatch('var(--step)', 'User step'),
		swatch('var(--story)', 'Story'),
		...colouredStories,
		swatch('var(--defect)', 'Defect')
	].join('');
}

function statusLegend(statuses: string[]): string {
	if (statuses.length === 0) return '';
	return `<span>Status: ${statuses.map((status) => statusLabel(status, statuses)).join(' ')}</span>`;
}

function counted(count: number, one: string, many: string): string {
	return `${count} ${count === 1 ? one : many}`;
}

function cardCount(storyMap: StoryMap): string {
	const stories = storyMap.storiesAndDefects.filter((card) => card.type === 'story').length;
	const defects = storyMap.storiesAndDefects.length - stories;
	const defectCount = defects === 0 ? '' : `, ${counted(defects, 'defect', 'defects')}`;
	return `${counted(stories, 'story', 'stories')}${defectCount}.`;
}

function backbone(storyMap: StoryMap, items: Item[]): string {
	const activities = storyMap.activities
		.map(
			({ activity, steps }) =>
				`<div class="lane activity-lane" data-card="${escapeHtml(activity.id)}" style="grid-column: span ${Math.max(steps.length, 1)}">${note(activity, items, storyMap)}</div>`
		)
		.join('');
	const steps = columnsOf(storyMap)
		.map(({ activity, step }) => {
			const target = `class="lane step-lane" data-activity="${escapeHtml(activity.id)}" data-activity-title="${escapeHtml(activity.title)}"`;
			return step === null
				? `<div ${target}></div>`
				: `<div ${target} data-card="${escapeHtml(step.id)}">${note(step, items, storyMap)}</div>`;
		})
		.join('');
	return `<div class="backbone"><div class="lane corner"></div>${activities}${steps}</div>`;
}

function cell(storyMap: StoryMap, items: Item[], slice: string | null, column: Column): string {
	const parent = parentOfColumn(column);
	const sliceAttribute = slice === null ? '' : ` data-slice="${escapeHtml(slice)}"`;
	const cards = storyMap.storiesAndDefects.filter(
		(card) => card.parent === parent.id && card.slice === slice
	);
	return `<div class="cell" data-parent="${escapeHtml(parent.id)}"${sliceAttribute}>${cards.map((card) => note(card, items, storyMap)).join('')}</div>`;
}

function sliceGoal(storyMap: StoryMap, slice: string | null): string {
	const goal = slice === null ? undefined : storyMap.goals[slice];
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

function mapContent(storyMap: StoryMap, items: Item[], columns: Column[]): string {
	const sliceRows = storyMap.slices
		.map(
			(slice) =>
				`<div class="slice">${escapeHtml(slice ?? NO_SLICE)}${sliceGoal(storyMap, slice)}</div>${columns.map((column) => cell(storyMap, items, slice, column)).join('')}`
		)
		.join('');
	return `<p class="legend"><span>${cardCount(storyMap)}<span class="drag-tip"> Drag any item to move it.</span></span>${typeLegend(storyMap)}${statusLegend(storyMap.statuses)}</p>
<div class="map">${backbone(storyMap, items)}${sliceRows}</div>`;
}

export function renderPage(
	storyMap: StoryMap | null,
	items: Item[],
	version: string,
	vision = ''
): string {
	const columns = storyMap ? columnsOf(storyMap) : [];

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
	.map { display: grid; grid-template-columns: 108px repeat(${columns.length}, var(--column)); align-items: start; width: max-content; }
	.backbone { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; grid-template-rows: auto auto; position: sticky; top: 0; z-index: 1; background: #fff; }
	.lane, .cell, .slice { box-sizing: border-box; padding: 12px var(--gutter) 12px 0; border-bottom: 1px solid var(--hairline); }
	.corner { grid-row: span 2; }
	.activity-lane { border-bottom: 0; }
	.map + .about { border-top: 0; }
	.note { display: flex; flex-direction: column; justify-content: center; min-height: 64px; box-sizing: border-box; padding: 10px 12px; border-radius: var(--radius); color: var(--ink); box-shadow: 0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08); overflow-wrap: anywhere; }
	a.note { text-decoration: none; cursor: grab; }
	a.note:hover, a.note:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	.note.dragging { opacity: 0.4; }
	.activity { width: calc(var(--column) - var(--gutter)); background: var(--activity); font-weight: 600; text-align: center; }
	.step { background: var(--step); text-align: center; }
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
	.slice { grid-column: 1; align-self: stretch; font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; }
	.slice::first-letter { text-transform: uppercase; }
	.goal { margin: 6px 0 0; font: 13px/1.4 'Noto Sans Variable', 'Noto Sans', system-ui, sans-serif; color: var(--ink-muted); }
	.cell { display: flex; flex-direction: column; gap: 10px; align-self: stretch; min-height: 64px; }
	.story, .defect { justify-content: space-between; gap: 8px; }
	.story { background: var(--story); }
	.defect { background: var(--defect); }
${FILL_STYLE}
	dialog.card { width: min(42rem, calc(100vw - 64px)); max-height: calc(100vh - 64px); box-sizing: border-box; padding: 20px 24px; border: 0; border-radius: var(--radius); color: var(--ink); box-shadow: 0 8px 32px rgb(0 0 0 / 0.25); }
	dialog.card::backdrop { background: rgb(0 0 0 / 0.35); }
	dialog.card .close { position: absolute; top: 12px; right: 12px; border: 0; background: none; font-size: 20px; line-height: 1; color: var(--ink-muted); cursor: pointer; }
	dialog.card header { display: flex; flex-direction: column; gap: 6px; margin-right: 24px; padding: 16px 20px; border-radius: var(--radius); }
	dialog.card header.activity { background: var(--activity); }
	dialog.card header.step { background: var(--step); }
	dialog.card header.story { background: var(--story); }
	dialog.card header.defect { background: var(--defect); }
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
${storyMap ? mapContent(storyMap, items, columns) : BLANK_MAP}
${aboutFooter(`Story mapping comes from <a href="${PATTON_STORY_MAP}">Jeff Patton</a>. ${learnMore('story mapping', 'story-mapping')}`)}
<p class="drop-hint" hidden></p>
<dialog class="card" aria-label="Card"><button type="button" class="close" aria-label="Close">×</button><div class="card-content"></div></dialog>
<script type="module" src="${CLIENT_SCRIPT_PATH}"></script>
</body>
</html>
`;
}
