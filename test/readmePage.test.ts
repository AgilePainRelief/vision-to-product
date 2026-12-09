import { describe, expect, it } from 'vitest';
import { readmeHtml } from '../src/site/readmePage.ts';

const options = {
	siteUrl: 'https://visiontoproduct.ca/',
	repositoryUrl: 'https://github.com/AgilePainRelief/vision-to-product',
	assetPrefix: '../'
};

describe('readmeHtml', () => {
	it('makes links to the site relative', () => {
		const html = readmeHtml(
			'[map](https://visiontoproduct.ca/map/) [home](https://visiontoproduct.ca/)',
			options
		);
		expect(html).toContain('href="map/"');
		expect(html).toContain('href="./"');
	});

	it('sends links to repository files to GitHub', () => {
		const html = readmeHtml('[format](docs/card-format.md#story-mapyml)', options);
		expect(html).toContain(
			'href="https://github.com/AgilePainRelief/vision-to-product/blob/main/docs/card-format.md#story-mapyml"'
		);
	});

	it('loads images from the repository folder', () => {
		const html = readmeHtml(
			'[![map](docs/snapshots/story-map.png)](https://visiontoproduct.ca/map/)',
			options
		);
		expect(html).toContain('src="../docs/snapshots/story-map.png"');
		expect(html).toContain('href="map/"');
	});

	it('leaves other links and anchors alone', () => {
		const html = readmeHtml('[npm](https://www.npmjs.com/) [up](#install)', options);
		expect(html).toContain('href="https://www.npmjs.com/"');
		expect(html).toContain('href="#install"');
	});
});
