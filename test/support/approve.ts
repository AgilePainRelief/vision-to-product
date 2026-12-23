import { resolve } from 'node:path';
import { expect } from 'vitest';

const APPROVED = resolve(import.meta.dirname, '../approvals/approved');

export function frames() {
	const drawn: string[] = [];
	return {
		add: (caption: string, text: string) => void drawn.push(`===== ${caption} =====\n\n${text}`),
		text: () => `${drawn.join('\n\n\n')}\n`
	};
}

export async function expectApproved(text: string, name: string): Promise<void> {
	await expect(text.replace(/ +$/gm, '')).toMatchFileSnapshot(resolve(APPROVED, `${name}.txt`));
}
