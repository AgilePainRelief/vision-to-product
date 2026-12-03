// Draws the story map: activities, user steps, then one row of cards per slice.
// Colours match the story map in the "Oversized Product Backlog" blog post.

import type { PlacedCard, StoryMap } from '../backlog/cards.ts';
import { fileName } from '../backlog/fileStore.ts';
import { isInCell } from './planMove.ts';

export const CLIENT_SCRIPT_PATH = '/map.js';

interface Column {
	activity: string;
	step: string | null;
}

export function escapeHtml(text: unknown): string {
	return String(text)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

const STATUS_COLOURS = 4;

function statusLabel(status: string, statuses: string[]): string {
	const position = statuses.indexOf(status);
	const colour = position === -1 ? '' : ` colour-${position % STATUS_COLOURS}`;
	return `<span class="status${colour}">${escapeHtml(status)}</span>`;
}

function storyCard(card: PlacedCard, statuses: string[]): string {
	const { title, status } = card.frontMatter;
	const file = escapeHtml(fileName(card.path));
	const label = status === undefined ? '' : statusLabel(status, statuses);
	return `<a class="note story" draggable="true" data-card="${file}" href="/card/${file}"><span>${escapeHtml(title)}</span>${label}</a>`;
}

function statusLegend(statuses: string[]): string {
	if (statuses.length === 0) return '';
	return `<span>Status: ${statuses.map((status) => statusLabel(status, statuses)).join(' ')}</span>`;
}

function columnsOf(storyMap: StoryMap): Column[] {
	return storyMap.activities.flatMap(({ name, steps }): Column[] =>
		steps.length === 0
			? [{ activity: name, step: null }]
			: steps.map((step) => ({ activity: name, step }))
	);
}

function backbone(storyMap: StoryMap): string {
	const activities = storyMap.activities
		.map(
			({ name, steps }) =>
				`<div class="lane" style="grid-column: span ${Math.max(steps.length, 1)}"><div class="note activity">${escapeHtml(name)}</div></div>`
		)
		.join('');
	const steps = columnsOf(storyMap)
		.map(({ step }) =>
			step === null
				? '<div class="lane"></div>'
				: `<div class="lane"><div class="note step">${escapeHtml(step)}</div></div>`
		)
		.join('');
	return `<div class="backbone"><div class="lane corner"></div>${activities}${steps}</div>`;
}

export function renderPage(storyMap: StoryMap, cards: PlacedCard[]): string {
	const columns = columnsOf(storyMap);
	const cell = (slice: string, { activity, step }: Column) => {
		const stepAttribute = step === null ? '' : ` data-step="${escapeHtml(step)}"`;
		const stories = cards.filter((card) => isInCell(card, slice, activity, step));
		return `<div class="cell" data-slice="${escapeHtml(slice)}" data-activity="${escapeHtml(activity)}"${stepAttribute}>${stories.map((story) => storyCard(story, storyMap.statuses)).join('')}</div>`;
	};
	const sliceRows = storyMap.slices
		.map(
			(slice) =>
				`<div class="slice">${escapeHtml(slice)}</div>${columns.map((column) => cell(slice, column)).join('')}`
		)
		.join('');

	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Story map</title>
<style>
	:root {
		--activity: #a9ed92;
		--step: #86e6d9;
		--story: #9edcfa;
		--ink: hsl(210 68% 15%);
		--ink-muted: hsl(210 14% 45%);
		--hairline: #d4d4d4;
		--accent: hsl(5 86% 45%);
		--radius: 0.5rem;
		--column: 180px;
		--gutter: 12px;
	}
	body { margin: 0; padding: 24px 32px; font: 13px/1.4 'Noto Sans Variable', 'Noto Sans', system-ui, sans-serif; background: #fff; color: var(--ink); }
	h1 { font: 600 28px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; margin: 0 0 4px; }
	.legend { margin: 0 0 20px; color: var(--ink-muted); display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
	.swatch { display: inline-block; width: 14px; height: 14px; margin-right: 6px; vertical-align: -3px; border-radius: 3px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); }
	.map { display: grid; grid-template-columns: 108px repeat(${columns.length}, var(--column)); align-items: start; width: max-content; }
	.backbone { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; grid-template-rows: auto auto; position: sticky; top: 0; z-index: 1; background: #fff; }
	.lane, .cell, .slice { box-sizing: border-box; padding: 12px var(--gutter) 12px 0; border-bottom: 1px solid var(--hairline); }
	.corner { grid-row: span 2; }
	.note { display: flex; flex-direction: column; justify-content: center; min-height: 64px; box-sizing: border-box; padding: 10px 12px; border-radius: var(--radius); color: var(--ink); box-shadow: 0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08); overflow-wrap: anywhere; }
	.activity { width: calc(var(--column) - var(--gutter)); background: var(--activity); font-weight: 600; text-align: center; }
	.step { background: var(--step); text-align: center; }
	.slice { grid-column: 1; align-self: stretch; font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; text-transform: capitalize; }
	.cell { display: flex; flex-direction: column; gap: 10px; align-self: stretch; min-height: 64px; }
	.story { justify-content: space-between; gap: 8px; background: var(--story); text-decoration: none; cursor: grab; }
	.story:hover, .story:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	.story.dragging { opacity: 0.4; }
	.status { align-self: flex-start; padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; background: rgb(255 255 255 / 0.7); color: var(--ink-muted); box-shadow: inset 0 0 0 1px var(--hairline); }
	.status.colour-0 { background: hsl(36 84% 93%); color: hsl(28 78% 24%); }
	.status.colour-1 { background: hsl(120 17% 90%); color: hsl(120 17% 15%); }
	.status.colour-2 { background: hsl(350 70% 94%); color: hsl(350 60% 30%); }
	.status.colour-3 { background: hsl(265 50% 94%); color: hsl(265 40% 30%); }
</style>
</head>
<body>
<h1>Story map</h1>
<p class="legend"><span>${cards.length} cards. Drag a card to move it.</span><span><span class="swatch" style="background: var(--activity)"></span>Activity</span><span><span class="swatch" style="background: var(--step)"></span>User step</span><span><span class="swatch" style="background: var(--story)"></span>Card</span>${statusLegend(storyMap.statuses)}</p>
<div class="map">${backbone(storyMap)}${sliceRows}</div>
<script type="module" src="${CLIENT_SCRIPT_PATH}"></script>
</body>
</html>
`;
}
