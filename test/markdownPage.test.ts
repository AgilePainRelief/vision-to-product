import { describe, expect, it } from 'vitest';
import { markdownPageHtml } from '../src/site/markdownPage.ts';

const home = {
	siteUrl: 'https://visiontoproduct.ca/',
	repositoryUrl: 'https://github.com/AgilePainRelief/vision-to-product',
	sourcePath: 'README.md',
	pathToSiteRoot: '',
	assetPrefix: '../'
};

const getStarted = { ...home, sourcePath: 'docs/get-started.md', pathToSiteRoot: '../' };

describe('markdownPageHtml', () => {
	it('lets the keyboard reach a code block, which scrolls sideways', () => {
		expect(markdownPageHtml('```bash\nnpm install\n```', home)).toContain(
			'<pre tabindex="0"><code class="language-bash">npm install'
		);
	});

	it('makes links to the site relative', () => {
		const html = markdownPageHtml(
			'[map](https://visiontoproduct.ca/map/) [home](https://visiontoproduct.ca/)',
			home
		);
		expect(html).toContain('href="map/"');
		expect(html).toContain('href="./"');
	});

	it('makes links to the site relative from a page one folder down', () => {
		const html = markdownPageHtml(
			'[app](https://visiontoproduct.ca/app/) [install](https://visiontoproduct.ca/#install) [home](https://visiontoproduct.ca/)',
			getStarted
		);
		expect(html).toContain('href="../app/"');
		expect(html).toContain('href="../#install"');
		expect(html).toContain('href="../"');
	});

	it('sends links to repository files to GitHub', () => {
		const html = markdownPageHtml('[format](docs/card-format.md#story-mapyml)', home);
		expect(html).toContain(
			'href="https://github.com/AgilePainRelief/vision-to-product/blob/main/docs/card-format.md#story-mapyml"'
		);
	});

	it('resolves links to repository files from the folder of the source file', () => {
		const html = markdownPageHtml('[format](vision-format.md) [examples](../examples)', getStarted);
		expect(html).toContain(
			'href="https://github.com/AgilePainRelief/vision-to-product/blob/main/docs/vision-format.md"'
		);
		expect(html).toContain(
			'href="https://github.com/AgilePainRelief/vision-to-product/blob/main/examples"'
		);
	});

	it('loads images from the repository folder', () => {
		const html = markdownPageHtml(
			'[![map](docs/snapshots/story-map.png)](https://visiontoproduct.ca/map/)',
			home
		);
		expect(html).toContain('src="../docs/snapshots/story-map.png"');
		expect(html).toContain('href="map/"');
	});

	it('keeps an HTML image, so it can float as it does on GitHub, and loads it from the repository folder', () => {
		const html = markdownPageHtml(
			'<img src="docs/snapshots/text-to-picture.png" align="right" width="33%" alt="Before and after">',
			home
		);
		expect(html).toContain(
			'<img src="../docs/snapshots/text-to-picture.png" align="right" width="33%" alt="Before and after">'
		);
	});

	it('gives each heading the id GitHub gives it, so anchors work on the site', () => {
		const html = markdownPageHtml('## Strategy: the story map\n\n### 1. Get the skills', home);
		expect(html).toContain('<h2 id="strategy-the-story-map">');
		expect(html).toContain('<h3 id="1-get-the-skills">');
	});

	it('leaves other links and anchors alone', () => {
		const html = markdownPageHtml('[npm](https://www.npmjs.com/) [up](#install)', home);
		expect(html).toContain('href="https://www.npmjs.com/"');
		expect(html).toContain('href="#install"');
	});
});
