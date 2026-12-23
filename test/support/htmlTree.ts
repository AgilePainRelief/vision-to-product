import { type DefaultTreeAdapterTypes, parse, parseFragment } from 'parse5';

export type Node = DefaultTreeAdapterTypes.ChildNode;
export type Element = DefaultTreeAdapterTypes.Element;

export function isElement(node: Node): node is Element {
	return 'tagName' in node;
}

export function elementsIn({ childNodes }: { childNodes: Node[] }): Element[] {
	return childNodes.filter(isElement);
}

export function attributeOf(element: Element, name: string): string | null {
	return element.attrs.find((attribute) => attribute.name === name)?.value ?? null;
}

export function hasClass(element: Element, name: string): boolean {
	return (attributeOf(element, 'class') ?? '').split(/\s+/).includes(name);
}

export function findAll(
	parent: { childNodes: Node[] },
	matches: (element: Element) => boolean
): Element[] {
	return elementsIn(parent).flatMap((element) => [
		...(matches(element) ? [element] : []),
		...findAll(element, matches)
	]);
}

export function bodyOf(html: string): Element {
	const [body] = findAll(parse(html), ({ tagName }) => tagName === 'body');
	if (!body) throw new Error('The page has no body');
	return body;
}

export function fragmentOf(html: string): { childNodes: Node[] } {
	return parseFragment(html);
}
