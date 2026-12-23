import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { EXAMPLES, FIXTURES } from './backlogCopy.ts';

const TEXT_FILE = /\.(md|yml)$/;

function productInMemory(productDir: string): Map<string, string> {
	const names = readdirSync(productDir, { recursive: true, encoding: 'utf8' });
	return new Map(
		names
			.filter((name) => TEXT_FILE.test(name))
			.map((name) => [name, readFileSync(resolve(productDir, name), 'utf8')])
	);
}

export const fixtureInMemory = () => productInMemory(FIXTURES);
export const exampleInMemory = () => productInMemory(EXAMPLES);
