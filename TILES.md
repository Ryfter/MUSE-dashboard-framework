# Tiles: the board is a registry of tiles

The board is not one fixed page. It is a **registry of tiles**
arranged in a mosaic, plus drawers on the rail. Each tile is
a small, self-describing unit: what it shows, what data it needs, how
big it wants to be, how it behaves when empty, and — the part that
makes an AI-maintained board work — **the prompt an assistant uses to
pull in and refresh its information**.

That last piece is the point. A tile is not just a rendering; it is
a rendering *plus* a standing instruction for keeping it true. Anyone
can propose a new tile by writing one spec file (see
[CONTRIBUTING.md](CONTRIBUTING.md) and
[tiles/TEMPLATE.md](tiles/TEMPLATE.md)) — no code required to
recommend one, and the prompt is what a household's assistant actually
runs.

> **Terminology:** a *tile* is a dashboard section — a spec plus the
> assistant prompt that keeps it current. The word *plugin* is reserved
> for a possible future code-level integration (a real installable
> extension), not for tiles. If you are proposing a section for the
> board, you are proposing a tile.

## The tile spec

Every tile declares:

| Field | Meaning |
|---|---|
| `id` | Stable kebab-case identifier (`house-pulse`). Never reused for a different tile. |
| `title` | Display label, generic (Me / Spouse / Child 1 / Child 2 / Pets — never real names in a shared spec). |
| `kind` | `tile` (mosaic), `strip` (full-width, head of dashboard), or `drawer` (rail + slide-out). |
| `span` | Default mosaic size hint, e.g. `2x1`, `1x2`. A hint, not a promise — see layout rules. |
| `resizable` | Whether the viewer can cycle its size (⤢). Default `true` for tiles. |
| `data` | What it reads: item categories, presence, med log, money snapshot, or an external source (named, with its terms). |
| `render` | The render contract: what the tile shows, in what order, what is tappable. |
| `empty` | Empty-state behavior. Honest and specific ("Nothing on the board"), never filler fiction. May hide itself only if the spec says so (the highlighted strip does). |
| `highlight` | How highlighted items behave here: sort first, glow the section, or not applicable (ambient tiles). |
| `memberFilter` | How the member pills affect it: filter items, dim non-selected, or ignore (weather, clock). Pills are All / Family / individuals / Pets; filtering to a person always still shows Family (together) items. |
| `privacy` | What must never enter this tile's data, and what must never leave the household if it is shared/screenshotted. |
| `prompt` | The assistant prompt that pulls in / refreshes this tile's information (below). |

### The prompt section (required)

Every tile spec carries a copy-paste prompt for the household's
assistant. It must state:

1. **What to read** — which board items/categories, which external
   source, which messages/calendar the person has authorized
   ([SOURCES.md](SOURCES.md) lists recommended sources).
2. **How often** — on change, each morning, weekly, only when asked.
   Default to the least frequent cadence that keeps it true.
3. **What to write back** — through the action API in
   [DATA-MODEL.md](DATA-MODEL.md) (`addItem`, `updateItem`,
   `setPresence`, …), never by editing around it. One fact, one item;
   joint plans are one Together item, never duplicated per person.
4. **What never to include** — the tile's privacy exclusions, stated
   in the prompt itself so the assistant cannot drift.
5. **Honesty rules** — if the source is unavailable or stale, say so
   on the tile (with a timestamp); never invent, backfill, or present
   sample data as real. Never highlight an item on the assistant's own
   judgment — highlight is a human flag.

### Manifest example

A tile can also be described as JSON, for registries and tooling:

```json
{
  "id": "house-pulse",
  "title": "Tonight · House Pulse",
  "kind": "tile",
  "span": "1x2",
  "resizable": true,
  "data": { "categories": ["meals"], "presence": true, "items": "today" },
  "empty": "Say what is missing and where to add it; never invent a dinner or a presence.",
  "highlight": "Highlighted items sort first; section glows when one is present.",
  "memberFilter": "Presence rows dim for non-selected members; items filter, Together always shows.",
  "privacy": "Presence is coarse (home/out) with a timestamp. No locations, no tracking detail.",
  "prompt": "See tiles/house-pulse.md — the prompt section is the source of truth."
}
```

The markdown spec in `tiles/<id>.md` is canonical; the manifest is
a summary of it. If they disagree, the markdown wins.

## The registry

A household enables, disables, and reorders tiles in config — the
board is the registry rendered in order:

```js
// starter/app.js
const TILES = [
  { id: "highlighted", kind: "strip",  span: "full", enabled: true,  render: renderHighlighted },
  { id: "briefing",    kind: "tile",   span: "2x1",  enabled: true,  render: renderBriefing },
  { id: "weather",     kind: "tile",   span: "1x1",  enabled: true,  render: renderWeather },
  // …one entry per tile; set enabled: false to drop a tile,
  // reorder the array to reorder the mosaic.
];
```

Rules of the registry:

