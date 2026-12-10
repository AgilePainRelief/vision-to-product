import { describe, expect, it } from 'vitest';
import type { Card } from '../src/backlog/cards.ts';
import { renderCard } from '../src/map/renderCard.ts';
import { toSettings } from '../src/settings/settings.ts';

const settings = toSettings({ statuses: ['blocked'], 'story map': { slices: ['first'] } });

function card(id: string, frontMatter: unknown, sections: Card['sections'] = []): Card {
	return { path: `backlog/${id}.md`, isDone: false, frontMatter, sections };
}

const signUp = card('sign-up', { title: 'Sign up', type: 'activity', rank: 10 });
const email = card(
	'sign-up-with-email',
	{
		title: 'Sign up with email',
		parent: '[[sign-up]]',
		slice: 'first',
		rank: 20,
		status: 'blocked'
	},
	[
		{ name: 'Card', text: 'Sign up with **email**.' },
		{ name: 'Conversation', text: '' },
		{ name: 'Confirmation', text: '<script>alert(1)</script>' }
	]
);
const cards = [signUp, email];

function shown(card: Card): string {
	return renderCard(card, cards, settings);
}

describe('renderCard', () => {
	it('formats the Markdown in each section', () => {
		expect(shown(email)).toContain('<h2>Card</h2><p>Sign up with <strong>email</strong>.</p>');
	});

	it('shows raw HTML in a card as text', () => {
		expect(shown(email)).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
		expect(shown(email)).not.toContain('<script>');
	});

	it('marks an empty section', () => {
		expect(shown(email)).toContain('<h2>Conversation</h2><p class="empty">Nothing yet.</p>');
	});

	it('shows the title, type and coloured status', () => {
		expect(shown(email)).toContain(
			'<header style="background: #9edcfa"><span class="type">Story</span><h1>Sign up with email</h1><span class="status colour-0">blocked</span></header>'
		);
	});

	it('links the parent by its title', () => {
		expect(shown(email)).toContain('<dt>Parent</dt><dd><a href="#card=sign-up">Sign up</a></dd>');
	});

	it('leaves out the properties a card does not have', () => {
		expect(shown(signUp)).not.toContain('<dt>Parent</dt>');
		expect(shown(signUp)).not.toContain('<dt>Slice</dt>');
	});

	it('says so when it cannot read the front matter', () => {
		expect(shown(card('broken', null))).toContain(
			'no front matter that Vision to Product can read'
		);
	});
});
