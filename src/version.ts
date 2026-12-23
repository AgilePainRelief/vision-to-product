import { readFileSync } from 'node:fs';

const packageFile = new URL('../package.json', import.meta.url);

const packageJson = JSON.parse(readFileSync(packageFile, 'utf8')) as { version: string };

export const VERSION = packageJson.version;
