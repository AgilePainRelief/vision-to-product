import {
	type Element,
	type Node,
	attributeOf,
	elementsIn,
	hasClass,
	isElement
} from './htmlTree.ts';

const NOT_READ = ['svg', 'script', 'style'];
const NEXT_TO_EACH_OTHER = ' · ';

function choicesOf(select: Element): string {
	const options = elementsIn(select);
	const selected = options.find((option) => attributeOf(option, 'selected') !== null) ?? options[0];
	const labels = options.map((option) =>
		option === selected ? `*${inlineText(option)}*` : inlineText(option)
	);
	return `[${labels.join(' | ')}]`;
}

function buttonText(button: Element, text: string): string {
	const label = `[${text || (attributeOf(button, 'aria-label') ?? '')}]`;
	return attributeOf(button, 'disabled') === null ? label : `${label} (off)`;
}

function swatchText(swatch: Element): string {
	return `■ ${(attributeOf(swatch, 'style') ?? '').replace('--card-colour: ', '')} `;
}

function elementText(element: Element): string {
	const text = joined(element.childNodes);
	switch (element.tagName) {
		case 'a':
			return `${text} → ${attributeOf(element, 'href') ?? ''}`;
		case 'button':
			return buttonText(element, text);
		case 'code':
			return `\`${text}\``;
		case 'strong':
			return `**${text}**`;
		case 'em':
			return `*${text}*`;
		case 'img':
			return `(image "${attributeOf(element, 'alt') ?? ''}" from ${attributeOf(element, 'src') ?? ''})`;
		case 'input':
			return `[${attributeOf(element, 'value') ?? ''}]`;
		case 'select':
			return choicesOf(element);
	}
	if (hasClass(element, 'swatch')) return swatchText(element);
	if (hasClass(element, 'status')) return `(${text})`;
	const title = attributeOf(element, 'title');
	if (hasClass(element, 'needs-improvement')) return `${text} (${title ?? ''})`;
	return text === '' && title !== null ? `(${title})` : text;
}

function joined(nodes: Node[]): string {
	let line = '';
	let isAfterElement = false;
	for (const node of nodes) {
		const text = inlineText(node);
		if (text === '') continue;
		const isBesideElement = isAfterElement && isElement(node) && !/\s$/.test(line);
		line += isBesideElement ? `${NEXT_TO_EACH_OTHER}${text}` : text;
		isAfterElement = isElement(node);
	}
	return line;
}

/** One node as it reads inside a line, with its spaces kept so that neighbours join correctly. */
export function inlineText(node: Node): string {
	if ('value' in node) return node.value.replace(/\s+/g, ' ');
	if (!isElement(node) || NOT_READ.includes(node.tagName)) return '';
	const isHidden =
		attributeOf(node, 'hidden') !== null || attributeOf(node, 'aria-hidden') === 'true';
	if (isHidden) return '';
	return elementText(node);
}

export function lineOf(nodes: Node[]): string {
	return joined(nodes).replace(/ +/g, ' ').trim();
}
