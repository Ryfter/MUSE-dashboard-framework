# Tile: Todos & Chores

```json
{ "id": "todos", "title": "Todos & Chores", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** Who owes what today — adult todos, couple todos, kids'
chores, and pet care in one place, each with an assignee.

**Data needs.** Todo items with assignee (Me / Spouse / Couple /
Child 1 / Child 2 / Pets), optional due date/time, optional repeat
for daily chores, done state, done-by/done-at. Plus the external
board's login log if that workflow is on (see
[EXTERNAL-BOARD.md](../EXTERNAL-BOARD.md)): latest check-in per child.

**Render contract.** Open todos grouped by assignee, due-soon first;
today's chores for each child visible without opening the drawer.
Check-in line when known ("Child 1 checked in 7:12 AM"). Open →
into the Todos drawer for the full list, repeats, and history.

**Empty state.** "Nothing owed today" — a clear list is good news,
say so plainly. Never invent a chore to fill the tile.

**Highlight.** A highlighted todo sorts first in its group and glows
the tile; use it for the one thing that must not slip.

**Member filter.** Applies by assignee; Couple todos show under
Family. Pets todos show under Pets and under whichever member the
household assigns pet care to.

**Privacy.** Chores and check-ins are household-private. The external
board shows each person only their own view behind a PIN; never put
finances, presence, or work detail on it.

**Layout.** Compact grouped lines, content-sized and top-aligned;
tile bottoms do NOT have to be even (preferable, never required).

## Prompt — pulling in this tile's information

> Read: todo items by assignee; external-board login log and
> check-offs if that workflow is on. Cadence: on change; regenerate
> the external snapshot each morning and on todo changes; poll the
> server store for check-offs, check-ins, and request-update flags.
> Write back: `addItem` when an adult assigns a todo; mark done with
> who/when when a check-off syncs in. Never assign a chore nobody
> asked for, and never report a check-in that did not happen.
> Sources: [SOURCES.md](../SOURCES.md).
