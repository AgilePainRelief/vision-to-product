import { describe, expect, it } from 'vitest';
import { dueText } from '../src/cardPages/dueDate.ts';

const TODAY = '2026-12-23';

describe('dueText', () => {
	it.each([
		['a day this year', '2026-12-31', 'Due Dec 31'],
		['a day in another year', '2027-01-15', 'Due Jan 15, 2027'],
		['today', TODAY, 'Due Dec 23'],
		['a day that has passed', '2026-12-22', 'Past due Dec 22'],
		['text that is not a date', 'soon', 'Due soon']
	])('shows %s', (_name, dueDate, expected) => {
		expect(dueText(dueDate, TODAY)).toBe(expected);
	});
});
