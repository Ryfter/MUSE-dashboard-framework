# The Framework

This document is the design system behind the dashboard. The starter
code is one implementation; these principles are the part worth
keeping when you rebuild it somewhere else.

## Principles

### 1. Current things, big-deal only

The dashboard shows what is happening **now**, plus a look forward of
about **a week**. Only items that shape the day belong on the main
surface: commitments, deadlines, dinners, who's where. The small stuff
stays off, so the board actually gets read.

Corollaries:

- Overdue open items stay visible until handled. "Current" includes
  "still not done."
- In-progress items (a school break, a trip) show as happening now
  even if they end after the week window.
- A quiet week says so. Never backfill the dashboard with distant
  items to avoid empty space — empty space *is* information ("your
  evening together is clear").
- Anything further out is **discoverable**, not displayed: drawers,
  the All toggle, search. Depth on demand, calm by default.

### 2. Money is present, never the headline

Household money belongs on the board — bills, paydays, incoming
transfers — but it must never be the focus or the headline. A checking
balance leading the page turns a family board into a finance app and
sets the emotional tone of every glance.

- Balances/snapshots live **inside the Finances drawer only**.
- Individual dated money items due this week may surface on the
  dashboard as dated items (a bill landing Thursday is a current
  thing), without any balance attached.
- In the All view, Finances is the **last** group.
- Finance summaries are computed from real items, never typed in.

### 3. Discoverable depth via drawers

Seven categories live in slide-out drawers, opened from tabs down the
right edge on desktop and a bottom dock on phones:

Finances · Children & School · Meals & Food · Home & Car · Pets ·
Family Dates · Classes / Work

Drawers slide over the board (bottom sheet on phones), switch in
place, and close via ✕, backdrop, or Escape. Items stay fully
editable inside drawers — a drawer is a view, not an archive.

### 4. All is a toggle, not a tab

An "All" view is useful; an All *tab* implies it's a peer destination
you live in. Instead:

- **All** is a toggle in the command bar. Off (default): the mosaic,
  now + this week. On: everything turns on in the main area, grouped
  by section, money last. Off again returns to the week.
- **Show done** is a matching toggle **on the same line**. One control
  governs done-item visibility everywhere — mosaic, drawers, All view.
  No duplicate toggles buried in panels.
- The glanceable widget (if you build one) stays week-only regardless
  of toggle state.

### 5. Plain-language briefing

The top tile is a briefing, not a list: one headline sentence about
the day, one supporting sentence, three glanceable numbers (home
tonight, heads-ups, finances count). It answers "what does today
mean?" the way a person would. Every surface should prefer a sentence
over a status code: "Open day — together time counts too" beats a
blank cell.

### 6. Presence with staleness timestamps

Family Radar shows each member's status (Home / Out / Working / Not
set), their next dated item, and — critically — **when presence was
last updated**. Presence data rots fast; a stale "Home" presented as
fact is worse than "Not set." Only set presence you actually know, and
let the timestamp tell the truth about the rest.

### 7. Honest empty states, no fake sync

- Never claim freshness you don't have. No "synced 4m ago" unless a
  real sync happened 4 minutes ago.
- Sample/seed data must be labeled as sample until replaced.
- Weather that can't load says "Offline," not yesterday's temperature.
- An empty tile shows a dashed empty state with a next action, not
  invented content.

### 8. Ownership is explicit

Every item knows **who** it belongs to (a member, or Together), shown
as a colored dot + name chip. Filter pills (All / Family / each
individual / Pets) filter the whole board; filtering to a person still
shows Family (together) items, because joint plans belong to both calendars as
one shared entry — never a copy in each.

### 9. Together time is celebrated, not empty

A clear evening for everyone is a feature. Gold is reserved for
together/family items. Open days get a star-worthy treatment, not a
void. (Optional module: **Plan a day**, which ranks upcoming days
for dinner-together/both-free — see Optional modules below.)

### 10. Highlight: either adult can say "this one matters"

Every item carries a tiny checkbox-plus-star **highlight** toggle.
Checking it flags the item as more important than its date alone
suggests — the things either adult wants the other to actually see.

- The item card glows gold (slight glow, not a siren), and its
  section glows too: the drawer tab, the open drawer, and the
  section group in All view.
- Highlighted items sort **first within their section**, everywhere:
  heads-ups, week days, drawers, All view, quick tiles.
- Open highlighted items pin to a **★ Highlighted strip at the head
  of the dashboard, regardless of date** — a registration deadline
  three weeks out can sit at the top today. This is the one
  deliberate exception to principle 1's week window, and it works
  because a human chose it, not an algorithm.
- The strip hides itself when nothing is highlighted; done items
  leave it. Highlight is a flag on the item (`highlighted: true`),
  so assistants can set it conversationally ("highlight that").

