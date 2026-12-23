import { NO_SLICE } from '../src/backlog/cardFormat.ts';
import { describe, expect, it } from 'vitest';
import type { Item } from '../src/backlog/cards.ts';
import { renderPage } from '../src/map/render.ts';
import { buildStoryMap } from '../src/map/storyMap.ts';
import {
	SETTINGS_FILE,
	type Settings,
	toSettings,
	STORY_MAP_SECTION
} from '../src/settings/settings.ts';
import { inBacklog } from './support/paths.ts';

const STORY_MAP = { [STORY_MAP_SECTION]: { slices: ['first'] } };
const settings = toSettings({ statuses: ['blocked', 'committed'], ...STORY_MAP });
const committedInDarkBlue = toSettings({
	statuses: ['blocked', { committed: 'dark blue' }],
	...STORY_MAP
});
const DARK_BLUE = '#4aa8e8';
const RED = '#f28b82';

function item(id: string, overrides: Partial<Item> = {}): Item {
	const base: Item = {
		id,
		path: inBacklog(`${id}.md`),
		type: 'story',
		title: id,
		parent: 'pay',
		slice: 'first',
		rank: 10,
		status: null,
		dueDate: null
	};
	return { ...base, ...overrides };
}

const pay = item('pay', { type: 'activity', parent: null, slice: null });

function page(items: Item[], pageSettings: Settings = settings): string {
	return renderPage(buildStoryMap(pageSettings, items), items, '1.2.3');
}

function noteTag(html: string, id: string): string {
	return new RegExp(`<a class="note[^>]*data-card="${id}"[^>]*>`).exec(html)?.[0] ?? '';
}

