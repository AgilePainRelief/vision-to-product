// Turns a page's HTML into text that a person can read and approve.

import {
	type Element,
	type Node,
	attributeOf,
	bodyOf,
	elementsIn,
	findAll,
	fragmentOf,
	hasClass,
	isElement
} from './htmlTree.ts';
import { lineOf } from './inlineText.ts';
import { backlogText, gridText } from './mapText.ts';

const BLOCK_TAGS =
	'article details div dl figcaption figure footer form h1 h2 h3 header label li main nav ol p pre section summary textarea ul'.split(
		' '
	);

function isBlock(node: Node): node is Element {
	return isElement(node) && BLOCK_TAGS.includes(node.tagName);
}

function indented(text: string, indent: string): string {
	return text.replaceAll(/\n(?=[^\n])/g, `\n${indent}`);
}

function rawText({ childNodes }: { childNodes: Node[] }): string {
	return childNodes
		.map((node) => ('value' in node ? node.value : isElement(node) ? rawText(node) : ''))
		.join('');
}

function listText(list: Element): string {
	return elementsIn(list)
		.map((entry) => `- ${indented(blocksIn(entry.childNodes).join('\n'), '  ')}`)
		.join('\n');
}

function propertiesText(list: Element): string {
	return elementsIn(list)
		.map((part) => (part.tagName === 'dt' ? `\n${lineOf([part])}: ` : lineOf([part])))
		.join('')
		.trim();
}

function textBoxText(box: Element): string {
	const hint = attributeOf(box, 'placeholder');
	const text = rawText(box) || (hint === null ? '' : `(hint) ${hint}`);
	return `  | ${text.replaceAll('\n', '\n  | ')}`;
}

function blocksOf(block: Element): string[] {
	if (hasClass(block, 'map')) return [gridText(block)];
	if (hasClass(block, 'backlog-list')) {
		const messages = block.childNodes.filter((node) => isElement(node) && node.tagName === 'p');
		return [...blocksIn(messages), backlogText(block)];
	}
	const heading = /^h(\d)$/.exec(block.tagName)?.[1];
	if (heading) return [`${'#'.repeat(Number(heading))} ${lineOf(block.childNodes)}`];
	if (block.tagName === 'ul' || block.tagName === 'ol') return [listText(block)];
	if (block.tagName === 'dl') return [propertiesText(block)];
	if (block.tagName === 'pre') return [`    ${indented(rawText(block).trimEnd(), '    ')}`];
	if (block.tagName === 'textarea') return [textBoxText(block)];
	const blocks = blocksIn(block.childNodes);
	const isHidden = attributeOf(block, 'hidden') !== null && blocks.length > 0;
	return isHidden ? [`(hidden: ${attributeOf(block, 'aria-label') ?? ''})`, ...blocks] : blocks;
}

function blocksIn(nodes: Node[]): string[] {
	const blocks: string[] = [];
	let line: Node[] = [];
	const endLine = (): void => {
		const text = lineOf(line);
		if (text !== '') blocks.push(text);
		line = [];
	};
	for (const node of nodes) {
		if (!isBlock(node)) {
			line.push(node);
			continue;
		}
		endLine();
		blocks.push(...blocksOf(node));
	}
	endLine();
	return blocks;
}

const FRAME = ['skip-link', 'sidebar', 'topbar', 'about'];

function partOf(html: string, name: string): Element {
	const [part] = findAll(bodyOf(html), (element) => hasClass(element, name));
	if (!part) throw new Error(`The page has no ${name}`);
	return part;
}

function textOf(nodes: Node[]): string {
	return blocksIn(nodes).join('\n\n');
}

export function contentText(html: string): string {
	const isFrame = (node: Node) => isElement(node) && FRAME.some((name) => hasClass(node, name));
	return textOf(bodyOf(html).childNodes.filter((node) => !isFrame(node)));
}

export function sidebarText(html: string): string {
	return textOf([partOf(html, 'sidebar')]);
}

export function placeText(html: string): string {
	const isCurrent = (element: Element) => attributeOf(element, 'aria-current') !== null;
	const current = findAll(partOf(html, 'sidebar'), isCurrent).map((link) =>
		lineOf(link.childNodes)
	);
	const breadcrumb = findAll(partOf(html, 'topbar'), ({ tagName }) => tagName === 'li');
	return [
		`Selected in the sidebar: ${current.join(', ')}`,
		`Breadcrumb: ${breadcrumb.map((step) => lineOf(step.childNodes)).join(' › ')}`,
		textOf([partOf(html, 'about')])
	].join('\n\n');
}

export function partText(html: string, className: string): string {
	return textOf([partOf(html, className)]);
}

export function fragmentText(html: string): string {
	return textOf(fragmentOf(html).childNodes);
}

export function propertyListText(html: string): string {
	return textOf(findAll(fragmentOf(html), ({ tagName }) => tagName === 'dl'));
}

function undoText(html: string): string {
	const [undo] = findAll(bodyOf(html), (element) => hasClass(element, 'undo'));
	return undo ? lineOf([undo]) : '(no Undo button)';
}

export function boardText(html: string): string {
	const boards = ['map', 'backlog-list', 'board'];
	const isBoard = (element: Element) => boards.some((name) => hasClass(element, name));
	return `${textOf(findAll(bodyOf(html), isBoard))}\n\n${undoText(html)}`;
}

function titleAndSections(html: string): string[] {
	const isPart = (element: Element) =>
		element.tagName === 'h1' || hasClass(element, 'board-section');
	return findAll(bodyOf(html), isPart).map((part) => textOf([part]));
}

export function changedSectionsText(html: string, htmlBefore: string): string {
	const before = titleAndSections(htmlBefore);
	const changed = titleAndSections(html).filter((part) => !before.includes(part));
	return [...changed, undoText(html)].join('\n\n');
}
