// Plain words only, so Obsidian's YAML writer and Prettier cannot disagree on quoting.
const PLAIN_WORDS = /^[A-Za-z0-9][^:#"'`\r\n]*$/;

export function isPlainWords(value: unknown): boolean {
	return typeof value === 'string' && PLAIN_WORDS.test(value);
}
