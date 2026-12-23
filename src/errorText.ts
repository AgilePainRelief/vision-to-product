// The text of a caught error. The browser scripts use it, so it imports nothing from Node.

export function errorText(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}
