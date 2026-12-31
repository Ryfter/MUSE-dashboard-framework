# External board (optional workflow)

A read-mostly external view of the board for household members who do
not use the main dashboard — kids on a wifi phone or an e-reader
browser, a grandparent, a housesitter. One page, a PIN login, and the
PIN decides whose view loads. The adults keep the full board; the
external page shows a sanitized summary plus that person's todos.

For where the board's own information comes from, see
[SOURCES.md](SOURCES.md).

This is optional. Add it when someone in the household needs the board
"as is" but has no account on the main dashboard — the classic case is
a chore list a kid can open every morning.

## The todos model

Todos are board items with an assignee. Suggested assignees:

| Assignee | Sees it on |
|---|---|
| Me / Spouse | Main dashboard |
| Couple (together) | Main dashboard; external parent view |
| Child 1 | Main dashboard + Child 1 external view |
| Child 2 | Main dashboard + Child 2 external view |
| Pets | Main dashboard + whichever external view the household assigns pet care to |

Adults see every todo on the main dashboard (see
[tiles/todos.md](tiles/todos.md)) and create them there, or by telling
their assistant. A todo carries: title, assignee, optional due
date/time, optional repeat (daily chores), done state, and who marked
it done and when.

## One page, PIN decides the view

- **One URL for everyone.** One bookmark on the e-reader, one on the
  phone. No per-person secret links to leak or lose.
- **PIN login.** Each person has a short PIN (4 digits is plenty with
  rate limiting). Big keypad, simple HTML, works in an e-reader
  browser. Child 1's PIN loads the summary + Child 1's chores;
  Child 2's PIN loads the summary + Child 2's todos + pet todos; an
  optional parent PIN loads everything.
- **Session cookie** keeps them logged in for the day; a "switch
  user" button clears it when someone else picks up the device.
- **Shopping is parent-PIN-only.** The shared shopping list
  ([tiles/shopping.md](tiles/shopping.md)) appears only in the
  parent view; children's views never include it.
- **Rate-limit PIN attempts** in the server layer (e.g. lock the PIN
  pad for a few minutes after several misses). A 4-digit PIN without
  rate limiting is a suggestion, not a gate.

## Login log = morning check-in

Every login is logged with who and when, and the log syncs back to the
main board: "Child 1 checked in 7:12 AM." Optional extras, only if
the household wants them: a morning streak, and a nudge to a parent
if a child has not checked in by a set time. The log is the point —
it turns a snapshot into a small accountability loop: publish chores,
kid logs in, checks them off, parents see it on the dashboard.

## Auto-update: Worker + KV, not static rebuilds

The current pattern is a small **Worker + KV store** (Cloudflare
Workers/KV is one proven shape; any equivalent edge/serverless
store works) that keeps the external page current continuously —
no snapshot rebuilds, no deploy hooks, no assistant-as-timer:

