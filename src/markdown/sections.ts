// The title line and the sections of a Markdown file: a `# ` line and `## ` headings.

export const SECTION_MARK = '## ';
const TITLE_MARK = '# ';
const SECTION_HEADING = /^## (.+)$/gm;
const TITLE_HEADING = /^# (.+)$/m;
const TITLE_LINE = /^# .+\n*/m;

export interface Section {
	name: string;
	text: string;
}

export function sectionHeading(name: string): string {
	return `${SECTION_MARK}${name}`;
}

export function titleHeading(title: string): string {
	return `${TITLE_MARK}${title}`;
}

export function hasSectionHeading(text: string): boolean {
	return text.search(SECTION_HEADING) !== -1;
}

export function beforeSections(text: string): string {
	const firstSection = text.search(SECTION_HEADING);
	return firstSection === -1 ? text : text.slice(0, firstSection);
}

export function titleLineOf(text: string): string | null {
	return TITLE_HEADING.exec(text)?.[1]?.trim() ?? null;
}

export function withTitleLine(text: string, title: string): string {
	const trimmed = title.trim();
	if (trimmed === (titleLineOf(text) ?? '')) return text;
	if (!trimmed) return text.replace(TITLE_LINE, '');
	if (TITLE_HEADING.test(text)) return text.replace(TITLE_HEADING, () => titleHeading(trimmed));
	return `${titleHeading(trimmed)}\n\n${text}`;
}

export function splitSections(body: string): Section[] {
	const headings = [...body.matchAll(SECTION_HEADING)];
	return headings.map((heading, position) => {
		const start = heading.index + heading[0].length;
		const end = headings[position + 1]?.index ?? body.length;
		return { name: (heading[1] ?? '').trim(), text: body.slice(start, end).trim() };
	});
}

function sectionBody(text: string, isLast: boolean): string {
	const trimmed = text.trim();
	const gap = isLast ? '\n' : '\n\n';
	return trimmed ? `\n\n${trimmed}${gap}` : gap;
}

// Changes only the sections whose text changed, so the rest stays byte for byte.
export function withSectionTexts(body: string, sections: Section[]): string {
	const headings = [...body.matchAll(SECTION_HEADING)];
	let written = '';
	let copiedTo = 0;
	headings.forEach((heading, position) => {
		const start = heading.index + heading[0].length;
		const end = headings[position + 1]?.index ?? body.length;
		const text = sections[position]?.text ?? '';
		if (body.slice(start, end).trim() === text.trim()) return;
		written += body.slice(copiedTo, start) + sectionBody(text, position === headings.length - 1);
		copiedTo = end;
	});
	return written + body.slice(copiedTo);
}

/** The title line and one heading per name, as a new file starts. */
export function headingsText(names: readonly string[], title?: string): string {
	const headings = names.map(sectionHeading);
	const lines = title === undefined ? headings : [titleHeading(title), ...headings];
	return `${lines.join('\n\n')}\n`;
}
