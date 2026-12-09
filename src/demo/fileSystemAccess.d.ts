// The parts of the File System Access API that only Chrome and Edge ship, so TypeScript's DOM types leave them out.

interface FileSystemHandlePermissionDescriptor {
	mode: 'read' | 'readwrite';
}

interface FileSystemHandle {
	queryPermission(descriptor: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
	requestPermission(descriptor: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
}

interface Window {
	showDirectoryPicker?(options?: {
		id?: string;
		mode?: 'read' | 'readwrite';
	}): Promise<FileSystemDirectoryHandle>;
}
