# Tile: Shopping List

```json
{ "id": "shopping", "title": "Shopping List", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** One shared list anyone can add to by telling their
assistant ("add oat milk"), grouped by store, that survives the trip
to the store — including the item that turns out not to be there.

**Data needs.** Shopping items: name, quantity/note, store tag
(optional), added-by, state (open / bought / not-available), and
bought-at store when it differs from the tag.

**Render contract.** Tile: open count, next store's top items, Open
→ into a dedicated shopping page (a list you use standing in a
store deserves a full page, not a drawer sliver). The page groups
open items by store tag, untagged last; each item has check-off,
and **Clear bought** removes checked items in one action. Bought
items stay visible (struck through) until cleared, so two shoppers
do not re-buy each other's items mid-trip.

**Adding, conversationally.** Telling either assistant adds to the
one list. **Duplicates merge:** adding an item already open updates
its quantity/note instead of creating a second line. A **store tag**
rides along with a `+Store` suffix — `paper towels +Costco`,
`oat milk +"Trader Joes"` (quote multi-word store names). Re-adding
an open item with a different `+Store` **moves** it to that store
rather than duplicating it. Store examples here are generic; use
your household's real stores in your own board, never in a shared
spec.

**Not-here flow.** In the store, an item that is not available gets
**Not here** instead of a check-off. That marks it not-available at
the tagged store and offers the two honest endings: **Keep** (stays
open on the list, still tagged, for the next trip or another store)
or **Got it at…** (recorded bought elsewhere, with the store named,
so the list explains itself). Never silently drop a not-here item,
and never mark it bought at a store that did not have it.

**Empty state.** "List is clear — tell your assistant to add
something." An empty list is good news; say so.

**Highlight.** A highlighted shopping item sorts first within its
store group and glows the tile (the one thing not to come home
without).

**Member filter.** Applies by added-by only loosely — the list is a
household list; filtering to a person still shows Together items,
and the dedicated page shows everything regardless, because the
person in the store needs the whole list.

**Privacy.** Shopping reveals diet, health, and household detail.
On the external board the shopping list is **parent-PIN-only**:
children's external views never include it, even though their chores
do. See [EXTERNAL-BOARD.md](../EXTERNAL-BOARD.md).

**Layout.** Compact tile; full dedicated page for the trip.
Content-sized and top-aligned; tile bottoms do NOT have to be even.

## Prompt — pulling in this tile's information

> Read: open shopping items before adding (dedupe is your job).
> Cadence: on change. Write back: add/merge items when told, parse
> `+Store` and `+"Multi Word Store"` tags, move the store tag when a
> re-add names a different store, record not-here / keep /
> got-it-at outcomes exactly as reported. Grocery lists generated
> from the meal plan land here through the same dedupe merge (see
> [meals.md](meals.md)). Never order or buy anything; never invent a
> quantity the person did not state; never expose the list on a
> child's external view.
