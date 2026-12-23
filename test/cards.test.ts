import { cpSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { readCards, withTitleAndSections, writeProperties } from '../src/cards/cards.ts';
import { diskFileStore } from '../src/files/diskFileStore.ts';
import { copyFixtureBacklog } from './support/backlogCopy.ts';

let backlog: ReturnType<typeof copyFixtureBacklog> | undefined;
afterEach(() => {
	backlog?.remove();
});

describe('readCards', () => {
	it('reads a card with a done date as done', () => {
		backlog = copyFixtureBacklog();
		const cards = readCards(backlog.dir, diskFileStore);
		expect(cards.filter((card) => card.isDone).map((card) => card.path.split('/').pop())).toEqual([
			'welcome-email.md'
		]);
	});

	it('reads cards in subfolders, and a folder name does not make a card done', () => {
		backlog = copyFixtureBacklog();
		mkdirSync(join(backlog.dir, 'payments/done'), { recursive: true });
		renameSync(join(backlog.dir, 'pay-by-card.md'), join(backlog.dir, 'payments/pay-by-card.md'));
		renameSync(
			join(backlog.dir, 'done/welcome-email.md'),
			join(backlog.dir, 'payments/done/welcome-email.md')
		);
		renameSync(
			join(backlog.dir, 'pay-by-invoice.md'),
			join(backlog.dir, 'payments/done/pay-by-invoice.md')
		);
		const { dir } = backlog;
		const cards = readCards(dir, diskFileStore);
		const doneByPath = cards
			.map((card) => [card.path.slice(dir.length + 1), card.isDone])
			.filter(([path]) => String(path).startsWith('payments/'));
		expect(doneByPath).toEqual([
			['payments/done/pay-by-invoice.md', false],
			['payments/done/welcome-email.md', true],
			['payments/pay-by-card.md', false]
		]);
	});

	it('skips hidden folders', () => {
		backlog = copyFixtureBacklog();
		mkdirSync(join(backlog.dir, '.trash'));
		cpSync(join(backlog.dir, 'pay-by-card.md'), join(backlog.dir, '.trash/old-card.md'));
		expect(readCards(backlog.dir, diskFileStore)).toHaveLength(9);
	});
});

describe('writeProperties', () => {
	it('changes only the named lines, and adds a missing line in property order', () => {
		backlog = copyFixtureBacklog();
		const path = join(backlog.dir, 'confirm-email.md');
		const before = readFileSync(path, 'utf8');
		writeProperties(path, { type: 'story', slice: 'first', rank: 15 }, diskFileStore);
		const expected = before
			.replace('type: step', 'type: story')
			.replace('rank: 20', 'slice: first\nrank: 15');
		expect(readFileSync(path, 'utf8')).toBe(expected);
	});

	it('removes a line whose new value is null', () => {
		backlog = copyFixtureBacklog();
		const path = join(backlog.dir, 'pay-by-card.md');
		const before = readFileSync(path, 'utf8');
		writeProperties(path, { slice: null }, diskFileStore);
		expect(readFileSync(path, 'utf8')).toBe(before.replace('slice: first\n', ''));
	});
});

describe('withTitleAndSections', () => {
	const CARD = [
		'---',
		'title: "Pay by card"',
		'type: story',
		'---',
		'',
		'## Card',
		'',
		'Pay by card.',
		'',
		'## Conversation',
		'',
		'Stripe.',
		'',
		'## Confirmation',
		'',
		'A test card is charged.',
		''
	].join('\n');
	const sections = (card: string, conversation: string, confirmation: string) => [
		{ name: 'Card', text: card },
		{ name: 'Conversation', text: conversation },
		{ name: 'Confirmation', text: confirmation }
	];

	it('keeps the file byte for byte when nothing changed', () => {
		const unchanged = sections('Pay by card.', 'Stripe.', 'A test card is charged.');
		expect(withTitleAndSections(CARD, 'Pay by card', unchanged)).toBe(CARD);
	});

	it('changes only the title line and the edited section', () => {
		const edited = sections('Pay by card.', 'Stripe.\n\nOr Square.', 'A test card is charged.');
		expect(withTitleAndSections(CARD, 'Pay with $& a card', edited)).toBe(
			CARD.replace('title: "Pay by card"', () => 'title: Pay with $& a card').replace(
				'Stripe.',
				'Stripe.\n\nOr Square.'
			)
		);
	});

	it('writes an emptied section as its heading alone', () => {
		const emptied = sections('Pay by card.', '', '');
		expect(withTitleAndSections(CARD, 'Pay by card', emptied)).toBe(
			CARD.replace('## Conversation\n\nStripe.\n\n', '## Conversation\n\n').replace(
				'## Confirmation\n\nA test card is charged.\n',
				'## Confirmation\n'
			)
		);
	});
});
