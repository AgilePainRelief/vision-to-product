// The Markdown renderer for a user's text. It never passes raw HTML from a file to the page.

import MarkdownIt from 'markdown-it';

type Highlight = (source: string, language: string) => string;

export function safeMarkdown(highlight?: Highlight) {
	return new MarkdownIt({ html: false, linkify: false, ...(highlight ? { highlight } : {}) });
}
