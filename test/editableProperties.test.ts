import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { Card } from '../src/cards/cards.ts';
import { valuesOf } from '../src/cardPages/cardEdit.ts';
import PropertyFields from '../src/cardPages/client/PropertyFields.svelte';
import { editableProperties, planPropertyEdit } from '../src/cardPages/editableProperties.ts';
import { card, email, settings, signUp } from './support/cardViews.ts';

const improvement = card('split-the-gateway', {
	title: 'Split the gateway',
	type: 'improvement',
	parent: '[[payments]]',
	rank: 10
});
const cards = [signUp, email, improvement];

function namesFor(shown: Card): string[] {
	return editableProperties(shown, cards, settings).map(({ name }) => name);
}

describe('editableProperties', () => {
	it('offers the properties that dragging does not set', () => {
		expect(namesFor(email)).toEqual(['status', 'due_date', 'done']);
	});

	it('offers an improvement the stories it can help', () => {
		expect(namesFor(improvement)).toEqual(['status', 'due_date', 'story', 'done']);
		const story = editableProperties(improvement, cards, settings)[2];
		expect(story?.choices).toEqual([{ value: 'sign-up-with-email', label: 'Sign up with email' }]);
	});

	it('keeps a status that the settings no longer list as a choice', () => {
		const old = card('old', { title: 'Old', rank: 10, status: 'someday' });
		const [status] = editableProperties(old, cards, settings);
		expect(status?.choices?.map(({ value }) => value)).toEqual(['blocked', 'someday']);
	});
});

describe('planPropertyEdit', () => {
	it('changes nothing when no value changed', () => {
		const values = valuesOf(editableProperties(email, cards, settings));
		expect(planPropertyEdit(email, cards, settings, values)).toEqual({ changes: {}, problems: [] });
	});

	it('links and unlinks a story', () => {
		const link = { story: 'sign-up-with-email' };
		expect(planPropertyEdit(improvement, cards, settings, link).changes).toEqual(link);
		const linked = card('linked', { type: 'improvement', story: '[[sign-up-with-email]]' });
		expect(planPropertyEdit(linked, cards, settings, { story: '' }).changes).toEqual({
			story: null
		});
	});
});

describe('PropertyFields', () => {
	it('shows a list for the status and a date box for the due date', () => {
		const properties = editableProperties(email, cards, settings);
		const { body } = render(PropertyFields, {
			props: { properties, values: { ...valuesOf(properties), due_date: '2027-01-15' } }
		});
		expect(body).toMatch(/Status\s*(?:<!--.*?-->)*\s*<select/);
		expect(body).toContain(
			'<input class="field-input property-input" type="date" value="2027-01-15"/>'
		);
	});
});
