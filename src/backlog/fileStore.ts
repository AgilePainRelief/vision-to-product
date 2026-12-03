// Where cards are read from and written to: the disk for the CLI, memory for the browser demo.

export interface FileStore {
	exists(path: string): boolean;
	read(path: string): string;
	write(path: string, text: string): void;
	listFiles(dir: string): string[];
}

export function joinPath(dir: string, name: string): string {
	return `${dir.replace(/[\\/]+$/, '')}/${name}`;
}

export function fileName(path: string): string {
	return path.split(/[\\/]/).pop() ?? path;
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
		listFiles: (dir) =>
			[...files.keys()]
				.filter((path) => path.startsWith(`${dir}/`) && !path.slice(dir.length + 1).includes('/'))
				.map(fileName)
	};
}
