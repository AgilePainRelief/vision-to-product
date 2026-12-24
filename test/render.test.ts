import { NO_SLICE } from '../src/cards/cardFormat.ts';
import { describe, expect, it } from 'vitest';
import type { ActiveBacklogCard } from '../src/cards/backlogCards.ts';
import { renderPage } from '../src/map/render.ts';
import { buildStoryMap } from '../src/map/storyMap.ts';
import {
	SETTINGS_FILE,
	type Settings,
	toSettings,
	STORY_MAP_SECTION
} from '../src/settings/settings.ts';
import { activeBacklogCard as builtCard } from './support/activeCards.ts';
import { ANY_VERSION, NO_VISION } from './support/pageValues.ts';

const STORY_MAP = { [STORY_MAP_SECTION]: { slices: ['first'] } };
const settings = toSettings({ statuses: ['blocked', 'committed'], ...STORY_MAP });
const committedInDarkBlue = toSettings({
	statuses: ['blocked', { committed: 'dark blue' }],
	...STORY_MAP
});
const DARK_BLUE = '#4aa8e8';
const RED = '#f28b82';

function activeBacklogCard(
	id: string,
	overrides: Partial<ActiveBacklogCard> = {}
): ActiveBacklogCard {
	return builtCard(id, { parent: 'pay', slice: 'first', ...overrides });
}

const pay = activeBacklogCard('pay', { type: 'activity', parent: null, slice: null });

function page(activeCards: ActiveBacklogCard[], pageSettings: Settings = settings): string {
	return renderPage(buildStoryMap(pageSettings, activeCards), activeCards, NO_VISION, ANY_VERSION);
}

function noteTag(html: string, id: string): string {
	return new RegExp(`<a class="note[^>]*data-card="${id}"[^>]*>`).exec(html)?.[0] ?? '';
}

