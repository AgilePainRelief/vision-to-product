import { describe, expect, it } from 'vitest';
import { DIAGRAMS_DIR_NAME, VISION_DIR_NAME } from '../src/files/folderNames.ts';
import { renderDiagramsPage } from '../src/diagrams/renderDiagramsPage.ts';
import { renderEngineeringPage } from '../src/engineering/renderEngineeringPage.ts';
import { renderListPage } from '../src/list/renderListPage.ts';
import { renderPage } from '../src/map/render.ts';
import { CONTENT_ID, MAP_SERVER_OPEN_PRODUCT_CLASS, SKIP_TO_CONTENT } from '../src/page/layout.ts';
import { renderVisionPage } from '../src/vision/renderVisionPage.ts';
import { ANY_VERSION, NO_VISION } from './support/pageValues.ts';

const SHOWN_VERSION = '1.2.3';
const storyMapPage = renderPage(null, [], NO_VISION, SHOWN_VERSION);
const visionPage = renderVisionPage(null, [], VISION_DIR_NAME, SHOWN_VERSION);
const listPage = renderListPage(null, SHOWN_VERSION);
const engineeringPage = renderEngineeringPage(null, SHOWN_VERSION);
const diagramsPage = renderDiagramsPage([], DIAGRAMS_DIR_NAME, SHOWN_VERSION);
const pages = [
	{ name: 'story map', html: storyMapPage },
	{ name: 'product vision', html: visionPage },
	{ name: 'product backlog', html: listPage },
	{ name: 'engineering map', html: engineeringPage },
	{ name: 'diagrams', html: diagramsPage }
];

function sidebarOf(html: string): string {
	return /<nav class="sidebar"[^>]*>(.*?)<\/nav>/s.exec(html)?.[1] ?? '';
}

function currentTools(html: string): string[] {
	return [
		...sidebarOf(html).matchAll(/<a [^>]*aria-current="page"[^>]*>.*?<span class="label">(.*?)</g)
	].map(([, label]) => label ?? '');
}

function toolHrefs(html: string): Record<string, string> {
	return Object.fromEntries(
		[...sidebarOf(html).matchAll(/<a href="([^"]*)"[^>]*>.*?<span class="label">(.*?)</g)].map(
			([, href = '', label = '']): [string, string] => [label, href]
		)
	);
}

describe.each(pages)('the bottom of the sidebar on the $name page', ({ html }) => {
	it('links to the Vision to Product website and to help with the version, and shows the version', () => {
		expect(sidebarOf(html)).toMatch(
			/<div class="sidebar-footer small-note"><a href="https:\/\/visiontoproduct\.ca\/" class="sidebar-link footer-link">About Vision to Product<\/a><a href="https:\/\/github\.com\/AgilePainRelief\/vision-to-product\/issues\/new\/choose\?version=v1\.2\.3" class="sidebar-link footer-link">Get help: open a GitHub issue<\/a><span class="version footer-note">v1\.2\.3<\/span><\/div>$/
		);
	});
});

describe('the sidebar links', () => {
	it('take each tool to its page and section', () => {
		expect(toolHrefs(storyMapPage)).toEqual({
			'Vision board': '/vision#vision-board',
			'Product box': '/vision#product-box',
			'Story map': '/',
			'Product backlog': '/backlog',
			'Engineering map': '/engineering',
			Diagrams: '/diagrams'
		});
	});

	it('point at sections that the product vision page has', () => {
		const sections = Object.values(toolHrefs(visionPage)).flatMap(
			(href) => /^\/vision#(.+)$/.exec(href)?.slice(1) ?? []
		);
		expect(sections).not.toEqual([]);
		for (const id of sections) expect(visionPage).toContain(`id="${id}"`);
	});
});

function breadcrumbOf(html: string): string[] {
	const trail = /<nav class="breadcrumb"[^>]*>(.*?)<\/nav>/s.exec(html)?.[1] ?? '';
	return [...trail.matchAll(/<li([^>]*)>(.*?)<\/li>/g)].map(
		([, attributes = '', text = '']) =>
			`${text}${attributes.includes('aria-current') ? ' (current)' : ''}`
	);
}

describe('the breadcrumb', () => {
	it('runs from the group to the story map', () => {
		expect(breadcrumbOf(storyMapPage)).toEqual(['What next', 'Story map (current)']);
	});

	it('runs from the group to the product vision', () => {
		expect(breadcrumbOf(visionPage)).toEqual(['Why', 'Product vision (current)']);
	});

	it('runs from the group to the product backlog', () => {
		expect(breadcrumbOf(listPage)).toEqual(['What next', 'Product backlog (current)']);
	});

	it('runs from the group to the engineering map', () => {
		expect(breadcrumbOf(engineeringPage)).toEqual(['What next', 'Engineering map (current)']);
	});

	it('runs from the group to the diagrams', () => {
		expect(breadcrumbOf(diagramsPage)).toEqual(['More', 'Diagrams (current)']);
	});
});

