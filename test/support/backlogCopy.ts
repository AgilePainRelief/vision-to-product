import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BACKLOG_DIR_NAME } from '../../src/backlog/folderNames.ts';
import { SETTINGS_FILE } from '../../src/settings/settings.ts';

const FIXTURES = resolve(import.meta.dirname, '../fixtures');
const SCRATCH_ROOT = resolve(import.meta.dirname, '../../tmp');

export function copyFixtureBacklog(): { dir: string; remove: () => void } {
	mkdirSync(SCRATCH_ROOT, { recursive: true });
	const dir = join(mkdtempSync(join(SCRATCH_ROOT, `${BACKLOG_DIR_NAME}-`)), BACKLOG_DIR_NAME);
	cpSync(join(FIXTURES, BACKLOG_DIR_NAME), dir, { recursive: true });
	cpSync(join(FIXTURES, SETTINGS_FILE), join(dir, '..', SETTINGS_FILE));
	return { dir, remove: () => rmSync(resolve(dir, '..'), { recursive: true, force: true }) };
}
