import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { helpLinkFor } from '../src/links.ts';

const FORMS_DIR = resolve(import.meta.dirname, '../.github/ISSUE_TEMPLATE');
const forms = readdirSync(FORMS_DIR)
	.filter((name) => name !== 'config.yml')
	.map((name) => ({
		name,
		form: parse(readFileSync(resolve(FORMS_DIR, name), 'utf8')) as { body: { id?: string }[] }
	}));

describe.each(forms)('the $name issue form', ({ form }) => {
	it('has a field for each value the help link fills in', () => {
		const ids = form.body.map((element) => element.id);
		const filled = [...new URL(helpLinkFor('1.2.3')).searchParams.keys()];
		expect(ids).toEqual(expect.arrayContaining(filled));
	});
});