describe('the sidebar marks the current tool', () => {
	it('marks the story map on the story map page', () => {
		expect(currentTools(storyMapPage)).toEqual(['Story map']);
	});

	it('marks the vision board and the product box on the product vision page', () => {
		expect(currentTools(visionPage)).toEqual(['Vision board', 'Product box']);
	});

	it('marks the product backlog on the product backlog page', () => {
		expect(currentTools(listPage)).toEqual(['Product backlog']);
	});

	it('marks the engineering map on the engineering map page', () => {
		expect(currentTools(engineeringPage)).toEqual(['Engineering map']);
	});

	it('marks the diagrams on the diagrams page', () => {
		expect(currentTools(diagramsPage)).toEqual(['Diagrams']);
	});
});

function explanations(html: string): Record<string, string> {
	return Object.fromEntries(
		[...sidebarOf(html).matchAll(/<li class="tool-item">(.*?)<\/li>/g)].map(([, item = '']) => {
			const label = /<span class="label">(.*?)</.exec(item)?.[1] ?? '';
			const id = /aria-describedby="([^"]+)"/.exec(item)?.[1];
			const tooltip =
				id === undefined
					? ''
					: (new RegExp(`role="tooltip" id="${id}">(.*?)</span>`).exec(item)?.[1] ?? '');
			return [label, tooltip.replace(/<strong[^>]*>.*?<\/strong>/, '').trim()];
		})
	);
}

describe.each(pages)('the sidebar on the $name page', ({ html }) => {
	it('offers a labelled button that closes it', () => {
		expect(sidebarOf(html)).toMatch(
			/<button type="button" class="sidebar-link sidebar-toggle" aria-expanded="true">.*Close sidebar.*<\/button>/
		);
	});

	it('shows a hidden-from-screen-readers icon before each tool label', () => {
		const links = [...sidebarOf(html).matchAll(/<li class="tool-item"><a [^>]*>(.*?)<\/a>/g)].map(
			([, inside]) => inside
		);
		expect(links).not.toEqual([]);
		for (const inside of links)
			expect(inside).toMatch(/^<svg [^>]*aria-hidden="true".*<span class="label">/);
	});

	it('explains each tool in a tooltip that its link points to', () => {
		const explained = explanations(html);
		expect(Object.keys(explained)).toEqual([
			'Vision board',
			'Product box',
			'Story map',
			'Product backlog',
			'Engineering map',
			'Diagrams'
		]);
		for (const [tool, explanation] of Object.entries(explained)) {
			expect(explanation, tool).not.toBe('');
		}
	});

	it('lists every tool under its group, with a text label', () => {
		const shown = [
			...sidebarOf(html).matchAll(
				/<p class="group small-label"[^>]*>(.*?)<\/p>|<span class="label">(.*?)<\/span>/g
			)
		].map(([, group, label]) => (group ? `${group}:` : label));
		expect(shown).toEqual([
			'Why:',
			'Vision board',
			'Product box',
			'What next:',
			'Story map',
			'Product backlog',
			'Engineering map',
			'More:',
			'Diagrams'
		]);
	});
});

const shop = { name: 'shop/product', canOpenAnother: true };
const pagesWithProduct = [
	{ name: 'story map', html: renderPage(null, [], NO_VISION, ANY_VERSION, { source: shop }) },
	{
		name: 'product vision',
		html: renderVisionPage(null, [], VISION_DIR_NAME, ANY_VERSION, { source: shop })
	},
	{ name: 'product backlog', html: renderListPage(null, ANY_VERSION, { source: shop }) },
	{ name: 'engineering map', html: renderEngineeringPage(null, ANY_VERSION, { source: shop }) },
	{
		name: 'diagrams',
		html: renderDiagramsPage([], DIAGRAMS_DIR_NAME, ANY_VERSION, { source: shop })
	}
];

describe.each(pagesWithProduct)('the top of the sidebar on the $name page', ({ html }) => {
	it('names the open product and offers to open another', () => {
		expect(sidebarOf(html)).toMatch(
			new RegExp(
				`^<div class="sidebar-source"><span class="source-badge" aria-hidden="true">S</span><div class="source-text"><strong>shop/product</strong><span class="small-note">Changes are saved to its files\\.</span><button type="button" class="button source-action ${MAP_SERVER_OPEN_PRODUCT_CLASS}">Open another product</button></div></div><button type="button" class="sidebar-link sidebar-toggle"`
			)
		);
	});
});

describe('the top of the sidebar', () => {
	it('names the product with no button when there is no list of recent products', () => {
		const html = renderPage(null, [], NO_VISION, ANY_VERSION, {
			source: { ...shop, canOpenAnother: false }
		});
		expect(sidebarOf(html)).toContain('<strong>shop/product</strong>');
		expect(sidebarOf(html)).not.toContain('Open another product');
	});

	it('is empty on a page with no product', () => {
		expect(sidebarOf(storyMapPage)).not.toContain('sidebar-source');
	});
});

describe.each(pages)('the frame of the $name page', ({ html }) => {
	it('starts with a link that skips the sidebar', () => {
		expect(html).toMatch(
			new RegExp(`<body>\\s*<a class="skip-link" href="#${CONTENT_ID}">${SKIP_TO_CONTENT}</a>`)
		);
	});

	it('holds the heading in the main part, which the skip link points to', () => {
		expect(html).toMatch(
			new RegExp(`<main id="${CONTENT_ID}">\\s*<h1 class="page-title">.*</main>`, 's')
		);
	});
});
