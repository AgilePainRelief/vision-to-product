// The Markdown renderer for a user's text. It never passes raw HTML from a file to the page.

import MarkdownIt from 'markdown-it';

type Highlight = (source: string, language: string) => string;
type Markdown = InstanceType<typeof MarkdownIt>;

// A code block scrolls sideways when a line is long, so the keyboard must reach it.
export function withFocusableCodeBlocks(markdown: Markdown): Markdown {
	for (const kind of ['fence', 'code_block'] as const) {
		const render = markdown.renderer.rules[kind];
		if (!render) continue;
		markdown.renderer.rules[kind] = (...rule) =>
			render(...rule).replace(/^<pre>/, '<pre tabindex="0">');
	}
	return markdown;
}

export function safeMarkdown(highlight?: Highlight) {
	return withFocusableCodeBlocks(
		new MarkdownIt({ html: false, linkify: false, ...(highlight ? { highlight } : {}) })
	);
}
