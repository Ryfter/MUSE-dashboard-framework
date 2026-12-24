# Plugin: Heads-Up & Action Needed

```json
{ "id": "heads-up", "title": "Heads-Up & Action Needed", "kind": "tile", "span": "2x2", "resizable": true }
```

**Purpose.** The action list: open items flagged heads-up, overdue, or due within two days, with check-off. The tile that earns the board its keep.

**Data needs.** Items (any category) meeting the heads-up rule; done items only when Show done is on.

**Render contract.** Item rows with done checkbox, highlight toggle, owner dot, when, source. Count badge in the header. + Add shortcut.

**Empty state.** "All clear — nothing waiting on attention." Celebrate it; do not manufacture urgency.

**Highlight.** Highlighted items sort first and glow; the section glows while any are present.

**Member filter.** Applies fully; Together items always show.

**Privacy.** Titles here are action-shaped and sensitive ("call the clinic"). Generic labels in any shared example; never copy real titles into a spec or issue.

**Layout.** Grows with its list; a long list scrolls inside the tile rather than stretching the row. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: all open items; also, when Me or Spouse mentions something actionable in chat, capture it. Cadence: on change; a morning sweep for overdue/due-soon is allowed. Write back: `addItem`/`updateItem` via the action API, one fact per item, owner explicit. Never mark something done you did not see completed, never duplicate a joint item per person, never add financial amounts beyond what the person stated.
