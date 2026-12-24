import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { afterEach, it } from 'vitest';
import { BACKLOG_DIR_NAME, PRODUCT_DIR, VISION_DIR_NAME } from '../../src/files/folderNames.ts';
import { expectApproved, frames } from '../support/approve.ts';
import { EXAMPLES, type ScratchFolder, scratchFolder } from '../support/backlogCopy.ts';

const CLI = resolve(import.meta.dirname, '../../src/cli.ts');

let project: ScratchFolder;
afterEach(() => {
	project.remove();
});

function run(...options: string[]): string {
	const { stdout, stderr, status } = spawnSync(process.execPath, [CLI, ...options], {
		cwd: project.dir,
		encoding: 'utf8'
	});
	const output = `${stdout}${stderr}`.replaceAll(realpathSync(project.dir), '<project>').trimEnd();
	return `$ vision-to-product ${options.join(' ')}\n${output}\n(exit code ${String(status)})`;
}

it('answers each command', async () => {
	project = scratchFolder();
	const pictures = frames();

	pictures.add('Help', run('--help'));
	pictures.add('An unknown command', run('chekc'));
	pictures.add('An unknown option', run('check', '--version'));
	pictures.add('An option with no value', run('check', '--dir'));
	pictures.add('No product folder', run('check'));

	mkdirSync(join(project.dir, 'docs', BACKLOG_DIR_NAME), { recursive: true });
	pictures.add('A project with the old folders', run('check'));

	cpSync(EXAMPLES, join(project.dir, PRODUCT_DIR), { recursive: true });
	pictures.add('A product that follows the rules', run('check'));
	pictures.add('A folder that --dir names', run('check', '--dir', 'recipes'));

	const inProduct = (...path: string[]) => join(project.dir, PRODUCT_DIR, ...path);
	writeFileSync(inProduct(BACKLOG_DIR_NAME, 'print.md'), 'Print a recipe.\n');
	writeFileSync(inProduct(VISION_DIR_NAME, 'product-box.md'), '![The box](box.png)\n');
	pictures.add('A product with problems', run('check'));

	await expectApproved(pictures.text(), 'command line');
});
