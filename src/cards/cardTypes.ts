// What each card type is, and the layer of the map it sits in. The browser scripts bundle it. Format: docs/card-format.md

import { BUILT_IN_TYPES, ENGINEERING_TYPES, type Layer } from './cardFormat.ts';

export function isEngineeringType(type: string): boolean {
	return ENGINEERING_TYPES.some((engineering) => engineering === type);
}

export function isExtraType(type: string): boolean {
	return !BUILT_IN_TYPES.some((builtIn) => builtIn === type) && !isEngineeringType(type);
}

export function layerOf(type: string): Layer {
	return type === 'activity' || type === 'step' ? type : 'story';
}

export function countOf(count: number, type: string): string {
	const plural = `${type.replace(/([^aeiou])y$/, '$1ie')}s`;
	return `${count} ${count === 1 ? type : plural}`;
}
