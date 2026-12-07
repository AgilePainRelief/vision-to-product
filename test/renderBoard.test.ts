import { describe, expect, it } from 'vitest';
import { memoryFileStore } from '../src/backlog/fileStore.ts';
import { escapeHtml } from '../src/map/render.ts';
import { BOARD_BOXES, readBoard } from '../src/vision/board.ts';
import { renderBoardPage } from '../src/vision/renderBoard.ts';

function page(text: string | null): string {
	const files = new Map(text === null ? [] : [['vision/board.md', text]]);
	return renderBoardPage(readBoard('vision', memoryFileStore(files)), 'vision/board.md');
}

describe('renderBoardPage', () => {
	it('shows each box with its text as formatted Markdown', () => {
		const html = page('## Vision\n\nCooking at **home** is easy.\n');
		expect(html).toMatch(/<section class="box vision">\s*<h2>Vision<\/h2>/);
		expect(html).toContain('<p>Cooking at <strong>home</strong> is easy.</p>');
	});

	it('shows the prompt of an empty box', () => {
		expect(page('## Vision\n')).toMatch(
			/<section class="box product">\s*<h2>Product<\/h2>\s*<p class="prompt">/
		);
	});

	it('shows no prompt in a box with text', () => {
		expect(page('## Vision\n\nEasy.\n')).not.toMatch(
			/<section class="box vision">\s*<h2>Vision<\/h2>\s*<p class="prompt">/
		);
	});

	it('uses the title of the board', () => {
		expect(page('# Recipe Box\n\n## Vision\n')).toContain('<h1>Recipe Box</h1>');
	});

	it('escapes HTML in the text', () => {
		const html = page('# <b>Box</b>\n\n## Needs\n\n<script>alert(1)</script>\n');
		expect(html).not.toContain('<script>alert(1)</script>');
		expect(html).toContain('&lt;b&gt;Box&lt;/b&gt;');
	});

	it('shows a blank board with every prompt when there is no board file', () => {
		const html = page(null);
		for (const { name, prompt } of BOARD_BOXES) {
			expect(html).toContain(`<h2>${name}</h2>`);
			expect(html).toContain(escapeHtml(prompt));
		}
	});

	it('offers to create the board file when there is none', () => {
		const html = page(null);
		expect(html).toContain('<button type="button" class="create-board">');
		expect(html).toContain('<code>vision/board.md</code>');
		expect(html).toContain('## Business Goals');
	});

	it('offers no create button when the board file exists', () => {
		expect(page('## Vision\n')).not.toContain('class="create-board"');
	});

	it('links back to the story map', () => {
		expect(page(null)).toContain('<a href="/">Story map</a>');
	});

	it('credits Roman Pichler and links to his post', () => {
		expect(page(null)).toContain(
			'<a href="https://www.romanpichler.com/blog/the-product-vision-board/">Product Vision Board</a>'
		);
	});

	it('links to Agile Pain Relief for more about product vision', () => {
		expect(page('## Vision\n')).toContain('href="https://agilepainrelief.com/glossary/vision/"');
	});
});
