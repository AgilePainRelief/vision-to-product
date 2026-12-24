import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import TextEditor from '../src/page/client/TextEditor.svelte';
import { editProblems } from '../src/cardPages/cardEdit.ts';

function shown(title: string, card: string, placeholders: Record<string, string> = {}): string {
	const sections = [
		{ name: 'Card', text: card },
		{ name: 'Conversation', text: 'Stripe.' }
	];
	const props = {
		title,
		sections,
		problemsOf: editProblems,
		placeholders,
		onsave: () => undefined,
		oncancel: () => undefined
	};
	const { body } = render(TextEditor, { props });
	return body.replaceAll(/<!--.*?-->/g, '').replaceAll(/>\s+</g, '><');
}

describe('TextEditor', () => {
	it('shows the title and one text box per section', () => {
		const html = shown('Pay by card', 'Pay by card.');
		expect(html).toContain(
			'<label class="field">Title <input class="field-input" value="Pay by card"/></label>'
		);
		expect(html).toContain(
			'Conversation <textarea class="field-input section-text" rows="4">Stripe.</textarea></label>'
		);
		expect(html).toContain('<div class="problem-status" role="status"></div>');
		expect(html).toContain('<button type="submit" class="button save">Save</button>');
	});

	it('shows a section prompt in its empty text box', () => {
		expect(shown('Pay by card', '', { Card: 'What is it?' })).toContain(
			'<textarea class="field-input section-text" rows="4" placeholder="What is it?"></textarea>'
		);
	});

	it('lists the problems and turns off Save while the text breaks the format', () => {
		const html = shown('Pay: by card', '');
		expect(html).toContain(
			'<div class="problem-status" role="status"><ul class="problems"><li>The title must start'
		);
		expect(html).toContain('<li>Card must not be empty.</li>');
		expect(html).toContain('<button type="submit" class="button save" disabled="">Save</button>');
	});
});
