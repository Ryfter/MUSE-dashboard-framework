# Tile: Meals & Cooking

```json
{ "id": "meals", "title": "Meals & Cooking", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** What is for dinner, what is planned, and what this
household actually likes to eat — the two-way tile that makes the
board a conversation, backed by a real cooking page.

**Data needs.** The current meal plan (dated meals, each marked
fresh-cooked or from freezer/pantry stock), the meals-we-like
library (dish, tags, favourite flag, recipe link, notes such as
"one adult skips peppers"), and meal requests with their state.

**Render contract.** Tile: next meal (tonight, or the next planned
one), plan progress ("4 of 7 dinners planned"), latest request, and
Open → into the cooking page. The cooking page has three sections:

- **Current meal plan** — the coming days' meals, fresh and
  freezer/pantry meals shown together (a freezer meal is a plan,
  not a failure), with gaps visible as gaps.
- **Meals we like** — the searchable library: search by name or
  ingredient, favourites first, recipe links out, household notes
  attached. This is the answer to "what do we even make?" at 5pm.
- **Plan to date** — pick a date, choose **Fixed** (this meal, this
  day, settled) or **Request** (proposed, awaiting the other
  adult). A request is **off-board until the other adult confirms
  it** — it lives in the request flow, never as a tentative item on
  the board pretending to be a plan. On confirmation it becomes a
  Fixed plan entry; on decline it leaves no board residue.

**Grocery handoff.** From the plan, generate the grocery list and
**send it to the shopping list** ([shopping.md](shopping.md)),
where the usual dedupe merge applies — ingredients already on the
list merge instead of duplicating, and store tags can ride along.

**Empty state.** Missing meals read "Not planned yet"; an empty
library invites the household to name three dinners it likes. A
request is never invented to fill the tile, and an unconfirmed
request is never shown as tonight's dinner.

**Highlight.** A highlighted meal sorts first in the plan and glows
the tile.

**Member filter.** Applies; Together meals always show (most are).
Dietary notes stay attached to the dish, not broadcast per person.

**Privacy.** Dietary/health detail stays household-private; generic
dish names in shared examples. Recipe links are fine; account-bound
recipe boxes stay the household's.

**Layout.** Quick tile (next meal + progress), deep cooking page.
Content-sized and top-aligned; tile bottoms do NOT have to be even
(preferable, never required) — never stretch or vertically center
content to match a neighbor.

## Prompt — pulling in this tile's information

> Read: current plan, meals-we-like library, open requests.
> Cadence: on change; a weekly prompt to plan is allowed if the
> household asked for one. Write back: Fixed plan entries when a
> meal is settled; requests through the request flow only — a
> pending meal/plan request stays **off-board until the other adult
> confirms**, then it lands as Fixed. Add dishes to the library when
> the household says it liked one; attach recipe links when given.
> Send plan groceries to the shopping list with dedupe. Never order
> food, never present a request as agreed, and never plan around a
> dietary restriction the household has not stated.
