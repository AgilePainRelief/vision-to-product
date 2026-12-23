// The class names that the drawing code writes and the browser scripts find. It imports nothing.

export const VISION_STATEMENT_CLASS = 'vision-statement';
export const LEGEND_CLASS = 'legend';
export const DRAG_TIP_CLASS = 'drag-tip';
export const DROP_HINT_CLASS = 'drop-hint';
export const MAP_CLASS = 'map';
export const BACKLOG_LIST_CLASS = 'backlog-list';
export const ACTIVITY_LANE_CLASS = 'activity-lane';
export const STEP_LANE_CLASS = 'step-lane';
export const COMPONENT_LANE_CLASS = 'component-lane';
export const CELL_CLASS = 'cell';
export const NOTE_CLASS = 'note';
export const GOAL_CLASS = 'goal';
export const SLICE_LIST_CLASS = 'slice-list';
export const ROW_CLASS = 'row';

export function byClass(className: string): string {
	return `.${className}`;
}
