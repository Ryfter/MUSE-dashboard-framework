# Plugin: ★ Highlighted strip

```json
{ "id": "highlighted", "title": "★ Highlighted strip", "kind": "strip", "span": "full width", "resizable": false }
```

**Purpose.** Open items either adult flagged as more important, pinned at the head of the dashboard regardless of date — the one deliberate exception to the now-plus-a-week window.

**Data needs.** Items with `highlighted: true` and not done, any category, any date.

**Render contract.** Full-width strip above the mosaic: count pill + item rows (checkbox, title, owner dot, when). Unflagging or completing an item removes it immediately.

**Empty state.** Hides itself completely when nothing is highlighted. An empty strip is never rendered as a placeholder.

**Highlight.** This plugin *is* the highlight surface. Items keep their gold glow and ★ pill here.

**Member filter.** Applies: filtering to a person shows their highlighted items plus Together ones.

**Privacy.** Highlighted items are the most screenshot-sensitive on the board. Specs and screenshots use generic labels only.

**Layout.** Always first, always full width; height is exactly its rows. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: all open items. Cadence: on every board change (no external source). Write back: nothing — this strip is derived. Never highlight or unhighlight on your own judgment; only when Me or Spouse says so ("highlight that"), via `setItemHighlighted`. If asked what is highlighted, list exactly what the strip shows.
