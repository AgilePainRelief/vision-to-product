import { describe, expect, it } from 'vitest';
import { memoryFileStore } from '../src/files/fileStore.ts';
import { escapeHtml } from '../src/page/layout.ts';
import { BOARD_SECTIONS, readBoard } from '../src/vision/board.ts';
import { readProductBoxes } from '../src/vision/productBox.ts';
import { iconSvg } from '../src/page/icons.ts';
import { VISION_SCRIPT_PATH, renderVisionPage } from '../src/vision/renderVisionPage.ts';
import { BOARD_PATH, CHOSEN_PRODUCT_BOX_PATH, inVision } from './support/paths.ts';
import { VISION_DIR_NAME } from '../src/files/folderNames.ts';
import { ANY_VERSION } from './support/pageValues.ts';

function visionPage(entries: Record<string, string>): string {
	const files = memoryFileStore(new Map(Object.entries(entries)));
	return renderVisionPage(
		readBoard(VISION_DIR_NAME, files),
		readProductBoxes(VISION_DIR_NAME, files),
		VISION_DIR_NAME,
		ANY_VERSION
	);
}

function page(text: string | null): string {
	return visionPage(text === null ? {} : { [BOARD_PATH]: text });
}

describe('renderVisionPage', () => {
	it('puts the board and the product boxes in the part the page script redraws', () => {
		const html = page('# Home cooking\n\n## Vision\n\nEasy.\n');
		expect(html).toMatch(
			/<h1 class="page-title">Home cooking<\/h1>\s*<div class="vision-content">\s*<div class="board-heading"><h2 class="tool" id="vision-board">[\s\S]*<h2 class="tool" id="product-box">[\s\S]*<\/div>\s*<\/main>\s*<footer/
		);
		expect(html).toContain(`<script type="module" src="${VISION_SCRIPT_PATH}"></script>`);
	});

	it('shows Edit beside the board heading, and Undo when there is a change to undo', () => {
		const files = { [BOARD_PATH]: '## Vision\n' };
		const undoLabel = 'Undo edit of the vision board';
		const withUndo = renderVisionPage(null, [], VISION_DIR_NAME, ANY_VERSION, { undoLabel });
		expect(visionPage(files)).toContain(
			`Vision board</h2><span class="board-buttons"><button type="button" class="button edit edit-board">${iconSvg('edit', 14)}Edit</button></span></div>`
		);
		expect(withUndo).toContain(`>${undoLabel}</button></span></div>`);
		expect(withUndo).not.toContain('class="button edit edit-board"');
		expect(page(null)).not.toContain('class="board-buttons"');
	});

	it('shows each section with its text as formatted Markdown', () => {
		const html = page('## Vision\n\nCooking at **home** is easy.\n');
		expect(html).toMatch(
			/<section class="board-section vision markdown">\s*<h2 class="board-section-name">Vision<\/h2>/
		);
		expect(html).toContain('<p>Cooking at <strong>home</strong> is easy.</p>');
	});

	it('shows the prompt of an empty section', () => {
		expect(page('## Vision\n')).toMatch(
			/<section class="board-section product markdown">\s*<h2 class="board-section-name">Product<\/h2>\s*<p class="prompt">/
		);
	});

	it('shows no prompt in a section with text', () => {
		expect(page('## Vision\n\nEasy.\n')).not.toMatch(
			/<section class="board-section vision markdown">\s*<h2 class="board-section-name">Vision<\/h2>\s*<p class="prompt">/
		);
	});

	it('is called Product vision', () => {
		const html = page(null);
		expect(html).toContain('<title>Product vision</title>');
		expect(html).toContain('<h1 class="page-title">Product vision</h1>');
	});

	it('heads the board section Vision board', () => {
		expect(page('## Vision\n')).toMatch(/<h2 class="tool"[^>]*>Vision board<\/h2>/);
		expect(page(null)).toMatch(/<h2 class="tool"[^>]*>Vision board<\/h2>/);
	});

	it('uses the title of the board', () => {
		expect(page('# Recipe Box\n\n## Vision\n')).toContain('<h1 class="page-title">Recipe Box</h1>');
	});

	it('escapes HTML in the text', () => {
		const html = page('# <b>Box</b>\n\n## Needs\n\n<script>alert(1)</script>\n');
		expect(html).not.toContain('<script>alert(1)</script>');
		expect(html).toContain('&lt;b&gt;Box&lt;/b&gt;');
	});

	it('shows a blank board with every prompt when there is no board file', () => {
		const html = page(null);
		for (const { name, prompt } of BOARD_SECTIONS) {
			expect(html).toContain(`<h2 class="board-section-name">${name}</h2>`);
			expect(html).toContain(escapeHtml(prompt));
		}
	});

	it('offers to create the board file when there is none', () => {
		const html = page(null);
		expect(html).toContain('<button type="button" class="create-board">');
		expect(html).toContain(`<code>${BOARD_PATH}</code>`);
		expect(html).toContain('## Business Goals');
	});

	it('offers no create button when the board file exists', () => {
		expect(page('## Vision\n')).not.toContain('class="create-board"');
	});
});

