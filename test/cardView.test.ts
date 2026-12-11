import { describe, expect, it } from 'vitest';
import type { Card } from '../src/backlog/cards.ts';
import type { ReadableCardView } from '../src/map/cardView.ts';
import { card, email, signUp, viewOf } from './support/cardViews.ts';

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

	it('leaves out the properties a card does not have', () => {
		expect(readable(signUp).properties.map((property) => property.name)).toEqual(['Rank']);
	});

	it('says when it cannot read the front matter', () => {
		expect(viewOf(card('broken', null))).toEqual({ readable: false, id: 'broken' });
	});
});