- **Sanitized push on change.** Whenever the board changes, the
  board's server side pushes a **sanitized allowlist payload** to
  the Worker: only the fields each PIN view may see (today, the
  week, that person's todos; shopping in the parent view only).
  Sanitization happens server-side before the push — never ship
  the full board and hide fields in the page. Finances/balances,
  presence, work/class detail, and `parents` /
  `private-never-share` knowledge-base concepts never leave.
- **Pull check-offs and logins.** Chore check-offs and login/
  check-in entries written to KV are pulled back to the main board
  **deduped by entry id**, with **stale-echo protection**: a pulled
  entry must not resurrect a deleted todo or undo a newer board
  state — compare ids/timestamps and apply each external entry
  exactly once.
- **Morning rollover by Worker cron.** A scheduled Worker job rolls
  the day over (new date, daily chores reset, summary/hero refresh
  hooks) at a set local time. The daily cycle needs no assistant
  run and no human tap.
- **Version polling.** The external page polls a lightweight
  version endpoint about **every 60 seconds** and re-renders when
  the version changes, so a check-off on the main board (or a new
  chore) appears on the kid's screen within a minute. The page
  still shows its last-updated time honestly.
- **Zero recurring approval prompts.** The design rule: move
  execution to infrastructure the household controls (the Worker,
  its cron, its KV) so keeping the external page current never
  generates a daily approval card, deploy click, or assistant
  babysitting run. Approvals are for setup and for genuinely new
  actions, not for the loop.
- **PIN views are sanitized allowlists.** Each PIN maps to a view
  definition listing exactly what it may render; the Worker serves
  only that slice. PINs are stored hashed in the host secret store,
  attempts rate-limited, and secrets never live in a repo or chat.
  The served page is reachable by anyone with the URL, which is
  exactly why the PIN gate and the allowlist exist.
- **"Request update"** remains as a manual nudge: it flags KV, and
  the next push/poll cycle refreshes the page — a fallback, not
  the mechanism.

The external page is driven by a **snapshot** (sanitized HTML or JSON
the Worker renders). Two things still need durable storage behind it:

- **Chore check-offs.** Tapping a chore done writes who/what/when to
  KV. The assistant polls KV (or a small read API) and syncs
  check-offs back to the main board, so the dashboard and the
  external page agree.
- **"Request update" button.** Writes a flag to KV; the assistant sees
  it on its next poll, regenerates the snapshot, and **publishes** the
  new snapshot to KV (no redeploy). The page always shows its
  last-updated time honestly — a stale snapshot that admits it beats
  one that pretends.

## Hosting pattern (recommended): Cloudflare Worker + KV

One small **Worker** serves the PIN-gated page and APIs. **KV** holds:

1. **The morning snapshot** — sanitized summary + per-person todos as
   JSON (and/or pre-rendered HTML fragments). The household assistant
   updates this with an authenticated `POST` when the main board
   changes or each morning. No private snapshot repo, no CI rebuild,
   no deploy hook that can go stale while the site still looks "fine."
2. **Mutable state** — login log entries, chore check-offs, and
   request-update flags (often a second KV key prefix or namespace;
   one namespace with clear key names is enough to start).

Flow:

```text
Main board assistant  --POST /api/publish (token)-->  KV snapshot
Kid's phone           --PIN login-->  Worker  --reads-->  KV
Kid checks chore      --POST check-off-->  Worker  --writes-->  KV
Assistant poll        --reads check-offs / flags-->  syncs main board
```

**Why this shape:** HTTPS on a stable URL, serverless cost near zero on
the free tier, secrets live in Wrangler — not in git. The Worker can
stay deployed for months; only the KV snapshot changes day to day.

### Worker minimum contract

Your agent can implement details, but these pieces should exist so any
assistant can maintain the board without guessing.

**`wrangler.toml` (conceptual)**

- Worker entry (`src/index.ts` or `src/index.js`).
- **KV binding** for snapshot + state (one namespace is fine), e.g.
  `BOARD_KV`.
- Optional **vars** for non-secret config (session cookie name, max PIN
  attempts, lockout seconds, public `noindex` behavior).

**Secrets / env (never committed — `wrangler secret put`)**

| Secret | Purpose |
|---|---|
| `PUBLISH_TOKEN` | Bearer token for the household assistant's snapshot publish |
| `SESSION_SECRET` | Signs session cookies |
| Per-person PIN | Store **hashes** only (e.g. `PIN_HASH_CHILD_1`, …); agent generates bcrypt/argon2 at setup |

Humans choose PINs once; the agent hashes them and never logs the raw
digits.

**HTTP surface (minimum)**

| Method / path | Who | Behavior |
|---|---|---|
| `GET /` | Browser (after session) | Single-page external board for the logged-in viewer |
| `POST /api/login` | Browser | Body: PIN → verify hash, rate-limit by IP (+ optional key), append login log to KV, set HttpOnly session cookie |
| `POST /api/logout` | Browser | Clear session ("switch user") |
| `POST /api/checkoff` | Browser (session) | Record todo id + who + timestamp in KV |
| `POST /api/request-update` | Browser (session) | Set request-update flag + timestamp in KV |
| `POST /api/publish` | Assistant | `Authorization: Bearer <PUBLISH_TOKEN>` — replace snapshot JSON/HTML + `lastUpdated` in KV |
| `GET /api/version` | Browser (session) | Lightweight version stamp; page polls ~every 60s and re-renders on change |

A **Worker cron trigger** does the morning rollover (new day,
daily chores reset, summary refresh) so the daily cycle needs no
assistant run or approval prompt. Optional read helpers for the assistant (`GET /api/checkoffs`, `GET
/api/login-log`, `GET /api/flags`) keep maintenance simple; the Worker
can expose them with the same publish token or a separate read token.

**Response rules**

- Invalid PIN → generic error, no hint which digit failed.
- After N failures → 429 + retry-after (enforce in KV or memory).
- Snapshot render: **never** finances, presence, work/class detail, or
  people outside the household; include `noindex` in HTML.
- Every view shows **last updated** from the snapshot metadata.

For a full paste-ready build prompt (scaffold, deploy, verify), use
section **(e)** in [BUILD-PROMPTS.md](BUILD-PROMPTS.md#e-external-board-cloudflare-worker--kv).

## Setting up Cloudflare with your AI agent

You do not need to learn the Cloudflare dashboard first. Hand your
coding agent the repo plus the build prompt in BUILD-PROMPTS.md **(e)**,
or point it at Cloudflare's official one-shot setup instructions:

**https://developers.cloudflare.com/agent-setup/prompt.md**

That prompt installs **Cloudflare Skills**, the **Cloudflare MCP
server**, and (optionally) the **`cf` CLI** for Claude Code, Cursor,
Codex, Antigravity CLI, and other agents. Re-fetch that URL anytime to
confirm you have the current instructions.

**You (human) — small, unavoidable steps**

1. Create a free [Cloudflare account](https://dash.cloudflare.com/sign-up)
   if you do not have one.
2. When the agent enables MCP or Wrangler, **authorize in the browser**
   (OAuth) so it can create KV and deploy Workers in your account.
3. **Choose 4-digit PINs** for each external viewer (Child 1, Child 2,
   optional parent). Tell them to the agent once in a private chat;
   they should end up only as hashes in Wrangler secrets.

**Your agent — the rest**

1. Confirm Cloudflare Skills/MCP or Wrangler is available; if not,
   fetch and run through `agent-setup/prompt.md`.
2. Scaffold the Worker project (`wrangler.toml`, `src/`), create the
   KV namespace, wire bindings.
3. Implement the endpoints above (PIN gate, read view, check-off,
   request-update, login log, publish).
4. Run `wrangler secret put` for `PUBLISH_TOKEN`, `SESSION_SECRET`, and
   PIN hashes — **never** commit secrets or raw PINs to git.
5. `wrangler deploy`, open the Workers URL (or attach a custom domain
   later), run verification (each PIN → correct view; check-off
   persists; login log writes; bad PINs rate-limit).
6. Document for the household assistant: Worker URL, publish endpoint,
   token name, and how to poll check-offs / flags.

If the agent stalls, the usual fix is completing OAuth for Cloudflare
MCP or running `npx wrangler login` once.

## Alternative hosting (brief)

**Cloudflare Pages + private snapshot repo** — older pattern: a private
git repo holds generated static HTML; CI rebuilds on push or deploy
hook; Pages Functions + KV for PIN and write-back. Works, but rebuild
timers can lag while the site looks current, and you maintain an extra
repo. Prefer **Worker + KV** unless you already run Pages this way.

**Home-wifi local server.** Serve the page from a computer on the
home network. Write-back is easy and nothing leaves the house, but
it only works at home.

**Public unlisted link, no server layer.** Simplest to publish;
check-offs cannot write back and there is no login log.

**Daily snapshot image** sent to a family chat. Zero exposure, not
live, no interaction.

## What the external summary includes — and never includes

Includes: today, the coming week, family events, that person's
todos; the shopping list in the **parent PIN view only**. Never
includes: finances or balances, presence/location, work or class
detail, pending (unconfirmed) plan/meal requests, `parents` or
`private-never-share` knowledge-base concepts, anything about
people outside the household. Add `noindex` so search engines leave
it alone. When in doubt, leave it off the external page; the main
dashboard is where detail lives.

## Setup checklist

1. Add the todos tile to the main board; agree the assignee list.
2. **Worker + KV:** give your agent [BUILD-PROMPTS.md (e)](BUILD-PROMPTS.md#e-external-board-cloudflare-worker--kv)
   plus the auto-update requirements in (f). Deploy one Worker
   with KV bound; confirm secrets are in Wrangler only. Implement
   PIN auth (hashed, rate-limited), sanitized push endpoint,
   check-off/login pull with dedupe + stale-echo protection,
   version endpoint (~60s page polling), and the morning-rollover
   Worker cron.
3. Choose PINs; agent stores hashes via `wrangler secret put`. Generate
   a long random `PUBLISH_TOKEN` for the household assistant; store in
   the assistant's secret store, not the repo.
4. Assistant publishes the first sanitized payload via
   `POST /api/publish`, then verifies: each PIN loads only its
   allowlisted view (shopping parent-only), a check-off round-trips
   exactly once, a repeated pull dedupes, the login log records the
   visit, version polling refreshes within ~60s, the rollover
   fires, last-updated time is shown, invalid PINs hit rate limits.
5. Bookmark the Worker URL on each device. Watch the first few mornings
   before adding streaks or nudges.

## Assistant maintenance prompt

> The Worker + KV auto-update loop runs itself: sanitized push on
> board change, ~60s version polling on the page, morning rollover
> by Worker cron — zero recurring approval prompts. Your job is
> oversight, not operation: pull login/check-in entries and chore
> check-offs from KV deduped by id with stale-echo protection, sync
> them to the main board exactly once, and verify periodically that
> each PIN view still shows only its allowlist (shopping parent-PIN
> only; never finances, presence, work/class detail, pending
> requests, or parents/private knowledge-base concepts). Report a
> missed morning check-in only if the household asked for that
> nudge; report a broken push/pull/rollover like a firing, not
> silently.
