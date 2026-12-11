// A change the map refuses, with the HTTP status the page receives.

export const CONFLICT = 409;
const BAD_REQUEST = 400;
const SERVER_ERROR = 500;

export class ChangeRefused extends Error {
	readonly status: number;

	constructor(message: string, status = BAD_REQUEST) {
		super(message);
		this.status = status;
	}
}

export function statusOf(error: unknown): number {
	if (error instanceof ChangeRefused) return error.status;
	return error instanceof SyntaxError ? BAD_REQUEST : SERVER_ERROR;
}
