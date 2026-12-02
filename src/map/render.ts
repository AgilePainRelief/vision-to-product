import { basename } from 'node:path';
import type { PlacedCard, StoryMap } from '../backlog/cards.ts';
import { isInCell } from './planMove.ts';

export const CLIENT_SCRIPT_PATH = '/map.js';

export function escapeHtml(text: unknown): string {
	return String(text)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function storyCard(card: PlacedCard): string {
	const { title, status } = card.frontMatter;
	const file = escapeHtml(basename(card.path));
	return `<a class="story ${escapeHtml(status)}" draggable="true" data-card="${file}" href="/card/${file}" title="${escapeHtml(status)}">${escapeHtml(title)}</a>`;
}

export function renderPage(storyMap: StoryMap, cards: PlacedCard[]): string {
	const cell = (release: string, activity: string) =>
		`<div class="cell" data-release="${escapeHtml(release)}" data-activity="${escapeHtml(activity)}">${cards
			.filter((card) => isInCell(card, release, activity))
			.map(storyCard)
			.join('')}</div>`;
	const backbone = storyMap.activities
		.map((activity) => `<div class="activity">${escapeHtml(activity)}</div>`)
		.join('');
	const releaseRows = storyMap.releases
		.map(
			(release) =>
				`<div class="release">${escapeHtml(release)}</div>${storyMap.activities.map((activity) => cell(release, activity)).join('')}`
		)
		.join('');

	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Story map</title>
<style>
	body { margin: 0; padding: 24px; font: 13px/1.35 system-ui, sans-serif; background: #f4f1ea; color: #222; }
	h1 { font-size: 18px; margin: 0 0 4px; }
	.legend { margin: 0 0 16px; color: #555; }
	.legend span { display: inline-block; width: 12px; height: 12px; margin: 0 4px 0 12px; vertical-align: -2px; border-radius: 2px; }
	.map { display: grid; grid-template-columns: 90px repeat(${storyMap.activities.length}, 180px); gap: 10px; align-items: start; }
	.corner { position: sticky; top: 0; }
	.activity { position: sticky; top: 0; z-index: 1; background: #f59e0b; color: #fff; font-weight: 600; padding: 10px; border-radius: 4px; min-height: 36px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.2); }
	.release { grid-column: 1; font-weight: 600; text-transform: uppercase; color: #555; padding-top: 8px; border-top: 2px dashed #bbb; align-self: stretch; }
	.cell { display: flex; flex-direction: column; gap: 8px; padding-top: 8px; border-top: 2px dashed #bbb; min-height: 40px; align-self: stretch; }
	.story { display: block; padding: 8px 10px; border-radius: 3px; color: inherit; text-decoration: none; box-shadow: 0 1px 2px rgb(0 0 0 / 0.2); cursor: grab; }
	.story:hover { outline: 2px solid #333; }
	.story.dragging { opacity: 0.4; }
	.raw, .legend .raw { background: #fef3c7; }
	.refined, .legend .refined { background: #fde68a; }
	.ready, .legend .ready { background: #bbf7d0; }
</style>
</head>
<body>
<h1>Story map</h1>
<p class="legend">${cards.length} cards. Drag a card to move it. Status:<span class="raw"></span>raw<span class="refined"></span>refined<span class="ready"></span>ready</p>
<div class="map"><div class="corner"></div>${backbone}${releaseRows}</div>
<script type="module" src="${CLIENT_SCRIPT_PATH}"></script>
</body>
</html>
`;
}
