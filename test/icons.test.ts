import { icons } from 'lucide';
import { describe, expect, it } from 'vitest';
import { ICONS } from '../src/page/icons.ts';

describe('icons', () => {
	it.each(Object.entries(ICONS))('%s is an exact copy of its Lucide icon', (_name, icon) => {
		expect(icon.shapes).toEqual(icons[icon.lucideName as keyof typeof icons]);
	});
});
