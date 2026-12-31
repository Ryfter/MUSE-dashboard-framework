# Data Model

The starter persists this model in `localStorage`. A shared version
puts the same shapes in a small database behind declared actions, so
people and their AIs read/write one board. Field names below match the
starter code. Member ids in the template are generic — `me`,
`spouse`, `child1`, `child2` (plus `together`) — rename them with the
labels, or keep them; ids are internal.

## Item

The one record type behind every tile and drawer.

```jsonc
{
  "id": "item-1735689600000",   // stable unique id
  "title": "Library books due", // required, plain language
  "detail": "Three books, renew online if needed",
  "category": "children",           // finances | children | meals | home | pets | dates | classes
  "kind": "task",               // bill | payday | income | event | task | note | class | holiday | birthday | meal
  "who": "child1",                 // member id, or "together"
  "date": "2026-01-09",         // YYYY-MM-DD, or "" for undated
  "timeLabel": "All day",       // free text: "7:00 PM", "All day", "" when unknown
  "amount": -92.40,             // money items only; signed dollars, or null
  "direction": "out",           // "in" | "out" | "" (derived from amount sign)
  "bucket": "",                 // meals only: week | requests | favorites
  "source": "Calendar",         // Manual | Calendar | Email | Phone | Web | Assistant
  "done": false,
  "recurring": "",              // "" | "Every week" | "Every 2 weeks" | "Every month" | "Every year"
  "headsUp": true,              // needs action soon → Heads-Up tile
  "highlighted": false,         // flagged more important: gold glow, sorts first, pins to ★ strip
  "firmness": "fixed"           // optional module: fixed | key | tentative
}
```

Rules:

- **Dates are computed, never frozen.** The week view is a rolling
  7 days from today; relative labels ("Tomorrow", "In 5 days") derive
  at render time.
- **Recurring dates roll forward.** Birthdays/holidays store their
  month/day (and birth year for turning ages) and display the next
  occurrence.
- **Classes/work items carry days, times, places only.** No
  enrollment counts, grades, or confidential detail — see
  PRIVACY-CHECKLIST.md.
- **Money summaries are computed** from dated items in the window,
  never stored as typed totals.
- **Highlighted items break the week window on purpose.** Open
  highlighted items pin to the ★ Highlighted strip at the head of the
  dashboard regardless of date, sort first in every section, and make
  their section glow. Done items leave the strip. Either adult (or
  their assistant) may flag/unflag; it is a human judgment, never
  inferred.
- **Firmness and Planning.** A pending meal/plan **request is
  off-board**: it is a request record (below), never a board item,
  and never parked as `firmness: "tentative"`. Only the other
  adult's confirmation creates the board item, firm (`fixed` or
  `key`). `tentative` is reserved for genuinely tentative settled
  items. Plan a day scores are derived, never stored.
- **Source attribution.** Set `source` to where the fact came from
  ([SOURCES.md](SOURCES.md)).
- **Escape on render.** Item text is user input; render with
  `textContent`/framework escaping, never raw HTML injection.

Derived views (not stored):

- *Heads-ups*: open items with `headsUp`, overdue, or due within
  2 days.
- *Highlighted*: open items with `highlighted`, any date, sorted
  highlighted-first then by date — the strip at the head.
- *This week*: dated items in `[today, today+6]`.
- *Next up*: soonest open dated item from today.
- *Briefing*: computed sentences from today's items + heads-ups +
  presence.

## Plan / meal requests (off-board until confirmed)

```jsonc
{
  "id": "req-…", "kind": "plan",        // plan | meal
  "title": "Dinner with neighbors", "date": "2026-01-10",
  "from": "me", "to": "spouse",
  "status": "pending",                  // pending | confirmed | declined
  "itemId": ""                          // set only on confirmation
}
```