describe('renderPage', () => {
	it('shows a blank map that points to Get started when there is no backlog yet', () => {
		const html = renderPage(null, [], '1.2.3');
		expect(html).toContain('This map is blank');
		expect(html).toContain('href="https://visiontoproduct.ca/get-started/"');
		expect(html).not.toContain('class="map"');
	});

	it(`lists the statuses from ${SETTINGS_FILE} in the legend, in order`, () => {
		expect(page([pay])).toContain(
			'Status: <span class="status colour-0">blocked</span> <span class="status colour-1">committed</span>'
		);
	});

	it('shows no status label on a story without a status', () => {
		expect(page([pay, item('one')])).not.toMatch(/data-card="one"[^>]*>.*class="status/);
	});

	it('stacks the due date above the status', () => {
		const one = item('one', { status: 'blocked', dueDate: '2999-01-15' });
		expect(page([pay, one])).toContain(
			'<span class="stacked-properties"><span class="due">Due Jan 15, 2999</span><span class="status colour-0">blocked</span></span>'
		);
	});

	it('says when a due date has passed', () => {
		expect(page([pay, item('one', { dueDate: '2001-01-15' })])).toContain(
			'<span class="due">Past due Jan 15, 2001</span>'
		);
	});

	it(`shows a status that is not in ${SETTINGS_FILE} without a colour`, () => {
		expect(page([pay, item('one', { status: 'someday' })])).toContain(
			'<span class="status">someday</span>'
		);
	});

	it('marks a story that an improvement links to, and names the improvement', () => {
		const items = [pay, item('one'), item('two', { rank: 20 })];
		const html = renderPage(
			buildStoryMap(settings, items, { one: ['Split the card gateway'] }),
			items,
			'1.2.3'
		);
		expect(html).toMatch(
			/data-card="one".*<span class="needs-improvement" title="Needs an improvement: Split the card gateway"><svg /
		);
		expect(noteTag(html, 'two')).not.toBe('');
		expect(html).not.toMatch(/data-card="two"(?:(?!<\/a>).)*needs-improvement/);
	});

	it('names every improvement that links to a story', () => {
		const items = [pay, item('one')];
		const html = renderPage(
			buildStoryMap(settings, items, { one: ['Split the gateway', 'Test refunds'] }),
			items,
			'1.2.3'
		);
		expect(html).toContain('title="Needs 2 improvements: Split the gateway, Test refunds"');
	});

	it(`leaves the status legend out when ${SETTINGS_FILE} lists no statuses`, () => {
		expect(page([pay], { ...settings, statuses: [] })).not.toContain('Status:');
	});

	it('draws a defect in a cell, in the defect colour', () => {
		expect(page([pay, item('bug', { type: 'defect' })])).toMatch(
			new RegExp(`class="note story" style="background: ${RED}"[^>]*data-card="bug"`)
		);
	});

	it('colours a story with the colour of its status', () => {
		expect(page([pay, item('one', { status: 'committed' })], committedInDarkBlue)).toMatch(
			new RegExp(`style="background: ${DARK_BLUE}"[^>]*data-card="one"`)
		);
	});

	it('keeps a defect in the defect colour whatever its status', () => {
		expect(
			page([pay, item('bug', { type: 'defect', status: 'committed' })], committedInDarkBlue)
		).toMatch(new RegExp(`style="background: ${RED}"[^>]*data-card="bug"`));
	});

	it('shows each status colour and the defect colour in the legend', () => {
		const html = page([pay], committedInDarkBlue);
		expect(html).toContain(`style="background: ${DARK_BLUE}"></span>Story, committed</span>`);
		expect(html).toContain(`style="background: ${RED}"></span>Defect</span>`);
	});

	it(`colours a built-in type with the colour ${SETTINGS_FILE} gives it`, () => {
		const greyStories = toSettings({ types: [{ story: 'grey' }], ...STORY_MAP });
		expect(page([pay, item('one')], greyStories)).toMatch(
			/style="background: #d9d9d9"[^>]*data-card="one"/
		);
	});

	it(`shows only the extra types ${SETTINGS_FILE} lists`, () => {
		const spikes = toSettings({ types: [{ spike: 'yellow' }], ...STORY_MAP });
		const html = page([pay, item('one', { type: 'spike' })], spikes);
		expect(html).toMatch(/style="background: #fde68a"[^>]*data-card="one"/);
		expect(html).toContain('</span>Spike</span>');
		expect(html).not.toContain('Defect');
	});

	it('counts the stories and the defects', () => {
		const bug = item('bug', { type: 'defect', rank: 20 });
		expect(page([pay, item('one'), bug])).toContain('1 story, 1 defect.');
	});

	it('counts more than one story', () => {
		expect(page([pay, item('one'), item('two', { rank: 20 })])).toContain('2 stories.');
	});

	it('lets a defect move to the step row', () => {
		const html = page([pay, item('bug', { type: 'defect' })]);
		expect(noteTag(html, 'bug')).not.toContain('data-refuse-step');
	});

	it('tells the browser which column takes a step dropped in its own column', () => {
		const choose = item('choose', { type: 'step', slice: null, title: 'Choose a dish' });
		const cook = item('cook', { type: 'step', slice: null, rank: 20 });
		const html = page([pay, choose, cook]);
		expect(noteTag(html, 'cook')).toContain(
			'data-own-column-parent="choose" data-own-column-title="Choose a dish"'
		);
	});

	it('shows the Undo button, with what it undoes, only when there is a change to undo', () => {
		const storyMap = buildStoryMap(settings, [pay]);
		expect(renderPage(storyMap, [pay], '1.2.3')).not.toContain('class="undo"');
		expect(renderPage(storyMap, [pay], '1.2.3', { undoLabel: 'Undo edit of <Pay>' })).toContain(
			'title="Undo edit of &lt;Pay&gt; (⌘Z or Ctrl+Z)">Undo edit of &lt;Pay&gt;</button>'
		);
	});

	it('shows the No slice row only when a story has no slice', () => {
		expect(page([pay, item('one')])).not.toContain(NO_SLICE);
		expect(page([pay, item('one', { slice: null })])).toContain(
			'<div class="slice"><span class="slice-name">No slice</span></div>'
		);
	});

	it('shows the goal of a slice beside its name, in the band above the slice', () => {
		expect(page([pay], { ...settings, goals: { first: 'Take a payment' } })).toContain(
			'<div class="slice"><span class="slice-name">first</span><span class="goal">Take a payment</span></div><div class="cell"'
		);
	});

	it('shows bold, italics and code in a goal', () => {
		const goals = { first: '**Take** a *card* payment with `pay()`' };
		expect(page([pay], { ...settings, goals })).toContain(
			'<span class="goal"><strong>Take</strong> a <em>card</em> payment with <code>pay()</code></span>'
		);
	});

	it('shows a link, an image or HTML in a goal as plain text', () => {
		const goals = { first: '[Pay](https://example.com) ![logo](logo.png) <b>now</b>' };
		expect(page([pay], { ...settings, goals })).toContain(
			'<span class="goal">[Pay](https://example.com) ![logo](logo.png) &lt;b&gt;now&lt;/b&gt;</span>'
		);
	});

	it('draws no slice band when there are no slices yet', () => {
		expect(page([pay], { ...settings, slices: [] })).not.toContain('class="slice"');
	});

	it('draws no column of slice names beside the map', () => {
		expect(page([pay])).not.toContain('corner');
	});

	it('draws the steps of an activity in the step row', () => {
		const step = item('card', { type: 'step', slice: null, title: 'Pay by card' });
		expect(page([pay, step])).toMatch(/class="lane step-lane"[^>]*data-card="card"/);
	});

	it('puts the column count on the map, so a redraw of the map can change it', () => {
		const steps = ['card', 'invoice'].map((id) => item(id, { type: 'step', slice: null }));
		expect(page([pay, ...steps])).toContain('<div class="map" style="--columns: 2">');
	});

	it('links each card to the card dialog', () => {
		expect(page([pay, item('one')])).toMatch(/data-card="one"[^>]*href="#card=one"/);
	});

	it('tells the browser why an item cannot become a story', () => {
		expect(page([pay, item('one')])).toContain(
			`data-refuse-cell="Move this activity's 1 story first"`
		);
	});

	it('marks the drag tip so a read-only page can remove it', () => {
		expect(page([pay])).toContain('<span class="drag-tip"> Drag any item to move it.</span>');
	});

	it('shows the vision statement above the map', () => {
		const html = renderPage(buildStoryMap(settings, [pay]), [pay], '1.2.3', {
			vision: 'Cooking at **home** is easy.'
		});
		expect(html).toMatch(
			/<div class="vision-statement">.*<p>Cooking at <strong>home<\/strong> is easy.<\/p>/s
		);
		expect(html).not.toContain('Create a vision');
	});

	it('invites the reader to create a vision when there is none', () => {
		expect(page([pay])).toContain('<a href="/vision">Create a vision</a>');
	});
});