Use it sparingly. If everything glows, nothing does.

### 11. The board is a registry of tiles

The board is a registry of tiles, not one fixed page. Each
section — briefing, weather, house pulse, pets, week, the
highlighted strip, the drawers — is a tile with a declared spec:
id, title, size hint, data needs, render contract, empty state,
highlight and member-filter behavior, privacy notes, and **the
prompt an assistant uses to pull in and refresh its information**.
That prompt is what makes a tile more than a picture: it is the
standing instruction that keeps the tile true.

Households enable, disable, and reorder tiles in config; anyone
can recommend a new one by proposing a spec. Full spec, manifest,
and registry rules: [TILES.md](TILES.md); per-tile specs in
[tiles/](tiles/); how to propose: [CONTRIBUTING.md](CONTRIBUTING.md).

## Layout anatomy

```
┌─────────────────────────────────────────────────┐
│ HERO (collapsible)                              │
│  daily overview image · date · serif title      │
│  caption pill: what today's image reflects      │
├─────────────────────────────────────────────────┤
│ COMMAND BAR (sticky)                            │
│  hide banner · filter pills · All · Show done   │
│  reset grid · theme · + Add                     │
├──────────────────────────────────────┴──────────┤
│ ★ HIGHLIGHTED strip (only when items are      │
│   flagged; open highlighted items, any date)  │
├──────────────────────────────────────┬──────────┤
│ MOSAIC (or ALL view when toggled)    │ drawer   │
│  resizable bento tiles, dense flow   │ tabs     │
│                                      │ (right   │
│ footer                               │  edge)   │
└──────────────────────────────────────┴──────────┘
        drawer slides over · modal for add/edit
        phones: bottom dock + slide-up sheet
```

- **Hero**: full-width banner, date + large serif title overlaid
  bottom-left, caption pill top-left, slide-up control. Collapsing it
  is remembered per viewer; a compact brand appears in the command
  bar when collapsed. The image regenerates daily (DAILY-HERO.md).
- **Command bar**: sticky, blurred, wraps gracefully. Filter pills
  left; All + Show done + grid reset + theme + Add right.
- **Mosaic**: CSS grid, `repeat(auto-fill, minmax(250px, 1fr))`,
  dense auto-flow, rendered in tile-registry order. Tiles resize
  through 1×1 → 2×1 → 3×1 → 1×2 → 2×2, clamped to the live column
  count, persisted per viewer. Spotlight hover glow follows the
  cursor. **Tile bottoms do NOT have to be even** — preferable, never
  required. Tiles are content-sized and top-aligned: a long tile
  (house pulse) shrinks to its content or lets shorter tiles slide
  up beside it, content starts at the top and is never vertically
  centered to fill a stretched tile, and a big tile (today/briefing)
  may take a large section. Ragged bottoms beat padded emptiness.
- **Snap grid**: resizing snaps to fixed detents (the sizes above),
  with guide lines showing where the tile will land before release.
- **Status pills**: small, uniform in size, and placed directly under
  the tile title in every tile. They report state (live, offline,
  counts, updated-at); they never compete with the title.
- **Rail**: vertical drawer tabs with open-count badges; active tab
  fills with the accent color. On phones it becomes a floating bottom
  dock with horizontal labels.

## Tile catalog

| Tile | Purpose | Data | Default size |
|---|---|---|---|
| ★ Highlighted strip | Open highlighted items pinned at the head, any date; hidden when empty | Items (`highlighted`) | Full width |
| Today's Briefing | The day in plain language + 3 numbers | Computed from items + presence | 2×1 |
| Weather | Current conditions, tap for feels/wind/tomorrow | Open-Meteo live fetch, offline fallback | 1×1 |
| Right Now / Next Up | Clock, day progress, next dated item + relative date | Computed from items | 1×2 |
| Heads-Up & Action Needed | Open items flagged heads-up, overdue, or due ≤2 days; check-off | Items | 2×2 |
| Tonight · House Pulse | Dinner, who's home/out, tonight's items | Meals + presence + items | 1×2 |
| Pets / Meds | AM/PM medication check-off, resets daily | Med log | 1×1 |
| Family Radar | Per-member presence, next item, staleness | Presence + items | 2×2 |
| This Week · Day by Day | Rolling 7 days from today, expandable, owner dots, add-to-day | Dated items | 2×2 |
| Meals quick tile | Tonight / tomorrow / latest request | Meals items | 1×1 |
| Children & School quick tile | Next school items | Children items | 1×1 |

Each tile above is a tile with a spec in [tiles/](tiles/)
(see [TILES.md](TILES.md)). Tiles are a menu, not a mandate: if
a tile has no real data in your household, disable it in the
registry rather than feeding it fiction. Density is the
enemy of principle 1 — the briefing tile earns the mosaic its keep;
ambient tiles (weather, clock) must stay small.

