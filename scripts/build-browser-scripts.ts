// Bundles each browser script into one self-contained file, where the map server reads it.
import { basename } from 'node:path';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { build } from 'vite';

const BROWSER_SCRIPTS = [
	{ entry: 'src/map/client/mapClient.ts', outDir: 'dist/map/client' },
	{ entry: 'src/page/client/sidebar.ts', outDir: 'dist/page/client' },
	{ entry: 'src/vision/client/visionClient.ts', outDir: 'dist/vision/client' },
	{ entry: 'src/engineering/client/engineeringClient.ts', outDir: 'dist/engineering/client' }
];

for (const { entry, outDir } of BROWSER_SCRIPTS) {
	await build({
		configFile: false,
		publicDir: false,
		logLevel: 'warn',
		plugins: [svelte()],
		build: {
			outDir,
			emptyOutDir: false,
			lib: { entry, formats: ['es'], fileName: () => `${basename(entry, '.ts')}.js` }
		}
	});
}
