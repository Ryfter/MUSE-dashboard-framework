# Plugin: Pets / Meds

```json
{ "id": "pets", "title": "Pets / Meds", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** Pet medication check-off (AM/PM) that resets daily, plus a line into the Pets drawer for vet/supply reminders.

**Data needs.** Med log (per-date AM/PM booleans), pet roster from config (Pet 1, Pet 2), pets-category items.

**Render contract.** Pet label, AM/PM pills that fill when given, footer with next pets item. Tapping a pill logs who/when if the backend supports it.

**Empty state.** No med routine configured: tile shows the roster/next reminder only, or is disabled in the registry. A missed dose shows as not-yet-given, never auto-checked.

**Highlight.** Highlighted pets items (a vet visit) glow the tile and sort first in the drawer.

**Member filter.** Ignored for meds (whoever is home gives them); reminder items follow the filter.

**Privacy.** Medication names/doses are health-adjacent: keep them in the household's own config, generic ("AM meds") in shared specs and screenshots.

**Layout.** Small and near the top is fine — meds are glanceable, not buried. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: med log for today, pets items. Cadence: on change; reset is by date, not by an assistant action. Write back: `logMed` only when a person says the dose was given. Never check a dose off on assumption, schedule, or "usually done by now" — a wrong check-off is worse than a blank.
