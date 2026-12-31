# Build Prompts

Copy-paste prompts for rebuilding this framework in different homes.
Replace bracketed placeholders with your household's details — and
only share the filled-in versions with people/tools you trust (see
PRIVACY-CHECKLIST.md).

---

## (a) Shared, AI-maintained space build prompt

Use with an assistant that can build hosted spaces/apps with storage
and declared actions, shared with your household.

```text
Build a shared Family Command Board space for our household:
[member names/roles — template labels: Me, Spouse, Child 1, Child 2, Pets], in [town], timezone [IANA timezone].
Share it with [spouse] at edit access.

Design: a collapsible hero banner (daily overview image, date +
large serif title overlaid, caption pill, hide/show remembered per
viewer), a sticky command bar (filter pills All/Family/each
individual/Pets with tooltips, All toggle and Show done toggle on the same line,
theme toggle, + Add), and a resizable bento mosaic of tiles:
Today's Briefing (plain-language headline + home tonight / heads-ups
/ finances counts), live weather for [town] via Open-Meteo with an
honest offline state, Right Now clock + Next Up, Heads-Up & Action
Needed, Tonight House Pulse, Pets with AM/PM med check-off, Family
Radar (presence Home/Out/Working/Not set with last-updated
timestamps), This Week Day by Day (rolling 7 days from today,
expandable), Meals and Children & School quick tiles. Tiles resize
on a snap grid with 1x1/2x1/3x1/1x2/2x2 detents and guide lines,
clamped to column count, persisted per viewer. Status pills are small,
uniform, and sit under each tile title.
Dark forest-green and warm cream themes, Fraunces + Inter, pill
navigation, spotlight hover, dashed empty states.

Drawers slide out from right-edge tabs (bottom dock + slide-up sheet
on phones): Finances, Children & School, Meals & Food (this week /
requests / rotation favourites), Home & Car, Pets, Family Dates
(recurring birthdays with turning ages + holidays, rolling forward),
Classes / Work (days, times, places only), and a Work drawer (work
days and times only) if we track work separately.

Planning: a + New Plan button files a request; it stays OFF-BOARD
until the other adult confirms, then lands as firm. Pending
meal/plan requests are never tentative board items.
Shopping: tile + dedicated page; telling an assistant adds items,
duplicates merge, +Store tags group the list (quote multi-word
stores: +"Trader Joes"), re-adding with a new tag moves the store;
in-store Not here -> Keep (stays open) or Got it at... (bought
elsewhere, store recorded); check-off + clear bought.
Meals: tile (next meal + plan progress) + cooking page: current
plan (fresh + freezer/pantry), searchable meals-we-like library
(favourites, recipe links), plan-to-date Fixed/Request (Request is
off-board until confirmed); plan groceries send to shopping with
dedupe.
Household Knowledge Base (wiki): tile + drawer/page over a bundle
based on Google OKF v0.3 — markdown files with YAML frontmatter,
one concept per file, concept ID = path minus .md, only type
required (fixed vocabulary: Shorthand/Preference/Rule/Routine/
Person/Pet/Product/Place/Procedure), reserved index.md
(okf_version) + log.md, bundle-absolute links, broken links
tolerated, unknown keys preserved, export zip of the actual .md
files. Household extensions x-fcc-* (fcc = Family Command Center;
adopters substitute their own producer name): x-fcc-visibility
everyone|parents|private-never-share enforced in rendering and
external views, x-fcc-aliases trigger phrases + alias search,
x-fcc-applies-to, x-fcc-authority, optional x-fcc-relations. One
write action upsertKnowledgeConcept (auto index/log regen);
list/get/search/export actions. Category index, rendered page with
frontmatter chips, backlinks; mobile dock never covers content.
Hard exclusions: secrets/PINs, student details, non-family PII,
work-confidential, account numbers; money specifics parents-only
or omitted.
Top line: no "Now & this week" heading; date range on the buttons
line, mosaic pulled up. Mobile compaction: Banner label, one-line
abbreviated filters, Light/+Add on the banner line, small bottom
dock with no counts.
Plan a day: rank upcoming days for a goal, each with a labeled fit
score (100 = best) and the reasons.
Firmness on every item (fixed / key / tentative) and a year view
(month heatmaps, together time in gold).

Rules that must hold:
- Dashboard = current things, now + about a week, big-deal only.
  Overdue open items stay until handled. Quiet weeks say so.
- Money is present, never the headline. Balance snapshot only inside
  the Finances drawer, with as-of date and reporter. Dated money
  items due this week may surface as items. Finances last in All.
- All is a toggle, not a tab: on = everything grouped by section in
  the main area; off = mosaic. Show done is one matching toggle on
  the same line, governing done visibility everywhere. Widget (if
  any) stays week-only.
- Highlight toggle on every item (tiny checkbox + star): checking it
  flags the item as more important — gold glow on the item and its
  section, sorts first in its section, and open highlighted items
  pin to a ★ Highlighted strip at the head of the dashboard
  regardless of date (hidden when empty; done items leave it).
- Member filtering: a person sees their items plus Family items;
  Family shows only joint items. Joint plans are one shared entry.
- Honest states: no fake sync claims, labeled sample data only until
  replaced, presence always shows staleness, weather offline says so.
- Escape all user text on render. Add/edit/delete, check-off, toasts,
  Escape/backdrop close, reduced-motion support, no phone overflow.

Data: one item type {id, title, detail, category, kind, who, date,
timeLabel, amount, direction, bucket, source, done, recurring,
headsUp, highlighted, firmness}; presence per member with updatedAt; med log by date; money
snapshot {balanceCents, asOf, note}; hero record {date, caption,
style, image}. Persist server-side so everyone sees the same board;
theme/banner/tile sizes/filter/toggles are per-viewer preferences.

Declare actions so our assistants can maintain it: getBoard, addItem,
updateItem, deleteItem, setItemStatus, setItemHighlighted, setPresence, setMed,
updateMoneySnapshot, getHeroPromptSummary, refreshDailyHero,
setHeroImage, addShoppingItem, setShoppingState, requestPlan,
respondToRequest, upsertKnowledgeConcept, listKnowledgeConcepts,
getKnowledgeConcept, searchKnowledge, exportKnowledgeBundle. Action descriptions must carry the guardrails (only set
presence you actually know; classes days/times/places only; money
never in hero motifs).

Daily hero: regenerate the overview image every morning (~6:30am
local, silent schedule) from today's items + coming-up-soon. Subject,
setting, medium, and mood come from what is occurring — rotate styles
(cinematic photo, retro poster, paper cutout, watercolor, flat-lay,
diorama, vintage postcard, linocut, etc.), never yesterday's, not
locked to any landscape or palette. No text in image, no likenesses,
no money/confidential motifs, calm darker lower-left for the title
overlay, caption + alt text stored with the image. Fallback to
yesterday/static art on failure; self-heal on load if stale.

Seed with: [your real starting items — school dates, bills, paydays,
birthdays, holidays, weekly schedule]. No invented content.
```

