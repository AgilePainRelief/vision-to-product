// The front matter of a Markdown file: YAML between two `---` lines at the top.

import { parse } from 'yaml';

const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;

export interface FrontMatterAndBody {
	frontMatter: string;
	body: string;
}

export function splitFrontMatter(text: string): FrontMatterAndBody | null {
	const match = FRONT_MATTER.exec(text);
	return match ? { frontMatter: match[1] ?? '', body: match[2] ?? '' } : null;
}

export function withFrontMatter(frontMatter: string, body: string): string {
	return `---\n${frontMatter}\n---\n${body}`;
}

export function withoutFrontMatter(text: string): string {
	return splitFrontMatter(text)?.body ?? text;
}

export function parseYaml(text: string): unknown {
	return parse(text);
}

export type PropertyValue = string | number | null;

function propertyLine(key: string, value: string | number): string {
	return `${key}: ${value}`;
}

export function propertyLines(properties: Record<string, string | number>): string {
	return Object.entries(properties)
		.map(([key, value]) => propertyLine(key, value))
		.join('\n');
}

/** Sets one property, or removes it when the value is null. A new line goes where `order` puts it. */
export function withProperty(
	frontMatter: string,
	key: string,
	value: PropertyValue,
	order: readonly string[]
): string {
	const line = new RegExp(`^${key}:.*$`, 'm');
	if (line.test(frontMatter)) {
		return value === null
			? frontMatter.replace(new RegExp(`^${key}:.*\\n?`, 'm'), '').replace(/\n$/, '')
			: frontMatter.replace(line, () => propertyLine(key, value));
	}
	if (value === null) return frontMatter;
	const lines = frontMatter.split('\n');
	const earlierKeys = order.slice(0, order.indexOf(key));
	const after = lines.findLastIndex((text) =>
		earlierKeys.some((earlier) => text.startsWith(`${earlier}:`))
	);
	lines.splice(after + 1, 0, propertyLine(key, value));
	return lines.join('\n');
}
