// An edit to a card's title and sections, and the card format rules it must keep. Format: docs/card-format.md

import type { Section } from '../backlog/cards.ts';
import { isPlainWords } from '../backlog/plainWords.ts';

export interface CardEdit {
	card: string;
	before: string;
	title: string;
	sections: Section[];
}

export function editProblems({ title, sections }: Pick<CardEdit, 'title' | 'sections'>): string[] {
	const problems: string[] = [];
	if (!isPlainWords(title)) {
		problems.push('The title must start with a letter or digit, and have no : # or quote marks.');
	}
	const [first] = sections;
	if (first?.name === 'Card' && !first.text.trim()) problems.push('Card must not be empty.');
	return problems;
}
