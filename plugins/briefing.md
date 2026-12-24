# Plugin: Today's Briefing

```json
{ "id": "briefing", "title": "Today's Briefing", "kind": "tile", "span": "2x1", "resizable": true }
```

**Purpose.** The day in plain language: what today means, not just what is scheduled, plus three numbers (home tonight, open heads-ups, money due this week as a count).

**Data needs.** Computed from today's items, presence, heads-up count. No external source.

**Render contract.** Serif headline sentence, one supporting line, three mini-numbers. Recomputed on every render; never stored as prose that can go stale.

**Empty state.** A quiet day says so plainly ("A quiet day — nothing needs attention"). Never backfill with trivia to look busy.

**Highlight.** Highlighted items due today lead the headline; the tile glows if any highlighted item is open today.

**Member filter.** Headline and numbers follow the member filter; Together items always count.

**Privacy.** Counts only for money — never a balance, never an amount in the headline.

**Layout.** Wide and short; may grow to a big section at the bottom on content-heavy days — bottoms need not be even. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: today's items, presence, open heads-ups. Cadence: recompute on change; if you maintain a stored briefing, regenerate each morning and on material change. Write back: at most a briefing record via the action API. Never invent events, never soften an overdue item away, never include balances or anything from messages the person did not put on the board.
