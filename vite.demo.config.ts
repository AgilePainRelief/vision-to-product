import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { type Plugin, defineConfig } from 'vite';
import { readmeHtml } from './src/site/readmePage.ts';
import { VERSION } from './src/version.ts';

const root = resolve(import.meta.dirname, 'demo');
const homePage = resolve(root, 'index.html');

function readmeHome(): Plugin {
	return {
		name: 'readme-home',
		transformIndexHtml: {
			order: 'pre',
			handler(html, { filename }) {
				if (resolve(filename) !== homePage) return html;
				const readme = readFileSync(resolve(import.meta.dirname, 'README.md'), 'utf8');
				const body = readmeHtml(readme, {
					siteUrl: 'https://visiontoproduct.ca/',
					repositoryUrl: 'https://github.com/AgilePainRelief/vision-to-product',
					assetPrefix: '../'
				});
				return html.replace('<!-- readme -->', body);
			}
		}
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
	plugins: [readmeHome(), versionLabel()],
	build: {
		outDir: resolve(import.meta.dirname, 'site'),
		emptyOutDir: true,
		rolldownOptions: {
			input: {
				home: homePage,
				app: resolve(root, 'app/index.html'),
				demo: resolve(root, 'demo/index.html'),
				vision: resolve(root, 'vision/index.html'),
				map: resolve(root, 'map/index.html')
			}
		}
	}
});
