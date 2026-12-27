// Reads the files and the images of the product folder the web app has open.

import { isDiagramImage } from '../diagrams/diagrams.ts';
import { joinPath, visibleFilesUnder } from '../files/fileStore.ts';
import { type FolderFileStore, readFolder } from '../files/folderFileStore.ts';
import { SETTINGS_FILE } from '../settings/settings.ts';
import { isPhotoName } from '../vision/productBox.ts';
import { BACKLOG_DIR, DIAGRAMS_DIR, ENGINEERING_DIR, VISION_DIR } from './browserPages.ts';

export const PRODUCT_PARTS = [BACKLOG_DIR, ENGINEERING_DIR, VISION_DIR, SETTINGS_FILE];

const isImage = (name: string) => isPhotoName(name) || isDiagramImage(name);

// A diagrams folder alone does not mark a product folder: many projects have one, for example in docs.
export const readProduct = (product: FileSystemDirectoryHandle) =>
	readFolder(product, [...PRODUCT_PARTS, DIAGRAMS_DIR], isImage);

async function fileAt(folder: FileSystemDirectoryHandle, path: string): Promise<File> {
	const [name = '', ...rest] = path.split('/');
	if (rest.length > 0) return fileAt(await folder.getDirectoryHandle(name), rest.join('/'));
	return (await folder.getFileHandle(name)).getFile();
}

export function imageReader(
	product: FileSystemDirectoryHandle,
	store: FolderFileStore
): () => Promise<Record<string, string>> {
	const known = new Map<string, { changed: string; url: string }>();
	const urlOf = async (path: string): Promise<string> => {
		const changed = store.read(path);
		const image = known.get(path);
		if (image?.changed === changed) return image.url;
		const url = URL.createObjectURL(await fileAt(product, path));
		known.set(path, { changed, url });
		return url;
	};
	return async () => {
		const paths = [VISION_DIR, DIAGRAMS_DIR].flatMap((dir) =>
			visibleFilesUnder(dir, store)
				.filter(isImage)
				.map((name) => joinPath(dir, name))
		);
		const entries = paths.map(async (path) => [path, await urlOf(path)] as const);
		return Object.fromEntries(await Promise.all(entries));
	};
}
