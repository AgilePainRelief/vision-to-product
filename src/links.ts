// Web addresses that the pages and the CLI link to.

export const VISION_TO_PRODUCT = 'https://visiontoproduct.ca/';
export const GET_STARTED = `${VISION_TO_PRODUCT}get-started/`;
export const GET_HELP = 'https://github.com/AgilePainRelief/vision-to-product/issues/new/choose';
export function helpLinkFor(version: string): string {
	return `${GET_HELP}?${new URLSearchParams({ version: `v${version}` }).toString()}`;
}
export const AGILE_PAIN_RELIEF = 'https://agilepainrelief.com';
export const PATTON_STORY_MAP = 'https://www.jpattonassociates.com/the-new-backlog/';
export const SCRUM_GUIDE = 'https://scrumguides.org/';
export const HURRICANE_MAP = 'https://www.qwan.eu/2022/03/29/product-hurricane-map.html';
export const ENGINEERING_FOLDER_FORMAT =
	'https://github.com/AgilePainRelief/vision-to-product/blob/main/docs/card-format.md#the-engineering-folder';
export const PICHLER_BOARD = 'https://www.romanpichler.com/blog/the-product-vision-board/';
export const CC_BY_SA_4 = 'https://creativecommons.org/licenses/by-sa/4.0/';
export const INNOVATION_GAMES = 'https://www.innovationgames.com/resources/innovation-games-book/';
export const MERMAID = 'https://mermaid.js.org/';
export const BRAVE_FOLDER_ACCESS_FLAG = 'brave://flags/#file-system-access-api';

export const MAP_SERVER_HOST = '127.0.0.1';
export const MAP_SERVER_PORT = 5180;
export const MAP_SERVER_URL = `http://${MAP_SERVER_HOST}:${MAP_SERVER_PORT}`;
