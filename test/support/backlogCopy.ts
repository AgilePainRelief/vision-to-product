import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const FIXTURE = resolve(import.meta.dirname, '../fixtures/backlog');
const SCRATCH_ROOT = resolve(import.meta.dirname, '../../tmp');

export function copyFixtureBacklog(): { dir: string; remove: () => void } {
	mkdirSync(SCRATCH_ROOT, { recursive: true });
	const dir = join(mkdtempSync(join(SCRATCH_ROOT, 'backlog-')), 'backlog');
	cpSync(FIXTURE, dir, { recursive: true });
	return { dir, remove: () => rmSync(resolve(dir, '..'), { recursive: true, force: true }) };
}
