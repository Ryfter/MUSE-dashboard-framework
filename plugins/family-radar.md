# Plugin: Family Radar

```json
{ "id": "family-radar", "title": "Family Radar", "kind": "tile", "span": "2x2", "resizable": true }
```

**Purpose.** Per-member presence, next item, and staleness — where everyone stands, honestly timestamped.

**Data needs.** Presence records + each member's next open item. Members are generic labels in the template (Me, Spouse, Child 1, Child 2).

**Render contract.** One card per member: avatar initials, name, tappable status, next item, "updated 2h ago".

**Empty state.** Unknown presence reads "not set", never a default "home". No next item reads "Nothing scheduled".

**Highlight.** A member whose next item is highlighted shows the glow on their card.

**Member filter.** Non-selected members dim instead of disappearing — context stays visible.

**Privacy.** Presence is coarse and timestamped; no locations. Children's status is set by adults, and specs never carry real names, schools, or schedules.

**Layout.** Cards top-aligned in their subgrid; a member with little to show takes little height. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: presence + items. Cadence: on change. Write back: `setPresence` only from an explicit report by that person or their assistant, always with timestamp. Never infer a child's whereabouts, never backdate an update to look fresh, never share presence outside the household.
