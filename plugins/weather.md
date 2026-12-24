# Plugin: Weather

```json
{ "id": "weather", "title": "Weather", "kind": "tile", "span": "1x1", "resizable": true }
```

**Purpose.** Current conditions at a glance; tap for feels-like, wind, and tomorrow.

**Data needs.** External: Open-Meteo (free, no key) for the configured coordinates; cached last-good reading with its timestamp.

**Render contract.** Icon, temperature, condition, range line; tap toggles detail. Live badge only when the reading is actually fresh.

**Empty state.** Offline or failed fetch: show the last reading labeled with when it was fetched, or "Weather unavailable" — never a guessed temperature.

**Highlight.** Not applicable — no items.

**Member filter.** Ignored — weather is household-wide.

**Privacy.** Coordinates are household location data. The shared spec ships placeholder coordinates; never publish real ones, and never put a home address on the board.

**Layout.** Ambient and small; never leads the mosaic. Content-sized and top-aligned; tile bottoms do NOT have to be even (preferable, never required) — never stretch or vertically center content to match a neighbor.

## Prompt — pulling in this plugin's information

> Read: the configured weather source. Cadence: on load and at most hourly. Write back: nothing to the board (cache locally with timestamp). Never present a stale reading as live, never add location detail beyond the town label the household chose.
