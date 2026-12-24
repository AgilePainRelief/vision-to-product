import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import CardContent from '../src/cardPages/client/CardContent.svelte';
import type { Card } from '../src/cards/cards.ts';
import { card, email, signUp, viewOf } from './support/cardViews.ts';

function shown(shownCard: Card): string {
	const { body } = render(CardContent, { props: { view: viewOf(shownCard) } });
	return body.replaceAll(/<!--.*?-->/g, '').replaceAll(/>\s+</g, '><');
}

describe('CardContent', () => {
	it('shows the formatted Markdown of each section', () => {
		expect(shown(email)).toContain(
			'<h2 class="section-name">Card</h2><p>Sign up with <strong>email</strong>.</p>'
		);
	});

	it('shows raw HTML in a card as text', () => {
		expect(shown(email)).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
		expect(shown(email)).not.toContain('<script>');
	});

	it('marks an empty section', () => {
		expect(shown(email)).toContain(
			'<h2 class="section-name">Conversation</h2><p class="empty">Nothing yet.</p>'
		);
	});

	it('shows the title, type and coloured status', () => {
		expect(shown(email)).toContain(
			'<header class="card-header" style="--card-colour: #9edcfa"><span class="small-label">Story</span><h1 class="page-title">Sign up with email</h1><span class="status colour-0">blocked</span></header>'
		);
	});

	it('links the parent by its title', () => {
		expect(shown(email)).toContain(
			'<dt class="property-name">Parent</dt><dd class="property-value"><a href="#card=sign-up">Sign up</a></dd>'
		);
	});

	it('leaves out the properties a card does not have', () => {
		expect(shown(signUp)).not.toContain('>Parent</dt>');
		expect(shown(signUp)).not.toContain('>Slice</dt>');
	});

	it('says so when it cannot read the front matter', () => {
		expect(shown(card('broken', null))).toContain(
			'no front matter that Vision to Product can read'
		);
	});
});