A `pending` request renders **nowhere on the board** — not in the
mosaic, week, drawers, All view, briefing counts as a plan, or the
external board. The other adult sees the ask in the request flow;
confirmation creates the firm board item and links `itemId`;
decline leaves no board residue. (A briefing may say "1 request
waiting for an answer" — that is about the ask, not the plan.)

## Shopping items

```jsonc
{
  "id": "shop-…", "name": "Oat milk", "qty": "2",
  "store": "Trader Joes",       // from a +Store / +"Multi Word" tag; "" = untagged
  "state": "open",              // open | bought | not-available
  "boughtAt": "",               // set by Got-it-at when it differs from store
  "addedBy": "spouse", "highlighted": false
}
```

Adding an already-open item **merges** (quantity/note update, no
duplicate line); re-adding with a different store tag **moves** the
item. `not-available` is the Not-here state: Keep returns it to
`open`; Got-it-at sets `bought` + `boughtAt`. Clear bought deletes
`bought` items in one action. External views: parent PIN only.

## Meal plan and meals-we-like library

```jsonc
// plan entry: dated, settled (Fixed) — requests live above, off-board
{ "date": "2026-01-09", "dish": "Soup night", "source": "freezer" } // fresh | freezer | pantry
// library entry
{ "dish": "Soup night", "tags": ["easy", "winter"], "favourite": true,
  "recipeUrl": "…", "notes": "One adult skips peppers" }
```

Plan-to-date offers **Fixed** (creates a plan entry) or **Request**
(creates an off-board request). Plan groceries generate shopping
items through the shopping dedupe merge.

## Household Knowledge Base (OKF v0.3 bundle)

Concepts are markdown files with YAML frontmatter — one concept per
file, concept ID = bundle path minus `.md`, only `type` required
(fixed vocabulary: Shorthand / Preference / Rule / Routine /
Person / Pet / Product / Place / Procedure). Reserved `index.md`
(declares `okf_version`) and `log.md`; bundle-absolute links;
broken links tolerated; unknown frontmatter keys preserved on
round-trip. Household extensions use the `x-fcc-` prefix (`fcc` =
Family Command Center; adopters substitute their own producer name
per OKF `x-<producer>-<name>`): `x-fcc-visibility`
(`everyone|parents|private-never-share`, enforced in rendering and
external views), `x-fcc-aliases`, `x-fcc-applies-to`,
`x-fcc-authority`, optional `x-fcc-relations`. Provenance/lifecycle
frontmatter (`sources`, `generated`, `verified`, `status`,
`stale_after`, `superseded_by`) follows OKF. Internal storage may
be rows, but **export is a zip of the actual `.md` files**. Full
spec: [tiles/knowledge-base.md](tiles/knowledge-base.md). Hard
exclusions: secrets/PINs, student details, non-family PII,
work-confidential material, account numbers; money specifics
parents-only or omitted.

## Presence

```jsonc
// keyed by member id
{
  "me": { "status": "home", "note": "", "updatedAt": 1735689600000 }
}
```

`status`: `unknown | home | out | working`. `updatedAt` is mandatory —
the UI shows staleness ("updated 3h ago") and treats old presence as
unreliable. Only write presence you actually know.

## Med log

```jsonc
// keyed by local date; resets naturally each day
{ "2026-01-06": { "am": true, "pm": false } }
```

## Money snapshot

```jsonc
{ "balanceCents": 50415, "asOf": "2026-01-06", "note": "reported by Me" }
```

Shown **only inside the Finances drawer**, always with its as-of date
and who reported it. A stale balance presented as current is a lie the
board should not tell.

## Hero record

```jsonc
{
  "date": "2026-01-06",          // local date the image is for
  "caption": "Today: library run · Coming up: game day (Sat)",
  "style": "vintage postcard",   // medium used, to avoid repeats
  "imageUrl": "…"                // or a blob/storage key
}
```

See DAILY-HERO.md for how this is generated and refreshed.

## Per-viewer preferences (not shared data)

Theme, banner collapsed, tile sizes, member filter, All/Show done
toggle states. Store locally per viewer; two people may legitimately
want different density. Everything else is shared truth.

## Suggested action API (shared version)

Declare these as the board's public actions so household members'
assistants can maintain it conversationally:

| Action | Purpose |
|---|---|
| `getBoard` | Read everything: items, money snapshot, presence, today's med check-offs, hero record |
| `addItem` | Add one item (schema above) |
| `updateItem` | Replace one item's fields by id (correct a date/amount/note) |
| `deleteItem` | Permanently remove one item |
| `setItemStatus` | Mark done/reopen (done items stay, struck through, until deleted) |
| `setItemHighlighted` | Flag/unflag an item as more important (glow, sort-first, ★ strip) |
| `setPresence` | Set a member's presence + optional note; stamps `updatedAt` server-side |
| `setMed` | Check/uncheck one dose (`am`/`pm`) for a date |
| `updateMoneySnapshot` | Balance in cents + as-of date + reporter note |
| `getHeroPromptSummary` | Today+soon summary, motifs, rotated style, ready image prompt (money excluded) |
| `refreshDailyHero` | Regenerate today's hero from board data; safe to call when stale |
| `setHeroImage` | Set hero directly (date, caption, style, image) after external generation |
| `addShoppingItem` | Add/merge a shopping item; parse `+Store` / `+"Multi Word"` tags; re-add with a new tag moves the store |
| `setShoppingState` | Check off, Not here, Keep, Got-it-at (records bought-at store), clear bought |
| `requestPlan` / `respondToRequest` | File an off-board plan/meal request; confirm creates the firm item, decline leaves no residue |
| `upsertKnowledgeConcept` | **The one KB write action**: create/update one OKF concept; auto-regenerates `index.md`, appends `log.md`; preserves unknown keys |
| `listKnowledgeConcepts` / `getKnowledgeConcept` | Browse the bundle by type / read one concept with backlinks |
| `searchKnowledge` | Search titles, tags, body, and `x-fcc-aliases` trigger phrases |
| `exportKnowledgeBundle` | Zip of the actual `.md` files (portable OKF bundle, not DB rows) |

Design notes:

- Actions are the contract between humans, AIs, and the board. Keep
  descriptions explicit about guardrails ("only set presence you
  actually know", "classes: days/times/places only").
- Writes should be idempotent where possible (med check-off, hero
  refresh) so retries and double-taps are harmless.
- Seed actions (`seedBoard`, `loadHolidays`) should no-op once the
  board has data.
- A silent daily schedule calls `refreshDailyHero` each morning; the
  board also self-heals on load if the hero date is stale.
