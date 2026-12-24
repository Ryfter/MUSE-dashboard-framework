# Plugin: Tonight · House Pulse

```json
{ "id": "house-pulse", "title": "Tonight · House Pulse", "kind": "tile", "span": "1x2", "resizable": true }
```

**Purpose.** Tonight at a glance: dinner, who is home/out, and tonight's items.

**Data needs.** Meals items dated today (bucket `week`), presence, items dated today.

**Render contract.** Stacked label/value rows: Dinner, Home, Out, Tonight. Presence badge ("3/4 home") in the header.

**Empty state.** Each row says what is missing and where to fix it ("Not planned yet — add it in the Meals drawer"; "presence not set"). Never invent a dinner or a presence.

**Highlight.** Highlighted tonight items sort first in the Tonight row and glow the tile.

**Member filter.** Presence rows dim for non-selected members; tonight items filter, Together always shows.

**Privacy.** Presence is coarse (home/out/working) with a staleness timestamp. No locations, no live tracking, no arrival predictions presented as fact.

**Layout.** The classic too-long tile: shrink to its rows, top-aligned, never vertically centered; shorter neighbors slide up beside it. Bottoms need not be even. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: today's meals item, presence records, today's items. Cadence: on change; presence only when a person or their assistant reports it. Write back: `setPresence` with timestamp when told; dinner via `addItem` in meals when told. Never infer presence from calendars, messages, or devices unless the household explicitly set that up — and then label the source. Never include where someone is, only home/out.
