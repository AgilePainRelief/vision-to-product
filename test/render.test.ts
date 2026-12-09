import { describe, expect, it } from 'vitest';
import type { Item, StoryMapConfig } from '../src/backlog/cards.ts';
import { renderPage } from '../src/map/render.ts';
import { buildStoryMap } from '../src/map/storyMap.ts';
import { inBacklog } from './support/paths.ts';
import { STORY_MAP_FILE } from '../src/backlog/cards.ts';

const config: StoryMapConfig = { slices: ['first'], statuses: ['blocked', 'committed'], goals: {} };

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

	it('shows the version in the page bar', () => {
		expect(page([pay])).toContain('<span class="version">v1.2.3</span></nav>');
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

	it('links to the product vision, before the story map', () => {
		expect(page([pay])).toContain(
			'<nav class="pages"><a href="/vision">Product vision</a><span aria-current="page">Story map</span><span class="version">'
		);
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
