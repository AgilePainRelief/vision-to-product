// Draws the Product Vision Board: the vision across the top, then four boxes under it.

import MarkdownIt from 'markdown-it';
import {
	BASE_STYLE,
	VISION_PATH,
	aboutFooter,
	escapeHtml,
	learnMore,
	pageNav
} from '../map/render.ts';
import { BOARD_TEMPLATE, type Board, type Box, boxesOf } from './board.ts';

const PICHLER_BOARD = 'https://www.romanpichler.com/blog/the-product-vision-board/';
const CREDIT = `The board follows Roman Pichler's <a href="${PICHLER_BOARD}">Product Vision Board</a>. ${learnMore('product vision', 'vision')}`;
const markdown = new MarkdownIt({ html: false, linkify: false });
const PAGE_SCRIPT = `new EventSource('/events').addEventListener('message', () => location.reload());
document.querySelector('.create-board')?.addEventListener('click', async () => {
	const response = await fetch('${VISION_PATH}', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
	if (response.ok) location.reload();
	else alert(await response.text());
});`;

function boxClass(name: string): string {
	return name.toLowerCase().replaceAll(' ', '-');
}

function box({ name, prompt, text }: Box): string {
	const body = text ? markdown.render(text) : `<p class="prompt">${escapeHtml(prompt)}</p>`;
	return `<section class="box ${boxClass(name)}">
<h2>${escapeHtml(name)}</h2>
${body}</section>`;
}

function boxes(board: Board): string {
	return `<div class="board">${boxesOf(board).map(box).join('')}</div>`;
}

function blankBoard(expectedPath: string): string {
	const blank: Board = { path: expectedPath, title: null, sections: [] };
	return `<h1>Vision board</h1>
<div class="no-board"><p>This board is blank: there is no <code>${escapeHtml(expectedPath)}</code> yet. A vision board is optional. Choose the vision tools that suit your team.</p>
<p><button type="button" class="create-board">Create ${escapeHtml(expectedPath)}</button></p></div>
${boxes(blank)}
<details><summary>Or write the file yourself, with these headings</summary><pre>${escapeHtml(BOARD_TEMPLATE)}</pre></details>`;
}

export function renderBoardPage(board: Board | null, expectedPath: string): string {
	const content =
		board === null
			? blankBoard(expectedPath)
			: `<h1>${escapeHtml(board.title ?? 'Vision board')}</h1>\n${boxes(board)}`;
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Vision board</title>
<style>
${BASE_STYLE}
	.board { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; max-width: 72rem; margin-top: 16px; }
	.box { min-height: 12rem; padding: 12px 16px; border-radius: var(--radius); background: hsl(210 20% 97%); box-shadow: inset 0 0 0 1px var(--hairline); font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
	.box.vision { grid-column: 1 / -1; min-height: 6rem; background: var(--activity); box-shadow: none; }
	.box h2 { font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; margin: 0 0 8px; }
	.prompt { color: var(--ink-muted); font-style: italic; }
	.no-board { max-width: 72rem; color: var(--ink-muted); }
	details { max-width: 72rem; margin-top: 16px; color: var(--ink-muted); }
	pre { padding: 8px 12px; background: hsl(210 20% 96%); border-radius: 4px; }
	@media (max-width: 48rem) { .board { grid-template-columns: 1fr; } }
</style>
</head>
<body>
${pageNav(VISION_PATH)}
${content}
${aboutFooter(CREDIT)}
<script>${PAGE_SCRIPT}</script>
</body>
</html>
`;
}
