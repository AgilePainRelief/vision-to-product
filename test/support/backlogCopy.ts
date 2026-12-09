import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BACKLOG_DIR_NAME } from '../../src/backlog/folderNames.ts';

const FIXTURE = resolve(import.meta.dirname, `../fixtures/${BACKLOG_DIR_NAME}`);
const SCRATCH_ROOT = resolve(import.meta.dirname, '../../tmp');

export function copyFixtureBacklog(): { dir: string; remove: () => void } {
	mkdirSync(SCRATCH_ROOT, { recursive: true });
	const dir = join(mkdtempSync(join(SCRATCH_ROOT, `${BACKLOG_DIR_NAME}-`)), BACKLOG_DIR_NAME);
	cpSync(FIXTURE, dir, { recursive: true });
	return { dir, remove: () => rmSync(resolve(dir, '..'), { recursive: true, force: true }) };
}
