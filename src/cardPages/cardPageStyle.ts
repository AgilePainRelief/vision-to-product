// The style that the story map, the product backlog and the engineering map share.

export const CARD_PAGE_STYLE = `
	.stacked-properties { align-self: flex-end; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
	.due { font-size: 11px; font-weight: 700; }
	.type-name { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
	.status { padding: 1px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; background: rgb(255 255 255 / 0.7); color: var(--ink-muted); box-shadow: inset 0 0 0 1px var(--hairline); }
	.status.colour-0 { background: hsl(36 84% 93%); color: hsl(28 78% 24%); }
	.status.colour-1 { background: hsl(120 17% 90%); color: hsl(120 17% 15%); }
	.status.colour-2 { background: hsl(350 70% 94%); color: hsl(350 60% 30%); }
	.status.colour-3 { background: hsl(265 50% 94%); color: hsl(265 40% 30%); }
	.legend { margin: 0 0 20px; color: var(--ink-muted); display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
	.swatch { display: inline-block; width: 14px; height: 14px; margin-right: 6px; vertical-align: -3px; border-radius: 3px; box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); }
	.map { display: grid; grid-template-columns: repeat(var(--columns), var(--column)); align-items: start; width: max-content; }
	.backbone { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; grid-template-rows: auto auto; position: sticky; top: 0; z-index: 1; background: #fff; }
	.lane, .cell { box-sizing: border-box; padding: 12px var(--gutter) 12px 0; border-bottom: 1px solid var(--hairline); }
	.map + .about { border-top: 0; }
	.note { display: flex; flex-direction: column; justify-content: center; min-height: 64px; box-sizing: border-box; padding: 10px 12px; border-radius: var(--radius); color: var(--ink); box-shadow: 0 1px 3px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08); overflow-wrap: anywhere; }
	a.note { text-decoration: none; cursor: grab; }
	a.note:hover, a.note:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	.note.dragging { opacity: 0.4; }
	.activity, .component { width: calc(var(--column) - var(--gutter)); font-weight: 600; text-align: center; }
	.drop-target { background: hsl(210 60% 96%); }
	.drop-hint { position: fixed; z-index: 2; margin: 0; padding: 4px 8px; border-radius: var(--radius); background: var(--ink); color: #fff; pointer-events: none; }
	.drop-hint.refused { background: var(--accent); }
	.no-map { max-width: 48rem; font-size: 15px; }
	.no-map a { color: var(--accent); }
	.slice, .horizon { grid-column: 1 / -1; display: flex; align-items: baseline; gap: 12px; min-width: 0; padding: 16px var(--gutter) 0 0; white-space: nowrap; }
	.slice-name, .horizon-name { flex: none; margin: 0; font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; }
	:is(.slice-name, .horizon-name)::first-letter { text-transform: uppercase; }
	.goal { min-width: 0; overflow: hidden; text-overflow: ellipsis; font: 13px/1.4 'Noto Sans Variable', 'Noto Sans', system-ui, sans-serif; color: var(--ink-muted); }
	.goal strong { color: var(--ink); }
	.goal code { padding: 1px 4px; border-radius: 4px; background: var(--code-background); font-size: 12px; }
	.cell { display: flex; flex-direction: column; gap: 10px; align-self: stretch; min-height: 64px; }
	dialog.card header { display: flex; flex-direction: column; gap: 6px; margin-right: 88px; padding: 16px 20px; border-radius: var(--radius); }
	dialog.card .status { align-self: flex-start; }
	dialog.card .type { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
	dialog.card dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 16px 0; }
	dialog.card dt { color: var(--ink-muted); }
	dialog.card dd { margin: 0; }
	dialog.card .needs { display: flex; align-items: center; gap: 4px; }
	dialog.card .improvements { display: flex; flex-direction: column; gap: 2px; }
	dialog.card h2 { font: 600 18px/1.2 'Crimson Pro Variable', 'Crimson Pro', Georgia, serif; margin: 24px 0 8px; padding-bottom: 4px; border-bottom: 1px solid var(--hairline); }
	dialog.card section { font-size: 14px; line-height: 1.5; }
	dialog.card pre, dialog.card code { font-size: 12px; background: var(--code-background); border-radius: 4px; }
	dialog.card code { padding: 1px 4px; }
	dialog.card pre { padding: 8px 12px; overflow-x: auto; }
	dialog.card pre code { padding: 0; }
	dialog.card .empty { color: var(--ink-muted); font-style: italic; }
`;
