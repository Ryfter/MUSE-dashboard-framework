# Tile: Children & School

```json
{ "id": "school", "title": "Children & School", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** Next school items for Child 1 / Child 2 — dates, forms, rides, deadlines — without becoming a school portal.

**Data needs.** Children-category open items, soonest first.

**Render contract.** Quick lines: relative date + title, owner dot; Open → into the Children & School drawer.

**Empty state.** "Nothing coming up" when empty. Never mirror a whole school calendar to look full.

**Highlight.** Highlighted school items sort first and glow the tile.

**Member filter.** Applies; filtering to Child 1 shows theirs plus Together.

**Privacy.** Highest-sensitivity category: no school names, teacher names, grades, or identifying detail in shared specs/screenshots. On the household's own board, keep titles minimal.

**Layout.** Quick tile beside meals; natural height. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this tile's information

> Read: children-category items; school notices only from sources the adults authorized. Cadence: on change; deadline sweep weekly. Write back: `addItem` with date/owner when told. Never include grades, disciplinary, health, or custody detail; never message a school or teacher from the board. Weekly watch pattern: [SOURCES.md](../SOURCES.md).
