// Tests and reads one value of a card against the card format. Format: docs/card-format.md

import { ISO_DATE, LINK, PLAIN_WORDS, SLUG } from './cardFormat.ts';

export function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isDate(value: unknown): boolean {
	if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
	const date = new Date(`${value}T00:00:00Z`);
	return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function isSlug(value: string | null): value is string {
	return value !== null && SLUG.test(value);
}

// Plain words only, so Obsidian's YAML writer and Prettier cannot disagree on quoting.
export function isPlainWords(value: unknown): boolean {
	return typeof value === 'string' && PLAIN_WORDS.test(value);
}

export function typeOf(frontMatter: Record<string, unknown>): string {
	const { type } = frontMatter;
	return typeof type === 'string' ? type : 'story';
}

export function linkTarget(value: unknown): string | null {
	return typeof value === 'string' ? (LINK.exec(value)?.[1] ?? null) : null;
}

export function linkTo(id: string): string {
	return `"[[${id}]]"`;
}

export function textOrNull(value: unknown): string | null {
	if (value === undefined || value === null) return null;
	if (typeof value === 'string') return value;
	if (typeof value === 'number' || typeof value === 'boolean') return String(value);
	return JSON.stringify(value);
}
