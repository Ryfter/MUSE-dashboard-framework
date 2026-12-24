# Plugin: <Title>

<!--
Copy this file to plugins/<your-id>.md and fill in every section.
Generic labels only: Me / Spouse / Child 1 / Child 2 / Pets (Pet 1,
Pet 2). No real names, places, amounts, or schedules — see
PRIVACY-CHECKLIST.md. The prompt section is mandatory.
-->

```json
{ "id": "<kebab-case-id>", "title": "<Title>", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** One or two sentences: what question does this tile
answer at a glance? Why does it earn mosaic space over living in a
drawer? (Now + about a week, big-deal only — if it cannot justify
itself against that, propose it as a drawer instead.)

**Data needs.** Item categories it reads, presence/med log/money
snapshot, and/or external sources. Name each external source, its
terms (free? key? rate limits?), and what happens when it is down.

**Render contract.** Exactly what shows, in what order, what is
tappable, and what tapping does. Include a text mock or example with
generic labels:

```
┌─────────────────────────┐
│ <TILE LABEL>            │
│ Example line for Me     │
│ Example line · Together │
└─────────────────────────┘
```

**Empty state.** What it says with no data. Must be honest and
specific; hiding itself is allowed only if stated here. No filler
fiction, no sample data presented as real.

**Highlight.** How highlighted items behave (sort first / section
glow), or why highlight does not apply (ambient tiles only).

**Member filter.** Filter items / dim non-selected / ignore — and
confirm filtering to a person still shows Together items.

**Privacy.** What must never enter this plugin's data, and what must
never leave the household in screenshots or shared specs. Answer the
PRIVACY-CHECKLIST.md questions for this plugin specifically.

**Layout.** Default span and why; how it behaves long and short.
Tiles are content-sized and top-aligned; tile bottoms do NOT have to
be even (preferable, never required) — never stretch or vertically
center content to match a neighbor.

## Prompt — pulling in this plugin's information

> The exact prompt a household's assistant runs to keep this plugin
> true. State: what to read (board categories, authorized external
> sources), how often (least frequent cadence that stays true), what
> to write back through the action API in DATA-MODEL.md (one fact,
> one item; joint plans are one Together item), and what never to
> include. Include the honesty rules: stale or unavailable sources
> are labeled with timestamps, never invented or backfilled; never
> highlight on the assistant's own judgment.

## Example data

Two or three example items in the DATA-MODEL.md schema, generic
labels only:

```json
{ "title": "Example item", "category": "<category>", "who": "together",
  "date": null, "done": false, "highlighted": false }
```
