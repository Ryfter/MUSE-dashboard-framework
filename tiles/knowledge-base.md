# Tile: Household Knowledge Base (wiki)

```json
{ "id": "knowledge-base", "title": "Household Knowledge Base", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** The household's durable memory, separate from the board's
now-plus-a-week items: shorthand ("the big bag" means one specific
product), preferences, rules, routines, who/what/where notes, and
how-to procedures — so every household member *and every assistant,
including a future one*, inherits the same knowledge instead of
re-asking. The tile is the doorway; the wiki itself opens as a
drawer or dedicated page.

**Format: Google OKF v0.3, with household extensions.** The bundle
is explicitly based on Google's Open Knowledge Format (OKF) v0.3:

- A bundle is a directory of **markdown files with YAML frontmatter**
  — one concept per file. The concept ID is the file path minus
  `.md` (e.g. `shorthand/big-bag`).
- **Only `type` is required.** Recommended frontmatter: `title`,
  `description`, `tags`, plus provenance/lifecycle fields `sources`,
  `generated`, `verified`, `status`, `stale_after`, `superseded_by`.
- Reserved files: **`index.md`** (declares `okf_version`, lists the
  bundle by category) and **`log.md`** (append-only change log).
- Links between concepts are **bundle-absolute** (`/people/spouse.md`
  style paths from the bundle root). **Broken links are tolerated** —
  a link to a not-yet-written concept is a to-write marker, not an
  error.
- **Preserve unknown keys.** Readers and writers must round-trip
  frontmatter keys they do not understand, so other tools' metadata
  survives an edit.
- **Portability is the point:** export is a zip of the actual `.md`
  files, not database rows. Any OKF-aware tool — or a person with a
  text editor — can read, grep, and carry the bundle to a new board
  or a new assistant. If your implementation stores concepts in a
  database internally, the export must still emit real files.

**Household extensions (`x-fcc-*`).** OKF reserves
`x-<producer>-<name>` for producer extensions. This framework uses
the producer name **`fcc`** (Family Command Center); adopters
substitute their own producer name (e.g. `x-yourboard-visibility`)
and keep the semantics:

| Key | Values | Meaning |
|---|---|---|
| `x-fcc-visibility` | `everyone` \| `parents` \| `private-never-share` | Who may see this concept. Enforced in **rendering and in every external view** (external board, exports for kids, shared screenshots) — not just hidden in one UI. `private-never-share` never leaves the adults' surfaces. |
| `x-fcc-aliases` | list of phrases | Trigger phrases that should resolve to this concept ("the big bag", "big trash bag"). Alias search is a first-class lookup: assistants check aliases before asking what something means. |
| `x-fcc-applies-to` | list | Members/pets/places the concept is about (generic labels in shared specs). |
| `x-fcc-authority` | text | Who settled this and how firmly (e.g. "both adults, settled" vs "one person's preference, ask before overriding"). Prevents an assistant treating a guess as a rule. |
| `x-fcc-relations` | list (optional) | Typed links beyond plain markdown links, when a household wants them. Optional; plain links are enough to start. |

**Fixed type vocabulary.** `type` is one of exactly:
`Shorthand`, `Preference`, `Rule`, `Routine`, `Person`, `Pet`,
`Product`, `Place`, `Procedure`. A fixed vocabulary keeps the index
browsable and stops near-duplicate types (`Note`, `Memo`, `Info`)
from fragmenting the bundle. New types are a framework-level
decision, not a per-entry improvisation.

**Example concept (fictional household):**

```markdown
---
type: Shorthand
title: "The big bag"
description: Household shorthand for the large trash bags.
tags: [shopping, kitchen]
x-fcc-visibility: everyone
x-fcc-aliases: ["the big bag", "big trash bag"]
x-fcc-applies-to: [Me, Spouse]
x-fcc-authority: Both adults, settled
---

When anyone says "the big bag", they mean the extra-large
drawstring trash bags from the warehouse store — the black ones,
not the white kitchen size. Add it to the shopping list
(bundle link: `/shopping.md`) with the warehouse-store tag.
```

**Data needs.** The OKF bundle (files, or rows that export to
files), plus derived backlinks (which concepts link to this one).

**Render contract.** Tile: concept count, recently updated titles,
and a search box / Open → into the wiki drawer or page. The wiki
surface shows a category index (by `type`), a rendered concept page
with frontmatter chips (type, visibility, aliases, applies-to,
authority, stale/superseded state), bundle-absolute links that
navigate in place, and a backlinks list. On phones the wiki must
respect the bottom dock — content gets bottom padding, the dock
never covers the page, and search stays reachable one-handed.

**Empty state.** "No household knowledge saved yet — tell your
assistant a shorthand or a preference and it lands here." Never seed
fiction as if it were the household's real knowledge; example
concepts are labeled example and deletable.

**Highlight.** Does not apply to concepts (ambient reference, not
dated items). A concept that needs action becomes a board item
linking back to the concept.

**Member filter.** Ignored for browsing; visibility
(`x-fcc-visibility`) is the access control, and it is stricter than
the member filter. A `parents` concept must not render in a child's
external view even if the member filter would show it.

**Privacy — hard exclusions.** Never write into the bundle:
secrets or PINs/passwords/codes, student details, non-family
people's private details, work-confidential material, or account
numbers. Money specifics are `parents`-only at most, and usually
better omitted entirely — the wiki records *how the household
handles* money, not balances. The bundle is designed to be exported
and inherited, which is exactly why it must be safe to carry.

**Layout.** Small tile, deep drawer/page. Content-sized and
top-aligned; tile bottoms do NOT have to be even.

## Prompt — pulling in this tile's information

> Read: the bundle index and alias list before interpreting household
> shorthand; search aliases first, then titles/tags/body. Cadence: on
> change and whenever a person states a durable fact ("remember
> that…", a correction, a settled preference). Write back: **one
> assistant write action, `upsertKnowledgeConcept`** — create or
> update one concept file; the action regenerates `index.md` and
> appends to `log.md` automatically, so assistants never hand-edit
> the reserved files. Read actions: `listKnowledgeConcepts`,
> `getKnowledgeConcept`, `searchKnowledge` (aliases included),
> `exportKnowledgeBundle` (zip of the actual `.md` files). Preserve
> unknown frontmatter keys on every upsert. Set `x-fcc-visibility`
> deliberately; default to `parents` when unsure. Never write
> secrets/PINs, student details, non-family PII, work-confidential
> material, or account numbers; money specifics parents-only or
> omitted. When a concept goes stale, set `stale_after` /
> `superseded_by` instead of silently deleting history.
