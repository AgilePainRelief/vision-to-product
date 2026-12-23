// The tool pages of the demo and the web app. The query in the address picks the page.

import {
	DIAGRAMS_PATH,
	ENGINEERING_PATH,
	LIST_PATH,
	MAP_PATH,
	VISION_PATH
} from '../page/tools.ts';
import {
	type PageHost,
	type Redraw,
	type Site,
	serveFromMemory,
	showBacklogList,
	showDiagrams,
	showEngineeringMap,
	showStoryMap,
	showVisionPage
} from './browserPages.ts';

export const VISION_QUERY = 'vision';

export interface QueryPage {
	path: string;
	query: string;
	show(site: Site): void;
	startScript(): Promise<unknown>;
}

const STORY_MAP: QueryPage = {
	path: MAP_PATH,
	query: '',
	show: showStoryMap,
	startScript: () => import('../map/client/mapClient.ts')
};

const QUERY_PAGES: QueryPage[] = [
	STORY_MAP,
	{
		path: LIST_PATH,
		query: 'backlog',
		show: showBacklogList,
		startScript: () => import('../list/client/listClient.ts')
	},
	{
		path: VISION_PATH,
		query: VISION_QUERY,
		show: showVisionPage,
		startScript: () => import('../vision/client/visionClient.ts')
	},
	{
		path: ENGINEERING_PATH,
		query: 'engineering',
		show: showEngineeringMap,
		startScript: () => import('../engineering/client/engineeringClient.ts')
	},
	{
		path: DIAGRAMS_PATH,
		query: 'diagrams',
		show: showDiagrams,
		startScript: () => import('../diagrams/client/diagramsClient.ts')
	}
];

export const QUERY_HREFS: Record<string, string> = Object.fromEntries(
	QUERY_PAGES.map(({ path, query }) => [path, `?${query}`])
);

export function pageNamed(isAsked: (name: string) => boolean): QueryPage {
	return QUERY_PAGES.find(({ query }) => query && isAsked(query)) ?? STORY_MAP;
}

export function showPageInQuery(site: Site, host: PageHost): Redraw {
	const asked = new URLSearchParams(location.search);
	const page = pageNamed((name) => asked.has(name));
	page.show(site);
	const redraw = serveFromMemory(site, host);
	void page.startScript();
	return redraw;
}
