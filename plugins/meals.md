# Plugin: Meals & Requests

```json
{ "id": "meals", "title": "Meals & Requests", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** Tonight's dinner, tomorrow's, and the latest request — the two-way tile that makes the board a conversation.

**Data needs.** Meals-category items: bucket `week` dated today/tomorrow, bucket `requests` latest open.

**Render contract.** Three quick lines (Tonight / Tomorrow / Requested) + Open → into the Meals drawer.

**Empty state.** Missing lines are omitted or read "Not planned yet"; a request is never invented to fill the tile.

**Highlight.** A highlighted meal/request sorts first in the drawer and glows the tile.

**Member filter.** Applies; Together meals always show (most are).

**Privacy.** Dietary/health detail stays household-private; generic dish names in shared examples.

**Layout.** Quick tile: three lines, done. Do not pad. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: meals items. Cadence: on change; a weekly prompt to plan is allowed if the household asked for one. Write back: `addItem` (bucket week/requests/favourites) when told a plan or a request. Never order food, never present a request as agreed until the other adult confirms it.
