// An edit to a card's title and sections, and the card format rules it must keep. Format: docs/card-format.md

import { isPlainWords } from '../backlog/plainWords.ts';
import { type TextEdit, sectionProblems } from '../page/textEdit.ts';

export interface CardEdit extends TextEdit {
	card: string;
}

export function editProblems({ title, sections }: Pick<TextEdit, 'title' | 'sections'>): string[] {
	const problems: string[] = [];
	if (!isPlainWords(title)) {
		problems.push('The title must start with a letter or digit, and have no : # or quote marks.');
	}
	const [first] = sections;
	if (first?.name === 'Card' && !first.text.trim()) problems.push('Card must not be empty.');
	return [...problems, ...sectionProblems(sections)];
}
