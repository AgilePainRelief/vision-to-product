import { type PreviewServer, preview } from 'vite';

export function startBuiltSite(): Promise<PreviewServer> {
	return preview({
		configFile: 'vite.web.config.ts',
		preview: { port: 0, open: false },
		logLevel: 'error'
	});
}

export function addressOn(site: PreviewServer, path: string): string {
	return `${site.resolvedUrls?.local[0] ?? ''}${path}`;
}