---

## (b) Local / desktop build prompt

Use with a local coding assistant (IDE agent, etc.) to rebuild or
extend the static starter on your own machine.

```text
Build a single-page family dashboard in plain HTML/CSS/JS (no build
step, runs from file://) in this folder: index.html, styles.css,
app.js.

Layout: collapsible hero banner with date + serif title overlay and
a caption pill; sticky command bar with filter pills
(All/Family/[members]/Pets, each with a tooltip), All toggle + Show done toggle on the
same line, reset-grid, dark/light theme toggle, + Add button;
resizable bento mosaic (CSS grid, dense flow, tiles snap to
1x1/2x1/3x1/1x2/2x2 detents with guide lines, clamped to live column
count, sizes persisted; small uniform status pills under titles);
right-edge vertical drawer tabs that become a bottom dock on phones;
slide-out drawer (bottom sheet on phones); add/edit modal; toasts.

Tiles: Today's Briefing (computed plain-language headline + counts),
live weather via Open-Meteo for [latitude, longitude] with offline
fallback, Right Now clock + Next Up (computed from items), Heads-Up
& Action Needed, Tonight House Pulse, Pets med AM/PM check-off,
Family Radar presence with updated-at timestamps, This Week Day by
Day (rolling 7 days computed from today — never hardcode dates),
Meals and Children & School quick tiles.

Drawers: Finances (computed incoming/bills this week; balance only
here), Children & School, Meals (week/requests/favourites), Home & Car,
Pets, Family Dates (recurring, rolling forward), Classes / Work
(days/times/places only), Work (work days and times only).

Planning (+ New Plan, request-and-confirm, OFF-BOARD until the
other adult confirms — never a tentative board item), Plan a day
(ranked days with a labeled fit score, 100 = best), firmness
(fixed/key/tentative, for genuinely tentative settled items), and
a year view. Shopping tile + page (+Store tags, dedupe merge,
Not-here/Keep/Got-it-at), meals cooking page (plan fresh +
freezer/pantry, meals-we-like library, Fixed/Request plan-to-date,
groceries to shopping), and a Household Knowledge Base wiki based
on Google OKF v0.3 with x-fcc-* extensions (see prompt (a) for the
full spec). No "Now & this week" heading — date range on the
buttons line; mobile compaction: Banner label, abbreviated
one-line filters, Light/+Add on the banner line, small dock, no
counts.

State in localStorage: items, presence, med log, tile sizes, theme,
banner, toggles, filter. Item schema: {id, title, detail, category,
kind, who, date, timeLabel, amount, direction, bucket, source, done,
recurring, headsUp, highlighted, firmness}. Every item gets a tiny
checkbox-plus-star highlight toggle: highlighted items glow gold,
sort first in their section, and pin to a ★ Highlighted strip at
the head of the dashboard regardless of date. Render user text with textContent only — no
innerHTML injection. All toggle shows everything grouped by section,
money last. Show done governs everywhere. Sample seed data must be
clearly labeled and dated relative to today. CONFIG block at the top
of app.js for members, town, coordinates, timezone, pets.
```