- **Order is presentation.** The mosaic flows in registry order
  (dense auto-flow packs around spans). Put the briefing early;
  ambient tiles (weather, clock) stay small and late-early, never
  leading.
- **Disabling is honest.** A disabled tile renders nothing and its
  data prompt does not run. Dropping a tile you have no real data for
  is preferred over feeding it fiction.
- **Drawers register separately** (`DRAWERS` in the starter) but
  follow the same spec; see [tiles/drawers.md](tiles/drawers.md).
  Money stays in its drawer and last in All view regardless of order.
- **Per-viewer size overrides** (the ⤢ resize) persist per viewer and
  never change the registry span for anyone else.

## Layout rules every tile obeys

- **Tile bottoms do NOT have to be even.** Even bottoms are
  preferable, never required. Tiles are **content-sized and
  top-aligned**: content starts at the top, a short tile ends where
  its content ends, and no tile stretches or vertically centers its
  content to match a neighbor. A long tile (house pulse, the week)
  shrinks to its content or lets shorter tiles slide up beside it; a
  big tile (today/briefing) may take a large section. Ragged bottoms
  beat padded emptiness.
- **Span is a hint.** The grid clamps spans to the live column count;
  on phones tiles go single-column at natural height.
- **Resizing snaps.** Where drag-resize is built, tiles snap to the
  size detents and guide lines preview the result.
- **Status pills sit under the title**, small and uniform across
  tiles.
- **Now + about a week, big-deal only** (FRAMEWORK principle 1). A
  tile that wants more must justify it — the highlighted strip is
  the one standing exception, because a human flagged it.
- **Highlight and member filter are board-wide contracts**, not
  per-tile inventions: highlighted sorts first and glows; filtering
  to a person keeps Together visible. A tile opts out only where
  the concepts do not apply (weather has no items to highlight).
- **Honest states.** Staleness timestamps on anything that can go
  stale; empty states that say what is missing; no fake sync claims.

## The built-in tiles

| Tile | Spec | Kind | Default span |
|---|---|---|---|
| ★ Highlighted strip | [tiles/highlighted.md](tiles/highlighted.md) | strip | full width |
| Today's Briefing | [tiles/briefing.md](tiles/briefing.md) | tile | 2×1 |
| Weather | [tiles/weather.md](tiles/weather.md) | tile | 1×1 |
| Right Now / Next Up | [tiles/clock-next-up.md](tiles/clock-next-up.md) | tile | 1×2 |
| Heads-Up & Action Needed | [tiles/heads-up.md](tiles/heads-up.md) | tile | 2×2 |
| Tonight · House Pulse | [tiles/house-pulse.md](tiles/house-pulse.md) | tile | 1×2 |
| Pets / Meds | [tiles/pets.md](tiles/pets.md) | tile | 1×1 |
| Family Radar | [tiles/family-radar.md](tiles/family-radar.md) | tile | 2×2 |
| This Week · Day by Day | [tiles/week.md](tiles/week.md) | tile | 2×2 |
| Meals & Cooking | [tiles/meals.md](tiles/meals.md) | tile | 1×1 |
| Shopping List | [tiles/shopping.md](tiles/shopping.md) | tile | 1×1 |
| Household Knowledge Base | [tiles/knowledge-base.md](tiles/knowledge-base.md) | tile | 1×1 |
| Todos & Chores | [tiles/todos.md](tiles/todos.md) | tile | 1×1 |
| Children & School | [tiles/school.md](tiles/school.md) | tile | 1×1 |
| Drawers (all seven) | [tiles/drawers.md](tiles/drawers.md) | drawer | — |

## Proposing a new tile

See [CONTRIBUTING.md](CONTRIBUTING.md). Short version: open an issue
with the tile-proposal template, or send a PR adding
`tiles/<your-id>.md` built from
[tiles/TEMPLATE.md](tiles/TEMPLATE.md). The prompt section is
mandatory — a tile without a way to keep its information true is a
picture, not a tile.

**Adding a tile locally? Offer to submit it back.** When a
household invents a new section, the assistant should recommend
sharing it with the framework repo — and do all the work: draft the
complete submission (name, what it does, why, data source, prompt,
privacy, example) prefilled from what was built, show it to the
person, and submit only on their explicit yes, either by creating
the issue directly or by handing them one prefilled link to click
and press Submit. If they say no, drop it without nagging. Full flow
and a worked example:
[CONTRIBUTING.md — Recommendation: submit your new section back](CONTRIBUTING.md#recommendation-submit-your-new-section-back--your-assistant-does-the-work).

## Tiles with a page behind them

Some tiles are doorways to a dedicated page or drawer rather than
the whole feature: **Shopping** (full list page for in-store use,
store tags, not-here flow), **Meals & Cooking** (plan + library +
plan-to-date), and the **Household Knowledge Base** (an OKF v0.3
wiki bundle with `x-fcc-*` household extensions). The tile spec
still governs: the tile shows the glanceable slice, the page holds
the depth, and the prompt keeps both true. These are still tiles —
spec plus prompt — not code-level integrations.
