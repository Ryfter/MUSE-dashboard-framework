# AGENTS.md — guidance for coding agents

This repo is the Family Dashboard Framework: docs plus a working static starter for a shared household command board. Humans and their AI assistants build boards from it; coding agents are welcome to work here.

## Start here
- README.md — what this is, quick start
- FRAMEWORK.md — design principles and layout rules (read before changing UI)
- TILES.md — tile spec; each dashboard section is a *tile* with a data prompt
- DATA-MODEL.md — item schema and suggested action API
- DAILY-HERO.md — daily overview image system
- SOURCES.md — where assistants pull board information from, with cadence and privacy rules
- tiles/knowledge-base.md — Household Knowledge Base: OKF v0.3 bundle + x-fcc-* extensions
- tiles/shopping.md / tiles/meals.md — shopping list and meals/cooking workflows
- CONTRIBUTING.md — how to propose a new tile (prefilled submission flow)
- PRIVACY-CHECKLIST.md — de-identification rules; non-negotiable

## Terminology
- A dashboard section is a **tile**. "Plugin" is reserved for a future code-level integration; do not rename tiles to plugins.
- Filters: All, Family, individuals, Pets. Drawers hold depth; the dashboard shows now plus about a week, big-deal only.
- Pending meal/plan requests are OFF-BOARD until the other adult confirms — never tentative board items.
- Knowledge base extensions are `x-fcc-*` only (fcc = Family Command Center; adopters substitute their own producer name).
- Money is present but never the headline/focus.

## Working rules
- No personal data anywhere: no real names, places, schools, employers, amounts, dates, or account details. Example household is fictional (Me / Spouse / Child 1 / Child 2 / Pet 1 / Pet 2, "Your Town"). Grep your diff for personal details before committing.
- Starter (starter/) must keep running from file:// with no build step. Verify with: node --check starter/app.js
- Escape user text when rendering; never inject unescaped HTML.
- Honest empty states; never fake sync/presence/freshness.
- Keep changes scoped; update the matching tile spec in tiles/ when behavior changes.
- New tile ideas: follow CONTRIBUTING.md — draft the full proposal, get the person's approval, then submit.
