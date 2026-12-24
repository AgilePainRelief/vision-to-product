// Draws the grid of a map page, and the rows of the product backlog, as text.

import { type Element, attributeOf, elementsIn, findAll, hasClass } from './htmlTree.ts';
import { lineOf } from './inlineText.ts';

const COLUMN_WIDTH = 18;
const BETWEEN_COLUMNS = ' │ ';
const TITLE_WIDTH = 34;
const PLACE_WIDTH = 40;

interface GridCell {
	span: number;
	lines: string[];
}

function wrapped(text: string): string[] {
	const lines: string[] = [];
	for (const word of text.split(' ')) {
		const last = lines.at(-1);
		if (last !== undefined && `${last} ${word}`.length <= COLUMN_WIDTH - 2) {
			lines[lines.length - 1] = `${last} ${word}`;
		} else lines.push(word);
	}
	return lines;
}

function noteLines(note: Element): string[] {
	const details = elementsIn(note).flatMap((part) =>
		hasClass(part, 'stacked-properties') ? elementsIn(part) : [part]
	);
	const [first = '', ...rest] = details.flatMap((part) => wrapped(lineOf([part])));
	return [`▪ ${first}`, ...rest.map((line) => `  ${line}`)];
}

function gridCell(element: Element): GridCell {
	const span = Number(/--steps: (\d+)/.exec(attributeOf(element, 'style') ?? '')?.[1] ?? 1);
	return { span, lines: elementsIn(element).flatMap(noteLines) };
}

function widthOf({ span }: GridCell): number {
	return span * COLUMN_WIDTH + (span - 1) * BETWEEN_COLUMNS.length;
}

function rowText(cells: GridCell[]): string {
	const height = Math.max(1, ...cells.map(({ lines }) => lines.length));
	return Array.from({ length: height }, (_line, index) =>
		cells
			.map((cell) => (cell.lines[index] ?? '').padEnd(widthOf(cell)))
			.join(BETWEEN_COLUMNS)
			.trimEnd()
	).join('\n');
}

function bandText(band: Element): string {
	return `── ${lineOf(band.childNodes)}`;
}

function isBand(element: Element): boolean {
	return hasClass(element, 'slice') || hasClass(element, 'horizon');
}

export function gridText(map: Element): string {
	const columns = Number(/--columns: (\d+)/.exec(attributeOf(map, 'style') ?? '')?.[1]);
	const divider = Array.from({ length: columns }, () => '─'.repeat(COLUMN_WIDTH)).join('─┼─');
	const parts = elementsIn(map).flatMap((part) =>
		hasClass(part, 'backbone') ? elementsIn(part) : [part]
	);
	const rows: string[] = [];
	let cells: GridCell[] = [];
	for (const part of parts) {
		if (isBand(part)) {
			rows.push(bandText(part));
			continue;
		}
		cells.push(gridCell(part));
		if (cells.reduce((total, { span }) => total + span, 0) < columns) continue;
		rows.push(`${rowText(cells)}\n${divider}`);
		cells = [];
	}
	if (cells.length > 0) throw new Error('The map has a row with too few cells');
	return rows.join('\n');
}

function storyRow(row: Element, position: number): string {
	const [title = '', place = ''] = findAll(row, ({ tagName }) => tagName === 'a').map((link) =>
		lineOf(link.childNodes)
	);
	const properties = lineOf(findAll(row, (part) => hasClass(part, 'stacked-properties')));
	const columns = [title.padEnd(TITLE_WIDTH), place.padEnd(PLACE_WIDTH), properties];
	return `${String(position).padStart(3)}  ${columns.join('  ')}`.trimEnd();
}

export function backlogText(list: Element): string {
	let position = 0;
	return findAll(list, (part) => isBand(part) || hasClass(part, 'row'))
		.map((part) => (isBand(part) ? bandText(part) : storyRow(part, ++position)))
		.join('\n');
}
