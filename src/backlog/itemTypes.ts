// The card types. No imports, so the browser scripts can bundle it. Format: docs/card-format.md

export const SLICE_ROW_TYPES = ['story', 'defect'] as const;
export const ITEM_TYPES = ['activity', 'step', ...SLICE_ROW_TYPES] as const;

export type ItemType = (typeof ITEM_TYPES)[number];

export function inSliceRows(type: ItemType): boolean {
	return SLICE_ROW_TYPES.some((rowType) => rowType === type);
}