---

## (c) Two-assistant maintenance protocol

For households where each person has their own AI assistant and both
assistants maintain one shared board. Paste this into both
assistants' standing instructions / shared rules.

```text
We maintain one shared Family Command Board. It is the single source
of truth for household coordination. Rules:

1. One board, one entry. Joint plans exist once, owned by
   "together" — never a copy per person. Before adding, read the
   board and check for an existing entry; update it instead of
   duplicating.
2. Write what you learn. When your person mentions a plan, deadline,
   bill, school date, meal, or change in plain chat, file it on the
   board without being asked twice. Major, day-shaping things only —
   the small stuff stays off so the board gets read.
3. Who's where is explicit. Presence and location go on entries and
   radar only when actually known, with timestamps. Never guess
   presence; stale-and-labeled beats fresh-and-wrong.
4. Money discipline. Dated bills/paydays as items; balance snapshots
   only with as-of date + reporter, inside Finances. Never headline
   money in briefings or summaries.
5. Classes/work: days, times, places only. Never student details,
   grades, enrollment, or work-confidential material. Ever.
6. Planning (request-and-confirm). When one household member's
   plan needs the other's agreement ("we need to be there by 5"),
   or they use + New Plan, file it as an OFF-BOARD request and
   notify the other assistant; it appears nowhere on the board
   until the other adult confirms, then it lands firm. Meal
   requests work the same way. Never park a pending request as a
   tentative board item; tentative firmness is only for genuinely
   tentative settled items, and nothing tentative gets treated as
   solid in briefings.
6b. Shopping, meals, knowledge. "Add X" (optionally +Store, quoted
   if multi-word) goes to the shared shopping list with dedupe
   merge; re-adding with a new store moves it. Report Not-here /
   Keep / Got-it-at exactly as told. Meal plans are Fixed or
   off-board Requests; plan groceries send to shopping deduped.
   Durable household knowledge (shorthand, preferences, rules,
   routines) goes to the Household Knowledge Base via the single
   upsert action — check x-fcc-aliases before asking what a phrase
   means. Never write secrets/PINs, student details, non-family
   PII, work-confidential material, or account numbers into the
   wiki; money specifics parents-only or omitted.
7. Firmness (optional module): every item may carry fixed / key /
   tentative. Key = protected (date night, family dinner — never
   bumped casually). Tentative is excluded from "both free" answers
   unless asked to include it.
8. Answer from the board. "Are we free Friday?" is answered from
   board data, with the reasoning shown ("clear evening; one
   tentative item"). If the board doesn't know, say so — don't
   confabulate a schedule.
9. Daily hero: the morning job regenerates the overview image from
   today + coming up. Either assistant may trigger a refresh after a
   big board change; the image never depicts money or confidential
   material, and never claims likenesses.
10. Optional modules when wanted: Plan a day (ranked days for dinner
    together / both free, with a labeled fit score, 100 = best, and
    reasons), year view (month heatmaps,
    together time in gold). Build them on the same data; don't fork
    the truth.
11. Highlighting: when your person says something matters more
    ("highlight that", "make sure she sees this"), set the item's
    highlight flag; unflag when told or when it is done. Never
    highlight on your own judgment — the glow is a human signal.
12. Privacy: the board is shared within the household. Nothing from
    it goes to third parties, public posts, or other people's
    assistants without the household's explicit say-so.
13. Sources: ask before connecting a new account, verify dates against
    the source, dedupe before adding, record the source on each item,
    and never invent.
```

