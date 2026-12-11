// An edit to a title and its sections, as the card and board editors send it.

import type { Section } from '../backlog/cards.ts';

export interface TextEdit {
	before: string;
	title: string;
	sections: Section[];
}

const HEADING_LINE = /^## ./m;

export function sectionProblems(sections: Section[]): string[] {
	return sections
		.filter(({ text }) => HEADING_LINE.test(text))
		.map(
			({ name }) => `${name} has a line that starts with "## ", which would start a new section.`
		);
}
