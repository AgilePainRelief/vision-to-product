import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = resolve(import.meta.dirname, 'demo');

export default defineConfig({
	root,
	base: './',
	build: {
		outDir: resolve(import.meta.dirname, 'site'),
		emptyOutDir: true,
		rolldownOptions: {
			input: {
				demo: resolve(root, 'index.html'),
				vision: resolve(root, 'vision/index.html'),
				map: resolve(root, 'map/index.html')
			}
		}
	}
});
