import { describe, expect, it } from 'vitest';
import type { Item, StoryMapConfig } from '../src/backlog/cards.ts';
import { renderPage } from '../src/map/render.ts';
import { buildStoryMap } from '../src/map/storyMap.ts';
import { inBacklog } from './support/paths.ts';
import { STORY_MAP_FILE } from '../src/backlog/cards.ts';

const config: StoryMapConfig = {
	slices: ['first'],
	statuses: ['blocked', 'committed'],
	goals: {},
	statusColours: {}
};

const committedInDarkBlue: StoryMapConfig = {
	...config,
	statusColours: { committed: 'dark blue' }
};

function item(id: string, overrides: Partial<Item> = {}): Item {
	const base: Item = {
		id,
		path: inBacklog(`${id}.md`),
		type: 'story',
		title: id,
		parent: 'pay',
		slice: 'first',
		rank: 10,
		status: null
	};
	return { ...base, ...overrides };
}

const pay = item('pay', { type: 'activity', parent: null, slice: null });

function page(items: Item[], storyMapConfig = config): string {
	return renderPage(buildStoryMap(storyMapConfig, items), items, '1.2.3');
}

describe('renderPage', () => {
	it('shows a blank map that points to Get started when there is no backlog yet', () => {
		const html = renderPage(null, [], '1.2.3');
		expect(html).toContain('This map is blank');
		expect(html).toContain('href="https://visiontoproduct.ca/get-started/"');
		expect(html).not.toContain('<div class="map">');
	});

	it(`lists the statuses from ${STORY_MAP_FILE} in the legend, in order`, () => {
		expect(page([pay])).toContain(
			'Status: <span class="status colour-0">blocked</span> <span class="status colour-1">committed</span>'
		);
	});

	it('shows no status label on a story without a status', () => {
		expect(page([pay, item('one')])).not.toMatch(/data-card="one"[^>]*>.*class="status/);
	});

	it(`shows a status that is not in ${STORY_MAP_FILE} without a colour`, () => {
		expect(page([pay, item('one', { status: 'someday' })])).toContain(
			'<span class="status">someday</span>'
		);
	});

	it(`leaves the status legend out when ${STORY_MAP_FILE} lists no statuses`, () => {
		expect(page([pay], { ...config, statuses: [] })).not.toContain('Status:');
	});

	it('draws a defect as a defect card', () => {
		expect(page([pay, item('bug', { type: 'defect' })])).toMatch(
			/class="note defect"[^>]*data-card="bug"/
		);
	});

	it('colours a story with the colour of its status', () => {
		expect(page([pay, item('one', { status: 'committed' })], committedInDarkBlue)).toMatch(
			/class="note story fill-dark-blue"[^>]*data-card="one"/
		);
	});

	it('keeps a defect in the defect colour whatever its status', () => {
		expect(
			page([pay, item('bug', { type: 'defect', status: 'committed' })], committedInDarkBlue)
		).toMatch(/class="note defect"[^>]*data-card="bug"/);
	});

	it('shows each status colour and the defect colour in the legend', () => {
		const html = page([pay], committedInDarkBlue);
		expect(html).toContain('</span>Story, committed</span>');
		expect(html).toContain('</span>Defect</span>');
	});

	it('counts the stories and the defects', () => {
		const bug = item('bug', { type: 'defect', rank: 20 });
		expect(page([pay, item('one'), bug])).toContain('1 story, 1 defect.');
	});

	it('tells the browser that a defect moves only from cell to cell', () => {
		expect(page([pay, item('bug', { type: 'defect' })])).toContain(
			'data-refuse-step="A defect moves only from cell to cell"'
		);
	});

	it('shows the No slice row only when a story has no slice', () => {
		expect(page([pay, item('one')])).not.toContain('No slice');
		expect(page([pay, item('one', { slice: null })])).toContain(
			'<div class="slice">No slice</div>'
		);
	});

	it('shows the goal of a slice under its name', () => {
		expect(page([pay], { ...config, goals: { first: 'Take a payment' } })).toContain(
			'<div class="slice">first<p class="goal">Take a payment</p></div>'
		);
	});

	it('draws the steps of an activity in the step row', () => {
		const step = item('card', { type: 'step', slice: null, title: 'Pay by card' });
		expect(page([pay, step])).toMatch(/class="lane step-lane"[^>]*data-card="card"/);
	});

	it('opens a card in the card dialog', () => {
		const html = page([pay, item('one')]);
		expect(html).toMatch(/data-card="one"[^>]*href="#card=one"/);
		expect(html).toContain('<dialog class="card"');
	});

	it('tells the browser why an item cannot become a story', () => {
		expect(page([pay, item('one')])).toContain(
			`data-refuse-story="Move this activity's 1 story first"`
		);
	});

	it('marks the drag tip so a read-only page can remove it', () => {
		expect(page([pay])).toContain('<span class="drag-tip"> Drag any item to move it.</span>');
	});

	it('shows the vision statement above the map', () => {
		const html = renderPage(
			buildStoryMap(config, [pay]),
			[pay],
			'1.2.3',
			'Cooking at **home** is easy.'
		);
		expect(html).toMatch(
			/<div class="vision-statement">.*<p>Cooking at <strong>home<\/strong> is easy.<\/p>/s
		);
		expect(html).not.toContain('Create a vision');
	});

	it('invites the reader to create a vision when there is none', () => {
		expect(page([pay])).toContain('<a href="/vision">Create a vision</a>');
	});
});
