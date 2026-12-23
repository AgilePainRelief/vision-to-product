// Renders a Markdown file from the repository as a page of the site.
import MarkdownIt from 'markdown-it';
import { withFocusableCodeBlocks } from '../page/safeMarkdown.ts';

export interface PageLinks {
	siteUrl: string;
	repositoryUrl: string;
	sourcePath: string;
	pathToSiteRoot: string;
	assetPrefix: string;
}

const markdown = withFocusableCodeBlocks(new MarkdownIt({ html: true }));
type Token = ReturnType<typeof markdown.parse>[number];

function isRelative(url: string): boolean {
	return !/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith('#') && !url.startsWith('/');
}

function linkHref(href: string, page: PageLinks): string {
	if (href.startsWith(page.siteUrl)) {
		return `${page.pathToSiteRoot}${href.slice(page.siteUrl.length)}` || './';
	}
	if (isRelative(href)) {
		return new URL(href, `${page.repositoryUrl}/blob/main/${page.sourcePath}`).href;
	}
	return href;
}

function rewriteHtmlImages(html: string, page: PageLinks): string {
	return html.replace(/(<img\b[^>]*?\bsrc=")([^"]*)"/g, (tag, start: string, src: string) =>
		isRelative(src) ? `${start}${page.assetPrefix}${src}"` : tag
	);
}

function rewrite(tokens: Token[], page: PageLinks): void {
	for (const token of tokens) {
		if (token.type === 'html_block' || token.type === 'html_inline') {
			token.content = rewriteHtmlImages(token.content, page);
		}
		const href = token.type === 'link_open' ? token.attrGet('href') : null;
		if (typeof href === 'string') token.attrSet('href', linkHref(href, page));
		const src = token.type === 'image' ? token.attrGet('src') : null;
		if (typeof src === 'string' && isRelative(src)) {
			token.attrSet('src', `${page.assetPrefix}${src}`);
		}
		if (token.children) rewrite(token.children, page);
	}
}

function githubHeadingId(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^\p{L}\p{N} _-]/gu, '')
		.replaceAll(' ', '-');
}

function addHeadingIds(tokens: Token[]): void {
	tokens.forEach((token, index) => {
		const text = tokens[index + 1]?.content;
		if (token.type === 'heading_open' && text) token.attrSet('id', githubHeadingId(text));
	});
}

export function markdownPageHtml(source: string, page: PageLinks): string {
	const tokens = markdown.parse(source, {});
	rewrite(tokens, page);
	addHeadingIds(tokens);
	return markdown.renderer.render(tokens, markdown.options, {});
}
