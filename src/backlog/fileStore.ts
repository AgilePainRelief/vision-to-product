// Where cards are read from and written to: the disk for the CLI, memory or a chosen folder in the browser.

export interface FileStore {
	exists(path: string): boolean;
	read(path: string): string;
	write(path: string, text: string): void;
	remove(path: string): void;
	/** Every file under dir, at any depth, as a path relative to dir. */
	listFilesUnder(dir: string): string[];
	/** Where the user finds path: the full path on disk, or the path from the folder they selected. */
	locate(path: string): string;
}

export interface FileChange {
	path: string;
	before: string | null;
	after: string;
}

export function joinPath(dir: string, name: string): string {
	return `${dir.replace(/[\\/]+$/, '')}/${name}`;
}

export function fileName(path: string): string {
	return path.split(/[\\/]/).pop() ?? path;
}

export function folderOf(path: string): string {
	return path.slice(0, Math.max(path.length - fileName(path).length - 1, 0));
}

export function folderBeside(dir: string, name: string): string {
	return dir.replace(/[\\/]+$/, '').replace(/[^\\/]*$/, name);
}

/** The files under dir as paths relative to it, without hidden files or the files in hidden folders. */
export function visibleFilesUnder(dir: string, files: FileStore): string[] {
	if (!files.exists(dir)) return [];
	return files
		.listFilesUnder(dir)
		.filter((path) => !path.split('/').some((part) => part.startsWith('.')))
		.sort();
}

export function memoryFileStore(files: Map<string, string>): FileStore {
	return {
		exists: (path) =>
			files.has(path) || [...files.keys()].some((file) => file.startsWith(`${path}/`)),
		read(path) {
			const text = files.get(path);
			if (text === undefined) throw new Error(`No file "${path}"`);
			return text;
		},
		write: (path, text) => void files.set(path, text),
		remove: (path) => void files.delete(path),
		listFilesUnder: (dir) =>
			[...files.keys()]
				.filter((path) => path.startsWith(`${dir}/`))
				.map((path) => path.slice(dir.length + 1)),
		locate: (path) => path
	};
}
