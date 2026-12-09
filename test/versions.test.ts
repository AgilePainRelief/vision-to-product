import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

const REPO = resolve(import.meta.dirname, '..');

function manifestVersion(path: string): unknown {
	const manifest = JSON.parse(readFileSync(resolve(REPO, path), 'utf8')) as { version?: unknown };
	return manifest.version;
}

it('the Claude plugin has the package version', () => {
	expect(manifestVersion('.claude-plugin/plugin.json')).toBe(manifestVersion('package.json'));
});
