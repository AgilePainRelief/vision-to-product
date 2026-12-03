import { describe, expect, it } from 'vitest';
import type { PlacedCard, StoryMap } from '../src/backlog/cards.ts';
import { renderPage } from '../src/map/render.ts';

const storyMap: StoryMap = {
	activities: [{ name: 'Pay', steps: [] }],
	slices: ['first'],
	statuses: ['blocked', 'committed']
};

function card(file: string, status?: string): PlacedCard {
	return {
		path: `backlog/${file}`,
		isDone: false,
		sections: [],
		frontMatter: {
			title: file,
			activity: 'Pay',
			slice: 'first',
			rank: 10,
			...(status ? { status } : {})
		}
	};
}

describe('renderPage', () => {
	it('lists the statuses from story-map.yml in the legend, in order', () => {
		expect(renderPage(storyMap, [])).toContain(
			'Status: <span class="status colour-0">blocked</span> <span class="status colour-1">committed</span>'
		);
	});

	it('shows no status label on a card without a status', () => {
		const page = renderPage(storyMap, [card('one.md')]);
		expect(page).not.toMatch(/<a [^>]*>.*class="status/);
	});

	it('shows a status that is not in story-map.yml without a colour', () => {
		const page = renderPage(storyMap, [card('one.md', 'someday')]);
		expect(page).toContain('<span class="status">someday</span>');
	});

	it('leaves the status legend out when story-map.yml lists no statuses', () => {
		expect(renderPage({ ...storyMap, statuses: [] }, [])).not.toContain('Status:');
	});
});
