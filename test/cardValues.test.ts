import { describe, expect, it } from 'vitest';
import { isDate, isPlainWords, isSlug, linkTarget } from '../src/backlog/cardValues.ts';

describe('isPlainWords', () => {
	it('accepts words that start with a letter or digit', () => {
		expect(isPlainWords('Pay by card, then $5 back')).toBe(true);
	});

	it.each(['', ' Pay', 'Pay: by card', 'Pay #1', 'Pay "by" card', 'Pay\nby card', 'Pay\r'])(
		'refuses %j',
		(value) => {
			expect(isPlainWords(value)).toBe(false);
		}
	);
});

describe('isDate', () => {
	it('accepts a real date written as YYYY-MM-DD', () => {
		expect(isDate('2026-02-28')).toBe(true);
	});

	it.each(['2026-02-30', '2026-2-28', '28-02-2026', 20260228])('refuses %j', (value) => {
		expect(isDate(value)).toBe(false);
	});
});

describe('isSlug', () => {
	it('accepts lowercase words joined by hyphens', () => {
		expect(isSlug('pay-by-card-2')).toBe(true);
	});

	it.each(['Pay-by-card', 'pay--by-card', '-pay', 'pay_by_card', null])('refuses %j', (value) => {
		expect(isSlug(value)).toBe(false);
	});
});

describe('linkTarget', () => {
	it('reads the filename inside [[ ]]', () => {
		expect(linkTarget('[[pay-by-card]]')).toBe('pay-by-card');
	});

	it.each(['pay-by-card', '[[pay|Pay]]', 12])('finds no link in %j', (value) => {
		expect(linkTarget(value)).toBeNull();
	});
});
