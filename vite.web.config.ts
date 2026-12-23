import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { type Plugin, defineConfig } from 'vite';
import { markdownPageHtml } from './src/site/markdownPage.ts';
import { SITE_STYLE_VALUES, rootRule } from './src/page/styleValues.ts';
import { VERSION } from './src/version.ts';

const root = resolve(import.meta.dirname, 'web');
const homePage = resolve(root, 'index.html');
const getStartedPage = resolve(root, 'get-started/index.html');

const markdownSources = new Map([
	[
		getStartedPage,
		{ sourcePath: 'docs/get-started.md', pathToSiteRoot: '../', assetPrefix: '../../docs/' }
	]
]);

function markdownPages(): Plugin {
	return {
		name: 'markdown-pages',
		transformIndexHtml: {
			order: 'pre',
			handler(html, { filename }) {
				const page = markdownSources.get(resolve(filename));
				if (!page) return html;
				const source = readFileSync(resolve(import.meta.dirname, page.sourcePath), 'utf8');
				const body = markdownPageHtml(source, {
					siteUrl: 'https://visiontoproduct.ca/',
					repositoryUrl: 'https://github.com/AgilePainRelief/vision-to-product',
					...page
				});
				return html.replace('<!-- markdown -->', body);
			}
		}
	};
}

const sitePages = new Set([homePage, getStartedPage]);

function siteStyleValues(): Plugin {
	return {
		name: 'site-style-values',
		transformIndexHtml: (html, { filename }) =>
			sitePages.has(resolve(filename))
				? [{ tag: 'style', children: rootRule(SITE_STYLE_VALUES), injectTo: 'head-prepend' }]
				: html
	};
}

function versionLabel(): Plugin {
	return {
		name: 'version-label',
		transformIndexHtml: (html) =>
			html.replace('<!-- version -->', `<span class="version">v${VERSION}</span>`)
	};
}

export default defineConfig({
	root,
	base: './',
	plugins: [svelte(), markdownPages(), siteStyleValues(), versionLabel()],
	build: {
		outDir: resolve(import.meta.dirname, 'site'),
		emptyOutDir: true,
		license: { fileName: 'licenses.md' },
		// Mermaid's ELK layout is one file of 1.5 MB. The browser loads it only to draw a diagram such as a flowchart.
		chunkSizeWarningLimit: 1600,
		rolldownOptions: {
			input: {
				home: homePage,
				getStarted: getStartedPage,
				app: resolve(root, 'app/index.html'),
				demo: resolve(root, 'demo/index.html'),
				vision: resolve(root, 'vision/index.html'),
				map: resolve(root, 'map/index.html'),
				backlog: resolve(root, 'backlog/index.html'),
				engineering: resolve(root, 'engineering/index.html'),
				diagrams: resolve(root, 'diagrams/index.html')
			}
		}
	}
});
