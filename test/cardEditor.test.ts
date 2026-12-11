import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import CardEditor from '../src/map/client/CardEditor.svelte';

function shown(title: string, card: string): string {
	const sections = [
		{ name: 'Card', text: card },
		{ name: 'Conversation', text: 'Stripe.' }
	];
	const props = { title, sections, onsave: () => undefined, oncancel: () => undefined };
	const { body } = render(CardEditor, { props });
	return body.replaceAll(/<!--.*?-->/g, '').replaceAll(/>\s+</g, '><');
}

describe('CardEditor', () => {
	it('shows the title and one text box per section', () => {
		const html = shown('Pay by card', 'Pay by card.');
		expect(html).toContain('<label>Title <input value="Pay by card"/></label>');
		expect(html).toContain('<label>Conversation <textarea rows="4">Stripe.</textarea></label>');
		expect(html).not.toContain('class="problems"');
		expect(html).toContain('<button type="submit" class="save">Save</button>');
	});

	it('lists the problems and turns off Save while the card breaks the format', () => {
		const html = shown('Pay: by card', '');
		expect(html).toContain('<li>Card must not be empty.</li>');
		expect(html).toContain('<li>The title must start with a letter or digit');
		expect(html).toContain('<button type="submit" class="save" disabled="">Save</button>');
	});
});
