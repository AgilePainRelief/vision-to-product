import type { Card } from '../../src/cards/cards.ts';
import { type CardView, cardView } from '../../src/cardPages/cardView.ts';
import { toSettings, STORY_MAP_SECTION } from '../../src/settings/settings.ts';

export const settings = toSettings({
	statuses: ['blocked'],
	[STORY_MAP_SECTION]: { slices: ['first'] }
});

export function card(id: string, frontMatter: unknown, sections: Card['sections'] = []): Card {
	return { path: `backlog/${id}.md`, isDone: false, frontMatter, sections };
}

export const signUp = card('sign-up', { title: 'Sign up', type: 'activity', rank: 10 });
export const email = card(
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

export function viewOf(shown: Card): CardView {
	return cardView(shown, [signUp, email], settings, '');
}
