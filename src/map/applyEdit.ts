import { type Section, idOf, readCards, withTitleAndSections } from '../backlog/cards.ts';
import type { FileChange, FileStore } from '../backlog/fileStore.ts';
import { type CardEdit, editProblems } from './cardEdit.ts';
import { CONFLICT, ChangeRefused } from './changeRefused.ts';

const NOT_FOUND = 404;

function isSection(value: unknown): value is Section {
	if (typeof value !== 'object' || value === null) return false;
	const { name, text } = value as Record<string, unknown>;
	return typeof name === 'string' && typeof text === 'string';
}

export function parseEdit(body: unknown): CardEdit {
	if (typeof body !== 'object' || body === null)
		throw new ChangeRefused('An edit must be an object');
	const { card, before, title, sections } = body as Record<string, unknown>;
	const isEdit =
		typeof card === 'string' &&
		typeof before === 'string' &&
		typeof title === 'string' &&
		Array.isArray(sections) &&
		sections.every(isSection);
	if (!isEdit)
		throw new ChangeRefused('An edit needs a card, its text before, a title and sections');
	return { card, before, title: title.trim(), sections };
}

export function applyEdit(
	backlogDir: string,
	files: FileStore,
	body: unknown
): { title: string; changes: FileChange[] } {
	const edit = parseEdit(body);
	const card = readCards(backlogDir, files).find((candidate) => idOf(candidate.path) === edit.card);
	if (!card) throw new ChangeRefused(`No card "${edit.card}"`, NOT_FOUND);
	const before = files.read(card.path);
	if (before !== edit.before)
		throw new ChangeRefused('This card changed after you opened it', CONFLICT);
	const problems = editProblems(edit);
	if (problems.length > 0) throw new ChangeRefused(problems.join(' '));
	const sectionNames = (sections: Section[]) => sections.map(({ name }) => name).join('\n');
	if (sectionNames(edit.sections) !== sectionNames(card.sections)) {
		throw new ChangeRefused('An edit keeps the sections the card has');
	}
	const after = withTitleAndSections(before, edit.title, edit.sections);
	if (after === before) return { title: edit.title, changes: [] };
	files.write(card.path, after);
	return { title: edit.title, changes: [{ path: card.path, before, after }] };
}
