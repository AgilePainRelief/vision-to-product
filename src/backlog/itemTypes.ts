// The built-in card types, and the layer of the map each type sits in. No imports, so the browser scripts can bundle it. Format: docs/card-format.md

export const BUILT_IN_TYPES = ['activity', 'step', 'story'] as const;

export type Layer = (typeof BUILT_IN_TYPES)[number];

export function isExtraType(type: string): boolean {
	return !BUILT_IN_TYPES.some((builtIn) => builtIn === type);
}

export function layerOf(type: string): Layer {
	return type === 'activity' || type === 'step' ? type : 'story';
}

export function countOf(count: number, type: string): string {
	const plural = `${type.replace(/([^aeiou])y$/, '$1ie')}s`;
	return `${count} ${count === 1 ? type : plural}`;
}
