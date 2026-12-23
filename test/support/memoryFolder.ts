import type { FileHandle, FolderEntry, FolderHandle } from '../../src/backlog/folderFileStore.ts';

export interface MemoryFolder extends FolderHandle {
	files: Map<string, string>;
	failWrites: boolean;
	lastModified: number;
}

function notFound(name: string): Error {
	return new DOMException(`"${name}" not found`, 'NotFoundError');
}

function folderAt(root: MemoryFolder, dir: string): FolderHandle {
	const prefix = dir === '' ? '' : `${dir}/`;
	const childPaths = () =>
		[...root.files.keys()]
			.filter((path) => path.startsWith(prefix))
			.map((path) => path.slice(prefix.length));
	const hasDir = (name: string) => childPaths().some((path) => path.startsWith(`${name}/`));
	return {
		async *values(): AsyncIterable<FolderEntry> {
			const seen = new Set<string>();
			for (const path of childPaths()) {
				const [name = '', ...rest] = path.split('/');
				if (seen.has(name)) continue;
				seen.add(name);
				yield { kind: rest.length > 0 ? 'directory' : 'file', name };
			}
		},
		async getDirectoryHandle(name, options) {
			if (!hasDir(name) && !options?.create) throw notFound(name);
			return folderAt(root, `${prefix}${name}`);
		},
		async getFileHandle(name, options): Promise<FileHandle> {
			const path = `${prefix}${name}`;
			if (!root.files.has(path) && !options?.create) throw notFound(name);
			return {
				getFile: async () => ({
					lastModified: root.lastModified,
					text: async () => root.files.get(path) ?? ''
				}),
				async createWritable() {
					let written = '';
					return {
						write: async (text: string) => void (written += text),
						async close() {
							if (root.failWrites) throw new Error(`Cannot write "${path}"`);
							root.files.set(path, written);
						}
					};
				}
			};
		},
		async removeEntry(name) {
			if (!root.files.delete(`${prefix}${name}`)) throw notFound(name);
		}
	};
}

export function memoryFolder(files: Record<string, string>): MemoryFolder {
	const root = {
		files: new Map(Object.entries(files)),
		failWrites: false,
		lastModified: 1
	} as MemoryFolder;
	return Object.assign(root, folderAt(root, ''));
}
