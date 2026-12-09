// Renders the README as the site's home page.
import MarkdownIt from 'markdown-it';

export interface ReadmeLinks {
	siteUrl: string;
	repositoryUrl: string;
	assetPrefix: string;
}

const markdown = new MarkdownIt();
type Token = ReturnType<typeof markdown.parse>[number];

function isRelative(url: string): boolean {
	return !/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith('#') && !url.startsWith('/');
}

function linkHref(href: string, links: ReadmeLinks): string {
	if (href.startsWith(links.siteUrl)) return href.slice(links.siteUrl.length) || './';
	if (isRelative(href)) return `${links.repositoryUrl}/blob/main/${href}`;
	return href;
}

function rewrite(tokens: Token[], links: ReadmeLinks): void {
	for (const token of tokens) {
		const href = token.type === 'link_open' ? token.attrGet('href') : null;
		if (typeof href === 'string') token.attrSet('href', linkHref(href, links));
		const src = token.type === 'image' ? token.attrGet('src') : null;
		if (typeof src === 'string' && isRelative(src)) {
			token.attrSet('src', `${links.assetPrefix}${src}`);
		}
		if (token.children) rewrite(token.children, links);
	}
}

export function readmeHtml(readme: string, links: ReadmeLinks): string {
	const tokens = markdown.parse(readme, {});
	rewrite(tokens, links);
	return markdown.renderer.render(tokens, markdown.options, {});
}
