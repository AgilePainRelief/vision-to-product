// A change the map refuses, with the HTTP status the page receives.

import { BAD_REQUEST, SERVER_ERROR } from './httpStatus.ts';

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