describe('renderVisionPage with product boxes', () => {
	it('shows the photo of a product box', () => {
		const html = visionPage({
			[CHOSEN_PRODUCT_BOX_PATH]: '# Recipe Box\n\n![Our box](box.png)\n',
			[inVision('box.png')]: ''
		});
		expect(html).toContain(
			`<img class="product-box-photo" src="/${inVision('box.png')}" alt="Our box">`
		);
		expect(html).toContain('<figcaption class="product-box-caption">Recipe Box</figcaption>');
	});

	it('shows an empty frame with a prompt when the photo is missing', () => {
		const html = visionPage({ [CHOSEN_PRODUCT_BOX_PATH]: '![](box.png)\n' });
		expect(html).toContain(
			'<div class="frame"><p class="prompt">Add a photo of your product box</p></div>'
		);
		expect(html).not.toContain('<img');
	});

	it('shows an empty frame with a prompt when there is no product box file', () => {
		const html = page(null);
		expect(html).toContain('<p class="prompt">Add a photo of your product box</p>');
		expect(html).toContain(`<code>${CHOSEN_PRODUCT_BOX_PATH}</code>`);
	});

	it('shows a product box with no board', () => {
		const html = visionPage({
			[CHOSEN_PRODUCT_BOX_PATH]: '![](box.png)\n',
			[inVision('box.png')]: ''
		});
		expect(html).toContain(`<img class="product-box-photo" src="/${inVision('box.png')}"`);
		expect(html).toContain('class="create-board"');
	});

	it('shows each product box and marks the chosen one', () => {
		const html = visionPage({
			[CHOSEN_PRODUCT_BOX_PATH]: '# Team A\n',
			[inVision('product-box-team-b.md')]: '# Team B\n'
		});
		expect(html).toMatch(
			/<figure class="product-box chosen">[\s\S]*Team A <span class="chosen-label">Chosen<\/span>/
		);
		expect(html).toMatch(
			/<figure class="product-box">[\s\S]*<figcaption class="product-box-caption">Team B<\/figcaption>/
		);
	});

	it('marks no product box as chosen when there is only one', () => {
		expect(visionPage({ [CHOSEN_PRODUCT_BOX_PATH]: '# Team A\n' })).not.toContain(
			'class="chosen-label"'
		);
	});

	it('names a product box by its file when it has no title', () => {
		expect(visionPage({ [inVision('product-box-team-b.md')]: '' })).toContain(
			'<figcaption class="product-box-caption">product-box-team-b.md</figcaption>'
		);
	});

	it('escapes HTML in the title and the image', () => {
		const html = visionPage({
			[CHOSEN_PRODUCT_BOX_PATH]: '# <b>Box</b>\n\n![<i>](a"b.png)\n',
			[inVision('a"b.png')]: ''
		});
		expect(html).toContain('&lt;b&gt;Box&lt;/b&gt;');
		expect(html).toContain(
			`<img class="product-box-photo" src="/${inVision('a%22b.png')}" alt="&lt;i&gt;">`
		);
	});
});
