# Tile: Drawers (all seven)

```json
{ "id": "drawers", "title": "Drawers (all seven)", "kind": "drawer", "span": "—", "resizable": false }
```

**Purpose.** Discoverable depth: Finances, Children & School, Meals & Food, Home & Car, Pets, Family Dates, Classes / Work. Everything that is not now-plus-a-week lives here, one tap away.

**Data needs.** Items by category; Finances adds the money snapshot (drawer-only); Family Dates adds recurring dates rolling forward; Pets shares the med log with the tile.

**Render contract.** Right-edge rail tabs with open-count badges (bottom dock on phones); slide-out panel with subtitle, item rows, add/edit. All view groups the same categories, money last.

**Empty state.** Each drawer says "Nothing here yet" plainly. Counts reflect open items only.

**Highlight.** A drawer containing a highlighted item glows: rail tab, open drawer, and its All-view group. Highlighted sorts first inside.

**Member filter.** Applies inside every drawer; Family (together) items always show with a person's filter.

**Privacy.** Finances: balances only inside the drawer, never on the dashboard, never in screenshots/specs. Classes/Work: days, times, places only. An optional separate Work drawer holds work days and times only. Family Dates: birthdays surface on the dashboard only when soon.

**Layout.** Drawers are overlays, not mosaic tiles; content top-aligned, panel scrolls. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this tile's information

> Read: items by category. Cadence: on change; Family Dates roll forward automatically by date math, not assistant edits. Write back: `addItem`/`updateItem` per category when told; money snapshot only from figures the person provided, timestamped. Never move money, pay a bill, or file anything from the board; never put a balance in a tile, briefing, or notification. Sources: [SOURCES.md](../SOURCES.md).