describe('renderPage', () => {
	it('shows a blank map that points to Get started when there is no backlog yet', () => {
		const html = renderPage(null, [], NO_VISION, ANY_VERSION);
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
		expect(page([pay, activeBacklogCard('one')])).not.toMatch(
			/data-card="one"[^>]*>.*class="status/
		);
	});

	it('stacks the due date above the status', () => {
		const one = activeBacklogCard('one', { status: 'blocked', dueDate: '2999-01-15' });
		expect(page([pay, one])).toContain(
			'<span class="stacked-properties"><span class="due">Due Jan 15, 2999</span><span class="status colour-0">blocked</span></span>'
		);
	});

	it('says when a due date has passed', () => {
		expect(page([pay, activeBacklogCard('one', { dueDate: '2001-01-15' })])).toContain(
			'<span class="due">Past due Jan 15, 2001</span>'
		);
	});

	it(`shows a status that is not in ${SETTINGS_FILE} without a colour`, () => {
		expect(page([pay, activeBacklogCard('one', { status: 'someday' })])).toContain(
			'<span class="status">someday</span>'
		);
	});

	it('marks a story that an improvement links to, with a count and the name of the improvement', () => {
		const activeCards = [pay, activeBacklogCard('one'), activeBacklogCard('two', { rank: 20 })];
		const html = renderPage(
			buildStoryMap(settings, activeCards, { one: ['Split the card gateway'] }),
			activeCards,
			NO_VISION,
			ANY_VERSION
		);
		expect(html).toMatch(
			/data-card="one".*<span class="needs-improvement" title="Needs Split the card gateway"><svg .*<\/svg>1 improvement<\/span>/
		);
		expect(noteTag(html, 'two')).not.toBe('');
		expect(html).not.toMatch(/data-card="two"(?:(?!<\/a>).)*needs-improvement/);
	});

	it('names every improvement that links to a story', () => {
		const activeCards = [pay, activeBacklogCard('one')];
		const html = renderPage(
			buildStoryMap(settings, activeCards, { one: ['Split the gateway', 'Test refunds'] }),
			activeCards,
			NO_VISION,
			ANY_VERSION
		);
		expect(html).toContain('title="Needs Split the gateway, Test refunds"');
		expect(html).toContain('</svg>2 improvements</span>');
	});

	it(`leaves the status legend out when ${SETTINGS_FILE} lists no statuses`, () => {
		expect(page([pay], { ...settings, statuses: [] })).not.toContain('Status:');
	});

	it('draws a defect in a cell, in the defect colour', () => {
		expect(page([pay, activeBacklogCard('bug', { type: 'defect' })])).toMatch(
			new RegExp(`class="note story" style="--card-colour: ${RED}"[^>]*data-card="bug"`)
		);
	});

	it('colours a story with the colour of its status', () => {
		expect(
			page([pay, activeBacklogCard('one', { status: 'committed' })], committedInDarkBlue)
		).toMatch(new RegExp(`style="--card-colour: ${DARK_BLUE}"[^>]*data-card="one"`));
	});

	it('names the type on a defect, and not on a story', () => {
		const html = page([
			pay,
			activeBacklogCard('bug', { type: 'defect' }),
			activeBacklogCard('one')
		]);
		expect(html).toContain('<span><span class="type-name small-label">Defect</span>bug</span>');
		expect(html).toContain('<span>one</span>');
	});

	it('keeps a defect in the defect colour whatever its status', () => {
		expect(
			page(
				[pay, activeBacklogCard('bug', { type: 'defect', status: 'committed' })],
				committedInDarkBlue
			)
		).toMatch(new RegExp(`style="--card-colour: ${RED}"[^>]*data-card="bug"`));
	});

	it('shows each status colour and the defect colour in the legend', () => {
		const html = page([pay], committedInDarkBlue);
		expect(html).toContain(`style="--card-colour: ${DARK_BLUE}"></span>Story, committed</span>`);
		expect(html).toContain(`style="--card-colour: ${RED}"></span>Defect</span>`);
	});

	it(`colours a built-in type with the colour ${SETTINGS_FILE} gives it`, () => {
		const greyStories = toSettings({ types: [{ story: 'grey' }], ...STORY_MAP });
		expect(page([pay, activeBacklogCard('one')], greyStories)).toMatch(
			/style="--card-colour: #d9d9d9"[^>]*data-card="one"/
		);
	});

	it(`shows only the extra types ${SETTINGS_FILE} lists`, () => {
		const spikes = toSettings({ types: [{ spike: 'yellow' }], ...STORY_MAP });
		const html = page([pay, activeBacklogCard('one', { type: 'spike' })], spikes);
		expect(html).toMatch(/style="--card-colour: #fde68a"[^>]*data-card="one"/);
		expect(html).toContain('</span>Spike</span>');
		expect(html).not.toContain('Defect');
	});

	it('counts the stories and the defects', () => {
		const bug = activeBacklogCard('bug', { type: 'defect', rank: 20 });
		expect(page([pay, activeBacklogCard('one'), bug])).toContain('1 story, 1 defect.');
	});

	it('counts more than one story', () => {
		expect(page([pay, activeBacklogCard('one'), activeBacklogCard('two', { rank: 20 })])).toContain(
			'2 stories.'
		);
	});

	it('lets a defect move to the step row', () => {
		const html = page([pay, activeBacklogCard('bug', { type: 'defect' })]);
		expect(noteTag(html, 'bug')).not.toContain('data-refuse-step');
	});

	it('tells the browser which column takes a step dropped in its own column', () => {
		const choose = activeBacklogCard('choose', {
			type: 'step',
			slice: null,
			title: 'Choose a dish'
		});
		const cook = activeBacklogCard('cook', { type: 'step', slice: null, rank: 20 });
		const html = page([pay, choose, cook]);
		expect(noteTag(html, 'cook')).toContain(
			'data-own-column-parent="choose" data-own-column-title="Choose a dish"'
		);
	});

	it('shows the Undo button, with what it undoes, only when there is a change to undo', () => {
		const storyMap = buildStoryMap(settings, [pay]);
		expect(renderPage(storyMap, [pay], NO_VISION, ANY_VERSION)).not.toContain('class="undo"');
		expect(
			renderPage(storyMap, [pay], NO_VISION, ANY_VERSION, { undoLabel: 'Undo edit of <Pay>' })
		).toContain(
			'title="Undo edit of &lt;Pay&gt; (⌘Z or Ctrl+Z)">Undo edit of &lt;Pay&gt;</button>'
		);
	});

	it('shows the No slice row only when a story has no slice', () => {
		expect(page([pay, activeBacklogCard('one')])).not.toContain(NO_SLICE);
		expect(page([pay, activeBacklogCard('one', { slice: null })])).toContain(
			'<div class="slice"><h2 class="slice-name">No slice</h2></div>'
		);
	});

	it('shows the goal of a slice beside its name, in the band above the slice', () => {
		expect(page([pay], { ...settings, goals: { first: 'Take a payment' } })).toContain(
			'<div class="slice"><h2 class="slice-name">first</h2><span class="goal markdown">Take a payment</span></div><div class="cell"'
		);
	});

	it('shows bold, italics and code in a goal', () => {
		const goals = { first: '**Take** a *card* payment with `pay()`' };
		expect(page([pay], { ...settings, goals })).toContain(
			'<span class="goal markdown"><strong>Take</strong> a <em>card</em> payment with <code>pay()</code></span>'
		);
	});

	it('shows a link, an image or HTML in a goal as plain text', () => {
		const goals = { first: '[Pay](https://example.com) ![logo](logo.png) <b>now</b>' };
		expect(page([pay], { ...settings, goals })).toContain(
			'<span class="goal markdown">[Pay](https://example.com) ![logo](logo.png) &lt;b&gt;now&lt;/b&gt;</span>'
		);
	});

	it('draws no slice band when there are no slices yet', () => {
		expect(page([pay], { ...settings, slices: [] })).not.toContain('class="slice"');
	});

	it('draws no column of slice names beside the map', () => {
		expect(page([pay])).not.toContain('corner');
	});

	it('draws the steps of an activity in the step row', () => {
		const step = activeBacklogCard('card', { type: 'step', slice: null, title: 'Pay by card' });
		expect(page([pay, step])).toMatch(/class="lane step-lane"[^>]*data-card="card"/);
	});

	it('puts the column count on the map, so a redraw of the map can change it', () => {
		const steps = ['card', 'invoice'].map((id) =>
			activeBacklogCard(id, { type: 'step', slice: null })
		);
		expect(page([pay, ...steps])).toContain('<div class="map" style="--columns: 2">');
	});

	it('links each card to the card dialog', () => {
		expect(page([pay, activeBacklogCard('one')])).toMatch(/data-card="one"[^>]*href="#card=one"/);
	});

	it('tells the browser why a card cannot become a story', () => {
		expect(page([pay, activeBacklogCard('one')])).toContain(
			`data-refuse-cell="Move this activity's 1 story first"`
		);
	});

	it('marks the drag tip so a read-only page can remove it', () => {
		expect(page([pay])).toContain('<span class="drag-tip"> Drag any card to move it.</span>');
	});

	it('shows the vision statement above the map', () => {
		const vision = 'Cooking at **home** is easy.';
		const html = renderPage(buildStoryMap(settings, [pay]), [pay], vision, ANY_VERSION);
		expect(html).toMatch(
			/<div class="vision-statement markdown">.*<p>Cooking at <strong>home<\/strong> is easy.<\/p>/s
		);
		expect(html).not.toContain('Create a vision');
	});

	it('invites the reader to create a vision when there is none', () => {
		expect(page([pay])).toContain('<a class="link" href="/vision">Create a vision</a>');
	});
});
