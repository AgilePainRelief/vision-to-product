import { describe, expect, it } from 'vitest';
import type { Card } from '../src/backlog/cards.ts';
import type { ReadableCardView } from '../src/map/cardView.ts';
import { cardView } from '../src/map/cardView.ts';
import { card, email, settings, signUp, viewOf } from './support/cardViews.ts';

function readable(shown: Card): ReadableCardView {
	const view = viewOf(shown);
	if (!view.readable) throw new Error(`${view.id} is not readable`);
	return view;
}

describe('cardView', () => {
	it('formats the Markdown in each section, and keeps its text', () => {
		expect(readable(email).sections[0]).toEqual({
			name: 'Card',
			text: 'Sign up with **email**.',
			html: '<p>Sign up with <strong>email</strong>.</p>\n'
		});
	});

	it('formats raw HTML in a card as text', () => {
		expect(readable(email).sections[2]?.html).toBe(
			'<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>\n'
		);
	});

	it('gives an empty section no formatted text', () => {
		expect(readable(email).sections[1]?.html).toBe('');
	});

	it('gives the title, type, colour and status', () => {
		const { title, typeLabel, colour, status } = readable(email);
		expect({ title, typeLabel, colour, status }).toEqual({
			title: 'Sign up with email',
			typeLabel: 'Story',
			colour: '#9edcfa',
			status: { name: 'blocked', className: 'status colour-0' }
		});
	});

	it('links the parent by its title', () => {
		expect(readable(email).properties[0]).toEqual({
			name: 'Parent',
			text: 'Sign up',
			href: '#card=sign-up'
		});
	});

	it('gives an improvement its horizon, and links its story by title', () => {
		const improvement = card('split-the-gateway', {
			title: 'Split the gateway',
			type: 'improvement',
			parent: '[[payments]]',
			horizon: 'now',
			rank: 10,
			story: '[[sign-up-with-email]]'
		});
		const view = cardView(improvement, [email, improvement], settings, '');
		if (!view.readable) throw new Error('The improvement is not readable');
		expect(view.typeLabel).toBe('Improvement');
		expect(view.colour).toBe('#fde68a');
		expect(view.properties).toEqual([
			{ name: 'Parent', text: 'payments', href: '#card=payments' },
			{ name: 'Horizon', text: 'now', href: null },
			{ name: 'Rank', text: '10', href: null },
			{ name: 'Story', text: 'Sign up with email', href: '#card=sign-up-with-email' }
		]);
	});

	it('lists the due date', () => {
		const due = card('due', { title: 'Due', rank: 10, due_date: '2027-01-15' });
		expect(readable(due).properties).toContainEqual({
			name: 'Due date',
			text: '2027-01-15',
			href: null
		});
	});

	it('leaves out the properties a card does not have', () => {
		expect(readable(signUp).properties.map((property) => property.name)).toEqual(['Rank']);
	});

	it('says when it cannot read the front matter', () => {
		expect(viewOf(card('broken', null))).toEqual({ readable: false, id: 'broken' });
	});
});
