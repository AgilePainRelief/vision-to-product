// An edit to a title and its sections, as the card and board editors send it.

import { SECTION_MARK, type Section, hasSectionHeading } from '../markdown/sections.ts';

export interface TextEdit {
	before: string;
	title: string;
	sections: Section[];
}

export function sectionProblems(sections: Section[]): string[] {
	return sections
		.filter(({ text }) => hasSectionHeading(text))
		.map(
			({ name }) =>
				`${name} has a line that starts with "${SECTION_MARK}", which would start a new section.`
		);
}
