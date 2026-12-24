import { findCard, withProperties, withTitleAndSections } from '../cards/cards.ts';
import type { Section } from '../markdown/sections.ts';
import { readEveryCard } from '../engineering/engineeringCards.ts';
import { isRecord } from '../cards/cardValues.ts';
import type { FileChange, FileStore } from '../files/fileStore.ts';
import type { ProductFolders } from '../files/productFolders.ts';
import { type TextEdit, sectionProblems } from '../page/textEdit.ts';
import { readSettings, toSettings } from '../settings/settings.ts';
import { readBoard, withBoardText } from '../vision/board.ts';
import { type CardEdit, editProblems } from './cardEdit.ts';
import { ChangeRefused } from '../page/changeRefused.ts';
import { type PropertyValues, planPropertyEdit } from './editableProperties.ts';
import { CONFLICT, NOT_FOUND } from '../page/httpStatus.ts';

export const BOARD_TITLE = 'the vision board';

export interface Edited {
	title: string;
	changes: FileChange[];
}

function isSection(value: unknown): value is Section {
	if (!isRecord(value)) return false;
	const { name, text } = value;
	return typeof name === 'string' && typeof text === 'string';
}

function isPropertyValues(value: unknown): value is PropertyValues {
	return isRecord(value) && Object.values(value).every((text) => typeof text === 'string');
}

function editFields(body: unknown): Record<string, unknown> {
	if (!isRecord(body)) throw new ChangeRefused('An edit must be an object');
	return body;
}

function parseTextEdit(body: unknown): TextEdit {
	const { before, title, sections } = editFields(body);
	const isEdit =
		typeof before === 'string' &&
		typeof title === 'string' &&
		Array.isArray(sections) &&
		sections.every(isSection);
	if (!isEdit) throw new ChangeRefused('An edit needs the text before, a title and sections');
	return { before, title: title.trim(), sections };
}

export function parseCardEdit(body: unknown): CardEdit {
	const edit = parseTextEdit(body);
	const { card, properties = {} } = editFields(body);
	if (typeof card !== 'string') throw new ChangeRefused('An edit to a card needs the card');
	if (!isPropertyValues(properties)) {
		throw new ChangeRefused('Each property in an edit must be text');
	}
	return { ...edit, card, properties };
}

function writeEdit(
	files: FileStore,
	path: string,
	edit: TextEdit,
	problems: string[],
	sectionsNow: Section[],
	withEdit: (text: string) => string
): FileChange[] {
	const before = files.read(path);
	if (before !== edit.before)
		throw new ChangeRefused('The file changed after you opened it', CONFLICT);
	if (problems.length > 0) throw new ChangeRefused(problems.join(' '));
	const sectionNames = (sections: Section[]) => sections.map(({ name }) => name).join('\n');
	if (sectionNames(edit.sections) !== sectionNames(sectionsNow)) {
		throw new ChangeRefused('An edit keeps the sections the file has');
	}
	const after = withEdit(before);
	if (after === before) return [];
	files.write(path, after);
	return [{ path, before, after }];
}

export function applyCardEdit(product: ProductFolders, files: FileStore, body: unknown): Edited {
	const edit = parseCardEdit(body);
	const cards = readEveryCard(product, files);
	const card = findCard(cards, edit.card);
	if (!card) throw new ChangeRefused(`No card "${edit.card}"`, NOT_FOUND);
	const settings = toSettings(readSettings(product, files));
	const propertyEdit = planPropertyEdit(card, cards, settings, edit.properties);
	const problems = [...editProblems(edit), ...propertyEdit.problems];
	const changes = writeEdit(files, card.path, edit, problems, card.sections, (text) =>
		withProperties(withTitleAndSections(text, edit.title, edit.sections), propertyEdit.changes)
	);
	return { title: edit.title, changes };
}

export function applyBoardEdit(visionDir: string, files: FileStore, body: unknown): Edited {
	const edit = parseTextEdit(body);
	const board = readBoard(visionDir, files);
	if (!board) throw new ChangeRefused('There is no vision board', NOT_FOUND);
	const problems = sectionProblems(edit.sections);
	const changes = writeEdit(files, board.path, edit, problems, board.sections, (text) =>
		withBoardText(text, edit.title, edit.sections)
	);
	return { title: BOARD_TITLE, changes };
}
