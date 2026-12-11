import { describe, expect, it } from 'vitest';
import { isPlainWords } from '../src/backlog/plainWords.ts';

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
