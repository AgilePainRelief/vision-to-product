// Reads the diagram files in the product folder. Format: docs/card-format.md#the-diagrams-folder

import { withoutFrontMatter } from '../backlog/cards.ts';
import { type FileStore, folderBeside, joinPath, visibleFilesUnder } from '../backlog/fileStore.ts';
import { DIAGRAMS_DIR_NAME } from '../backlog/folderNames.ts';

const MARKDOWN_TYPE = '.md';
const MERMAID_TYPE = '.mmd';
const IMAGE_TYPES = ['.svg', '.png'];

export type Diagram =
	| { kind: 'markdown' | 'mermaid'; name: string; text: string }
	| { kind: 'image'; name: string; href: string };

export function diagramsDirOf(backlogDir: string): string {
	return folderBeside(backlogDir, DIAGRAMS_DIR_NAME);
}

function hasType(name: string, types: string[]): boolean {
	return types.some((type) => name.toLowerCase().endsWith(type));
}

export function isDiagramImage(name: string): boolean {
	return hasType(name, IMAGE_TYPES);
}

export function diagramImagesUnder(diagramsDir: string, files: FileStore): string[] {
	return visibleFilesUnder(diagramsDir, files).filter(isDiagramImage);
}

export function readDiagrams(
	diagramsDir: string,
	files: FileStore,
	imageHref: (name: string) => string
): Diagram[] {
	return visibleFilesUnder(diagramsDir, files)
		.filter((name) => hasType(name, [MARKDOWN_TYPE, MERMAID_TYPE, ...IMAGE_TYPES]))
		.map((name) => {
			if (isDiagramImage(name)) return { kind: 'image', name, href: imageHref(name) };
			const text = files.read(joinPath(diagramsDir, name));
			// The front matter of a Mermaid file is Mermaid's own settings, so it stays.
			if (hasType(name, [MERMAID_TYPE])) return { kind: 'mermaid', name, text };
			return { kind: 'markdown', name, text: withoutFrontMatter(text) };
		});
}
