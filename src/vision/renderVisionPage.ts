// Draws the Product vision page: the Product Vision Board, then the product boxes.

import { CC_BY_SA_4, INNOVATION_GAMES, PICHLER_BOARD } from '../links.ts';
import { type PageState, escapeHtml, learnMore, toolPageHtml, undoButton } from '../page/layout.ts';
import { iconSvg } from '../page/icons.ts';
import { PRODUCT_BOX_SECTION, VISION_BOARD_SECTION, VISION_PATH } from '../page/tools.ts';
import { fileName, joinPath } from '../files/fileStore.ts';
import { safeMarkdown } from '../page/safeMarkdown.ts';
import {
	BOARD_FILE,
	BOARD_TEMPLATE,
	type Board,
	type BoardSection,
	boardSectionsOf
} from './board.ts';
import { CHOSEN_PRODUCT_BOX_FILE, type ProductBox } from './productBox.ts';

const CREDIT = `The board follows Roman Pichler's <a class="link" href="${PICHLER_BOARD}">Product Vision Board</a>. The questions in the empty boxes adapt his, under <a class="link" href="${CC_BY_SA_4}">CC BY-SA 4.0</a>. The product box comes from Luke Hohmann's <a class="link" href="${INNOVATION_GAMES}">Innovation Games</a>. ${learnMore('product vision', 'vision')}`;
const PAGE_TITLE = 'Product vision';
export const VISION_SCRIPT_PATH = '/vision.js';
const ADD_PHOTO = '<div class="frame"><p class="prompt">Add a photo of your product box</p></div>';
const markdown = safeMarkdown();

function sectionClass(name: string): string {
	return name.toLowerCase().replaceAll(' ', '-');
}

function boardSection({ name, prompt, text }: BoardSection): string {
	const body = text ? markdown.render(text) : `<p class="prompt">${escapeHtml(prompt)}</p>`;
	return `<section class="board-section ${sectionClass(name)} markdown">
<h2 class="board-section-name">${escapeHtml(name)}</h2>
${body}</section>`;
}

function boardSections(board: Board): string {
	return `<div class="board">${boardSectionsOf(board).map(boardSection).join('')}</div>`;
}

function boardHeading(hasBoard: boolean, undoLabel: string | null): string {
	const edit = hasBoard
		? `<button type="button" class="button edit edit-board">${iconSvg('edit', 14)}Edit</button>`
		: '';
	const undo = undoLabel === null ? '' : undoButton(undoLabel);
	const buttons = edit || undo ? `<span class="board-buttons">${edit}${undo}</span>` : '';
	return `<div class="board-heading"><h2 class="tool" id="${VISION_BOARD_SECTION}">Vision board</h2>${buttons}</div>`;
}

function blankBoard(expectedPath: string): string {
	const blank: Board = { path: expectedPath, title: null, sections: [] };
	return `<div class="blank-message"><p>This board is blank: there is no <code>${escapeHtml(expectedPath)}</code> yet. A vision board is optional. Choose the vision tools that suit your team.</p>
<p><button type="button" class="create-board">Create ${escapeHtml(expectedPath)}</button></p></div>
${boardSections(blank)}
<details class="write-it-yourself"><summary>Or write the file yourself, with these headings</summary><pre class="heading-template">${escapeHtml(BOARD_TEMPLATE)}</pre></details>`;
}

function productBoxFigure(productBox: ProductBox, isMarked: boolean): string {
	const name = escapeHtml(productBox.title ?? fileName(productBox.path));
	const photo =
		productBox.hasImage && productBox.image !== null
			? `<img class="product-box-photo" src="${VISION_PATH}/${encodeURIComponent(productBox.image)}" alt="${escapeHtml(productBox.alt || productBox.title || 'Product box')}">`
			: ADD_PHOTO;
	const label = isMarked ? ' <span class="chosen-label">Chosen</span>' : '';
	return `<figure class="product-box${isMarked ? ' chosen' : ''}">${photo}<figcaption class="product-box-caption">${name}${label}</figcaption></figure>`;
}

function productBoxSection(productBoxes: ProductBox[], visionDir: string): string {
	const heading = `<h2 class="tool" id="${PRODUCT_BOX_SECTION}">Product box</h2>`;
	if (productBoxes.length === 0) {
		const path = escapeHtml(joinPath(visionDir, CHOSEN_PRODUCT_BOX_FILE));
		return `${heading}
<p class="blank-message">Draw the product box on paper or in Miro or Mural. Link a photo of it from <code>${path}</code>.</p>
<div class="product-boxes"><figure class="product-box">${ADD_PHOTO}</figure></div>`;
	}
	const isMarked = (productBox: ProductBox): boolean =>
		productBox.chosen && productBoxes.length > 1;
	const figures = productBoxes
		.map((productBox) => productBoxFigure(productBox, isMarked(productBox)))
		.join('');
	return `${heading}\n<div class="product-boxes">${figures}</div>`;
}

export function renderVisionPage(
	board: Board | null,
	productBoxes: ProductBox[],
	visionDir: string,
	version: string,
	{ undoLabel = null, source }: PageState = {}
): string {
	const boardContent =
		board === null ? blankBoard(joinPath(visionDir, BOARD_FILE)) : boardSections(board);
	const content = `<h1 class="page-title">${escapeHtml(board?.title ?? PAGE_TITLE)}</h1>
<div class="vision-content">
${boardHeading(board !== null, undoLabel)}
${boardContent}
${productBoxSection(productBoxes, visionDir)}
</div>`;
	return toolPageHtml(
		{
			path: VISION_PATH,
			title: PAGE_TITLE,
			content,
			credit: CREDIT,
			scriptPath: VISION_SCRIPT_PATH,
			source
		},
		version
	);
}