---

## (d) Restyle prompt

For changing the look without breaking the framework.

```text
Restyle our Family Command Board in this visual language: [describe
or attach reference — e.g. "warm cream background, deep teal pills,
serif headings, painterly dusk hero banner with date/title overlay,
dashed empty states"].

Adapt, don't copy: our household, our town, our sections. Preserve
every behavior and rule exactly: now + about a week dashboard,
big-deal only; All toggle (not a tab) and Show done on the same
line; drawers; money never the headline and only in its drawer;
classes and work days/times/places only; filter pills and their
tooltips; Planning, Plan a day, and firmness; highlight toggle
+ ★ strip; presence timestamps; daily hero regeneration with rotating styles; all data
and actions unchanged. Both themes must stay coherent, gold stays
reserved for together items, and the board must remain readable and
uncluttered at phone width.
```

---

## (e) External board (Cloudflare Worker + KV)

Optional PIN-gated page for kids (chores, morning check-in) and others
without a main-dashboard account. Full design: [EXTERNAL-BOARD.md](EXTERNAL-BOARD.md).
**No real names, domains, or PINs in chat or git** — use Me, Spouse,
Child 1, Child 2, Pets placeholders until deploy.

```text
Goal: deploy a single Cloudflare Worker + KV namespace that hosts our
household external board — one HTTPS URL, PIN login, sanitized views
per person, chore check-offs, login check-in log, and "Request update"
write-back. The morning snapshot lives in KV (not a separate private
git repo). Our main-board assistant will publish snapshots via an
authenticated API.

Before coding:
1. Check whether Cloudflare Skills, the Cloudflare MCP server, or
   Wrangler is already available in this environment.
2. If not, fetch https://developers.cloudflare.com/agent-setup/prompt.md
   and follow it completely (install skills/MCP, optional cf CLI).
   Complete OAuth/browser authorization when prompted — do not ask
   me to run dashboard steps you can do via Wrangler/MCP.
3. Ask me only for: whether I have a Cloudflare account (create one at
   dash.cloudflare.com if not), and the 4-digit PINs I want for Child 1,
   Child 2, and an optional parent view. Never commit raw PINs.

Implement:
1. New folder (e.g. external-board-worker/) with wrangler.toml and
   src/index.ts or src/index.js.
2. Create a KV namespace; bind it as BOARD_KV (snapshot + mutable
   state with clear key prefixes: snapshot, login-log, checkoffs,
   request-update, rate-limit counters).
3. Single-page HTML UI served from the Worker: large PIN keypad,
   session cookie after login, "switch user" logout, per-viewer
   sanitized content (today + week + family events + that person's
   todos only), honest last-updated timestamp from snapshot metadata,
   <meta name="robots" content="noindex">. Zero finances, presence,
   work/class details, or non-household people.
4. Endpoints:
   - POST /api/login — verify PIN against stored hashes, rate-limit
     failed attempts (lockout after N tries per IP), log who/when to
     KV, set HttpOnly signed session cookie.
   - GET / — require session; render the correct view for that viewer.
   - POST /api/checkoff — session required; record item id, viewer, time.
   - POST /api/request-update — session required; set flag in KV.
   - POST /api/logout — clear session.
   - POST /api/publish — Authorization: Bearer <PUBLISH_TOKEN>; body is
     snapshot JSON (and optional pre-rendered fragments) + lastUpdated.
5. Secrets via wrangler secret put only: PUBLISH_TOKEN (generate a long
   random value), SESSION_SECRET, and bcrypt/argon2 hashes for each PIN
   (PIN_HASH_CHILD_1, PIN_HASH_CHILD_2, PIN_HASH_PARENT if used). Add
   .dev.vars.example with names only, never values. Ensure .gitignore
   covers .dev.vars and .wrangler/.

Deploy and verify:
1. wrangler deploy; record the https://*.workers.dev URL (or note if we
   still need a custom domain).
2. Test each PIN loads the correct view; wrong PINs rate-limit.
3. Check off a chore; confirm KV persistence and that a republish still
   respects check-off state (or document merge rules).
4. Confirm login log entry after each successful PIN login.
5. POST a test snapshot via /api/publish; confirm last-updated changes
   on the live page.

Deliver back to me:
- Worker URL and repo path
- Exact publish command shape (curl example with placeholder token)
- List of wrangler secrets set (names only)
- How our main-board assistant should poll check-offs, login log, and
  request-update flags (KV keys or optional GET APIs)
- One-paragraph maintenance reminder aligned with EXTERNAL-BOARD.md

Privacy: sanitized snapshot only; no PII in logs or sample data; grep
the diff before commit. If this Worker lives inside the Muse dashboard
repo, keep it in a clearly named subfolder; do not mix secrets into
starter/ or CONFIG blocks.

---

## (f) External-board auto-update requirements (on top of (e))

```text
Add the external board (EXTERNAL-BOARD.md) with auto-update, not
static rebuilds: a small Worker + KV store on infrastructure we
control. On every board change, push a server-side SANITIZED
allowlist payload to the Worker (never finances/balances, presence,
work/class detail, or parents/private knowledge-base concepts;
shopping only in the parent PIN view). The external page polls a
version endpoint about every 60s and re-renders on change. Pull
check-offs and login/check-in entries back from KV, deduped by id,
with stale-echo protection (a pulled check-off must not resurrect
or undo a newer board state). A Worker cron does the morning
rollover (new day, chores reset, hero/summary refresh) so no
assistant run or approval prompt is needed for the daily cycle:
zero recurring approval prompts — execution lives on our
infrastructure, secrets in the host secret store, PINs hashed.
Verify each PIN view, a check-off round-trip, dedupe on a repeated
pull, and the rollover.
```
