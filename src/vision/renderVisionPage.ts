// Draws the Product vision page: the Product Vision Board, then the product boxes.

import MarkdownIt from 'markdown-it';
import { CC_BY_SA_4, INNOVATION_GAMES, PICHLER_BOARD } from '../links.ts';
import {
	BASE_STYLE,
	aboutFooter,
	escapeHtml,
	learnMore,
	pageNav,
	undoButton
} from '../page/layout.ts';
import { iconSvg } from '../page/icons.ts';
import { PRODUCT_BOX_SECTION, VISION_BOARD_SECTION, VISION_PATH } from '../page/tools.ts';
import { fileName, joinPath } from '../backlog/fileStore.ts';
import { BOARD_FILE, BOARD_TEMPLATE, type Board, type Box, boxesOf } from './board.ts';
import { CHOSEN_BOX_FILE, type ProductBox } from './box.ts';

const CREDIT = `The board follows Roman Pichler's <a href="${PICHLER_BOARD}">Product Vision Board</a>. The questions in the empty boxes adapt his, under <a href="${CC_BY_SA_4}">CC BY-SA 4.0</a>. The product box comes from Luke Hohmann's <a href="${INNOVATION_GAMES}">Innovation Games</a>. ${learnMore('product vision', 'vision')}`;
const PAGE_TITLE = 'Product vision';
export const VISION_SCRIPT_PATH = '/vision.js';
const ADD_PHOTO = '<div class="frame"><p class="prompt">Add a photo of your box</p></div>';
const markdown = new MarkdownIt({ html: false, linkify: false });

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

function boardHeading(hasBoard: boolean, undoLabel: string | null): string {
	const edit = hasBoard
		? `<button type="button" class="edit edit-board">${iconSvg('edit', 14)}Edit</button>`
		: '';
	const undo = undoLabel === null ? '' : undoButton(undoLabel);
	const buttons = edit || undo ? `<span class="board-buttons">${edit}${undo}</span>` : '';
	return `<div class="board-heading"><h2 class="tool" id="${VISION_BOARD_SECTION}">Vision board</h2>${buttons}</div>`;
}

function blankBoard(expectedPath: string): string {
	const blank: Board = { path: expectedPath, title: null, sections: [] };
	return `<div class="no-board"><p>This board is blank: there is no <code>${escapeHtml(expectedPath)}</code> yet. A vision board is optional. Choose the vision tools that suit your team.</p>
<p><button type="button" class="create-board">Create ${escapeHtml(expectedPath)}</button></p></div>
${boxes(blank)}
<details><summary>Or write the file yourself, with these headings</summary><pre>${escapeHtml(BOARD_TEMPLATE)}</pre></details>`;
}

function productBox(box: ProductBox, isMarked: boolean): string {
	const name = escapeHtml(box.title ?? fileName(box.path));
	const photo =
		box.hasImage && box.image !== null
			? `<img src="${VISION_PATH}/${encodeURIComponent(box.image)}" alt="${escapeHtml(box.alt || box.title || 'Product box')}">`
			: ADD_PHOTO;
	const label = isMarked ? ' <span class="chosen-label">Chosen</span>' : '';
	return `<figure class="product-box${isMarked ? ' chosen' : ''}">${photo}<figcaption>${name}${label}</figcaption></figure>`;
}

function productBoxSection(productBoxes: ProductBox[], visionDir: string): string {
	const heading = `<h2 class="tool" id="${PRODUCT_BOX_SECTION}">Product box</h2>`;
	if (productBoxes.length === 0) {
		const path = escapeHtml(joinPath(visionDir, CHOSEN_BOX_FILE));
		return `${heading}
<p class="no-board">Draw the box on paper or in Miro or Mural. Link a photo of it from <code>${path}</code>.</p>
<div class="product-boxes"><figure class="product-box">${ADD_PHOTO}</figure></div>`;
	}
	const isMarked = (box: ProductBox): boolean => box.chosen && productBoxes.length > 1;
	const figures = productBoxes.map((box) => productBox(box, isMarked(box))).join('');
	return `${heading}\n<div class="product-boxes">${figures}</div>`;
}

export function renderVisionPage(
	board: Board | null,
	productBoxes: ProductBox[],
	visionDir: string,
	version: string,
	{ undoLabel = null }: { undoLabel?: string | null } = {}
): string {
	const boardContent = board === null ? blankBoard(joinPath(visionDir, BOARD_FILE)) : boxes(board);
	const content = `<h1>${escapeHtml(board?.title ?? PAGE_TITLE)}</h1>
<div class="vision-content">
${boardHeading(board !== null, undoLabel)}
${boardContent}
${productBoxSection(productBoxes, visionDir)}
</div>`;
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${PAGE_TITLE}</title>
<style>
${BASE_STYLE}
	.board-heading { display: flex; align-items: center; gap: 16px; margin: 32px 0 0; }
	.board-heading h2.tool { margin: 0; }
	.board-buttons { display: flex; gap: 8px; }
	dialog.board-dialog { width: min(56rem, calc(100vw - 64px)); }
	.board { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; max-width: 72rem; margin-top: 16px; }
	.box { min-height: 12rem; padding: 12px 16px; border-radius: var(--radius); background: hsl(210 20% 97%); box-shadow: inset 0 0 0 1px var(--hairline); font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
	.box.vision { grid-column: 1 / -1; min-height: 6rem; background: var(--activity); box-shadow: none; }
	.box h2 { font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; margin: 0 0 8px; }
	.prompt { color: var(--ink-muted); font-style: italic; }
	.no-board { max-width: 72rem; color: var(--ink-muted); }
	details { max-width: 72rem; margin-top: 16px; color: var(--ink-muted); }
	pre { padding: 8px 12px; background: hsl(210 20% 96%); border-radius: 4px; }
	h2.tool { font: 600 22px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; margin: 32px 0 0; }
	.product-boxes { display: flex; flex-wrap: wrap; gap: 16px; max-width: 72rem; margin-top: 16px; align-items: flex-start; }
	.product-box { margin: 0; width: 24rem; }
	.product-box:only-child { width: min(100%, 48rem); }
	.product-box img { display: block; width: 100%; border-radius: var(--radius); box-shadow: 0 0 0 1px var(--hairline); }
	.product-box.chosen img, .product-box.chosen .frame { outline: 3px solid var(--accent); outline-offset: 2px; }
	.frame { display: grid; place-items: center; aspect-ratio: 3 / 4; border: 2px dashed var(--hairline); border-radius: var(--radius); }
	figcaption { margin-top: 6px; font-weight: 600; }
	.chosen-label { margin-left: 6px; padding: 1px 6px; border-radius: 4px; background: var(--accent); color: #fff; font-size: 12px; }
	@media (max-width: 48rem) { .board { grid-template-columns: 1fr; } }
</style>
</head>
<body>
${pageNav(VISION_PATH, PAGE_TITLE, version)}
${content}
${aboutFooter(CREDIT)}
<script type="module" src="${VISION_SCRIPT_PATH}"></script>
</body>
</html>
`;
}