## Drawer catalog

| Drawer | Contents | Notes |
|---|---|---|
| Finances | Computed incoming/bills this week, balance snapshot, dated money items | Snapshot here only; money last in All |
| Children & School | School dates, forms, rides, deadlines | |
| Meals & Food | Three buckets: this week's meals, requests, rotation favourites | Requests make the board two-way |
| Home & Car | Errands, maintenance, car sharing | |
| Pets | Roster, daily med routine, vet/supply reminders | Med check-off shared with tile |
| Family Dates | Birthdays (with turning ages), holidays, visits — recurring, rolling forward | Only soon ones surface on the dashboard |
| Classes / Work | Weekly schedule | **Days, times, places only** — no enrollment, grades, or confidential detail |

Households that track work apart from classes add a **Work drawer**:
work days and times only, never meeting titles, clients, or projects.

## Member filtering

- Pills: All, Family, each individual, Pets. Each has a tooltip
  saying what it will show.
- Filtering to a person shows their items **plus** Family items.
- Filtering to Family shows only joint items (`who: "together"`).
- Filtering to Pets shows pet items.
- The **All** pill (whose items) is separate from the **All** toggle
  (how much is shown); their tooltips should make that plain.
- Radar cards dim for non-selected members instead of disappearing —
  context stays visible.
- The filter applies everywhere: tiles, week, drawers, All view.

## Themes, typography, color tokens

Two themes, one token set (CSS variables in `starter/styles.css`):

- **Dark**: deep forest-green (`#0b1512` bg), teal accent (`#6bc2b1`),
  warm glows.
- **Light**: warm cream (`#f5efe4` bg), deep teal accent (`#144d43`),
  off-white cards, soft borders over hard shadows.
- **Type**: Fraunces (serif display: hero, briefing headline, drawer
  titles, big numbers) + Inter (UI/body). Small uppercase kickers for
  tile labels.
- **Person dots**: one hue per member (Me, Spouse, Child 1, Child 2
  in the template); gold (`#dfb052`) for Together and for the
  highlight glow; rose for family dates; blue for pets.
- **Shape**: 22px tile radius, pill buttons/tabs, dashed empty states,
  translucent metadata chips on item cards, muted holiday/birthday
  pills beside dates.

Restyle freely (BUILD-PROMPTS.md has a prompt), but keep the token
discipline: every color a variable, both themes coherent, gold means
together.

## Responsive behavior

- **Desktop**: multi-column mosaic, right-edge vertical rail, drawer
  slides from the right.
- **≤768px**: narrower mosaic columns, radar stacks, rail becomes a
  bottom dock, drawer becomes a slide-up sheet with a drag handle,
  hero shortens, command bar wraps.
- **≤480px**: single-column tiles at natural height; All + Show done
  stay on one line together; form fields stack.
- No horizontal overflow at any width; the bottom dock never covers
  content (canvas gets bottom padding).

## Accessibility notes

- Real buttons/labels everywhere; toggles are labeled checkboxes.
- `aria-expanded` on banner/day/drawer controls; `aria-hidden` tracks
  drawer state; Escape closes modal, then drawer.
- Focus-visible outlines in the accent color; weather tile is
  keyboard-operable.
- `prefers-reduced-motion` disables animation and transitions.
- Hero image carries alt text/caption describing what it reflects;
  title overlay always sits on a scrim for contrast.
- Color is never the only signal: dots pair with names, presence pairs
  with text labels and timestamps, done pairs with strikethrough,
  highlight pairs its gold glow with a ★ Highlighted pill and an
  `aria-pressed` toggle.

## Optional modules

Add when the board earns them (build prompts in BUILD-PROMPTS.md):

- **Firmness** on every item: fixed / key / tentative — tentative
  never reads as solid.
- **Plan a day**: ranked days for a goal (dinner together, both
  free), each with a labeled fit score (100 = best) and
  plain-language reasons.
- **Year view**: month heatmaps where together time glows gold.
- **Planning** (request-and-confirm): **+ New Plan** files a plan,
  the other person confirms, and it lands on the board as firm. Until
  then it shows as tentative.
- **External board**: a PIN-login page for household members without
  dashboard access — sanitized summary plus their todos/chores, a
  login check-in log, and check-off write-back, fed by a morning
  snapshot. See [EXTERNAL-BOARD.md](EXTERNAL-BOARD.md).

Where an assistant gets the information for all of this:
[SOURCES.md](SOURCES.md).

The static starter is a smaller subset: it does not include Planning,
Plan a day, firmness, year view, snap-grid drag resizing, the Pets
filter, or the Work drawer. It labels the All and Family filters
"Everyone" and "Together".
