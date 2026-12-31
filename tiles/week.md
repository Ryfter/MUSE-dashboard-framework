# Tile: This Week · Day by Day

```json
{ "id": "week", "title": "This Week · Day by Day", "kind": "tile", "span": "2x2", "resizable": true }
```

**Purpose.** Rolling seven days from today, expandable per day, owner dots, add-to-day. The planning surface.

**Data needs.** Dated open items within today+6 (done per Show done); recurring dates only when they fall in the window.

**Render contract.** Day rows (today first, emphasized), item rows inside, expand/collapse, + add to a specific day.

**Empty state.** An empty day says "Nothing scheduled"; an empty week says so once, plainly. Never backfill a quiet week with distant items.

**Highlight.** Highlighted items sort first within their day and glow; a day containing one is marked.

**Member filter.** Applies per item; Together always shows. Days with no matching items still render (the week shape is the point) unless filtered view chooses otherwise — say which.

**Firmness and planning.** With the optional modules on, tentative items never read as solid. Unconfirmed plan/meal requests are off-board entirely until the other adult confirms — they never appear here, tentative or otherwise.

**Privacy.** School/work entries: days, times, places only. No enrollment, grades, or confidential detail, ever.

**Layout.** Slides up beside shorter tiles; height follows the busiest visible days. Bottoms need not be even. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this tile's information

> Read: dated items in the window. Cadence: on change; a weekly look-ahead sweep may flag (not move) items about to enter the window. Write back: `addItem` with explicit date/owner when told. Never reschedule anything on your own, never duplicate joint plans per calendar, never pull in a full calendar the person did not ask to mirror. Sources: [SOURCES.md](../SOURCES.md).
