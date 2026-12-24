# Plugin: Right Now / Next Up

```json
{ "id": "clock-next-up", "title": "Right Now / Next Up", "kind": "tile", "span": "1x2", "resizable": true }
```

**Purpose.** Clock, day progress, and the next dated item with a relative countdown — orientation, not information.

**Data needs.** Computed: local time (configured timezone) + next open dated item.

**Render contract.** Time, day-progress bar, date line, divider, next item title + "in 2 days" style detail.

**Empty state.** No upcoming item: "Nothing scheduled" — an honest, calm state.

**Highlight.** If the next item is highlighted, it carries its glow and ★ pill here.

**Member filter.** Next-up follows the member filter (Together always eligible). Clock ignores it.

**Privacy.** None beyond the item title already on the board.

**Layout.** Tall and narrow; content top-aligned, progress bar under the clock — do not center the block in a stretched tile. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: open dated items. Cadence: recompute on change; clock ticks locally. Write back: nothing. Never promote a tentative or undated item into "next up" to fill the space.
