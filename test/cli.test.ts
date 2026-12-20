import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BACKLOG_DIR_NAME } from '../src/backlog/folderNames.ts';
import { EXAMPLES } from './support/backlogCopy.ts';

const CLI = resolve(import.meta.dirname, '../src/cli.ts');
const FIXTURE_PRODUCT = resolve(import.meta.dirname, 'fixtures');

function check(dir: string) {
	return spawnSync(process.execPath, [CLI, 'check', '--dir', dir], { encoding: 'utf8' });
}

describe('vision-to-product check --dir', () => {
	it('reads the product folder it names', () => {
		const run = check(FIXTURE_PRODUCT);
		expect(run.stdout).toContain('Backlog: 9 cards follow the rules.');
		expect(run.stdout).not.toContain('Engineering:');
		expect(run.status).toBe(0);
	});

	it('counts the cards of the engineering folder', () => {
		const run = check(EXAMPLES);
		expect(run.stdout).toContain('Engineering: 9 cards follow the rules.');
		expect(run.status).toBe(0);
	});

	it('gives the full path of a folder that holds no backlog or vision folder', () => {
		const backlogFolder = resolve(FIXTURE_PRODUCT, BACKLOG_DIR_NAME);
		const run = check(backlogFolder);
		expect(run.stderr).toContain(`Found no backlog or vision folder in ${backlogFolder}.`);
		expect(run.status).toBe(1);
	});
});
