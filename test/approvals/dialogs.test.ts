import { render } from 'svelte/server';
import { it } from 'vitest';
import { idOf } from '../../src/backlog/cards.ts';
import { memoryFileStore } from '../../src/backlog/fileStore.ts';
import { BACKLOG_DIR_NAME } from '../../src/backlog/folderNames.ts';
import { readEveryCard } from '../../src/engineering/engineeringCards.ts';
import { editProblems, valuesOf } from '../../src/map/cardEdit.ts';
import { type CardView, cardView } from '../../src/map/cardView.ts';
import CardContent from '../../src/map/client/CardContent.svelte';
import PropertyFields from '../../src/map/client/PropertyFields.svelte';
import TextEditor from '../../src/page/client/TextEditor.svelte';
import { readSettings, toSettings } from '../../src/settings/settings.ts';
import { type TextEdit, sectionProblems } from '../../src/page/textEdit.ts';
import { BOARD_BOXES, boardForEditing } from '../../src/vision/board.ts';
import { expectApproved, frames } from '../support/approve.ts';
import { fragmentText, propertyListText } from '../support/pageText.ts';
import { BOARD_PATH, inBacklog } from '../support/paths.ts';
import { exampleInMemory } from '../support/productInMemory.ts';

const files = memoryFileStore(
	new Map([...exampleInMemory(), [inBacklog('notes.md'), 'A file with no front matter.\n']])
);
const cards = readEveryCard(BACKLOG_DIR_NAME, files);
const settings = toSettings(readSettings(BACKLOG_DIR_NAME, files));

function viewOf(id: string): CardView {
	const card = cards.find(({ path }) => idOf(path) === id);
	if (!card) throw new Error(`No card "${id}"`);
	return cardView(card, cards, settings, files.read(card.path));
}

it('shows a card', async () => {
	const pictures = frames();
	const cardHtml = (id: string) => render(CardContent, { props: { view: viewOf(id) } }).body;
	const propertiesOf = {
		'The properties of a story': 'import-from-a-website',
		'The properties of a finished story': 'add-a-recipe-by-hand',
		'The properties of an improvement that helps a story': 'read-recipe-data'
	};
	for (const [caption, id] of Object.entries(propertiesOf)) {
		pictures.add(caption, propertyListText(cardHtml(id)));
	}
	pictures.add('A card with empty sections', fragmentText(cardHtml('cook')));
	pictures.add('A file with no front matter', fragmentText(cardHtml('notes')));
	await expectApproved(pictures.text(), 'card dialog - read');
});

it('edits a card', async () => {
	const pictures = frames();

	function addForm(caption: string, id: string, typed: { title?: string; card?: string } = {}) {
		const view = viewOf(id);
		if (!view.readable) throw new Error(`Cannot read "${id}"`);
		const fields = render(PropertyFields, {
			props: { properties: view.editable, values: valuesOf(view.editable) }
		});
		const sections = view.sections.map(({ name, text }) => ({
			name,
			text: name === 'Card' ? (typed.card ?? text) : text
		}));
		const editor = render(TextEditor, {
			props: {
				title: typed.title ?? view.title,
				sections,
				problemsOf: editProblems,
				onsave: () => undefined,
				oncancel: () => undefined
			}
		});
		pictures.add(
			caption,
			`${fragmentText(editor.body)}\n\nThe properties, below the title:\n\n${fragmentText(fields.body)}`
		);
	}

	addForm('A story', 'import-from-a-website');
	addForm('An improvement', 'read-recipe-data');
	addForm('A title and a section that break the card format', 'scale-servings', {
		title: 'Scale: servings',
		card: ''
	});
	addForm('A line that would start a new section', 'scale-servings', { card: '## Notes' });
	await expectApproved(pictures.text(), 'card dialog - edit');
});

it('edits an empty vision board', async () => {
	const { title, sections, prompts } = boardForEditing(
		{
			path: BOARD_PATH,
			title: null,
			sections: BOARD_BOXES.map(({ name }) => ({ name, text: '' }))
		},
		''
	);
	const { body } = render(TextEditor, {
		props: {
			title,
			sections,
			problemsOf: (edit: TextEdit) => sectionProblems(edit.sections),
			titleLabel: 'Product name',
			placeholders: prompts,
			onsave: () => undefined,
			oncancel: () => undefined
		}
	});
	await expectApproved(`${fragmentText(body)}\n`, 'vision board dialog - edit');
});
