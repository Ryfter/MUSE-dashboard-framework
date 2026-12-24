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

## Write-back: check-offs and "Request update"

The external page is a snapshot, so two things need a server layer
behind it:

- **Chore check-offs.** Tapping a chore done writes who/what/when to
  the server store. The assistant polls the store and syncs
  check-offs back to the main board, so the dashboard and the
  external page agree.
- **"Request update" button.** Writes a flag to the store; the
  assistant sees it on its next poll, regenerates the snapshot, and
  redeploys. The page always shows its last-updated time honestly —
  a stale snapshot that admits it beats one that pretends.

## Hosting pattern (Cloudflare Pages example)

Any static host with a small serverless layer works. One proven
shape, using Cloudflare Pages:

- A **private repo** holds the snapshot source. The assistant
  generates the external page from live board data, commits, and
  triggers a rebuild — a merge to main, or a POST to a private
  deploy-hook URL. The host pulls the repo, runs the build script,
  and serves the output folder over HTTPS.
- **The assistant is the timer.** It regenerates the snapshot each
  morning (same run as the daily hero works well) and whenever todos
  change, then POSTs the deploy hook. Do not rely on CI scheduler
  timers for the morning rebuild — they can start hours late while
  still reporting success, and time passing changes nothing until a
  rebuild happens.
- **Serverless functions + KV** (Pages Functions + a KV namespace, or
  the equivalent elsewhere) handle PIN verification, the login log,
  chore check-offs, and the request-update flag.
- **Secrets stay secret.** The deploy-hook URL and the PINs live in a
  vault or the host's secret store — never in the repo, never in
  chat. The snapshot repo is private; the served page is public to
  anyone with the URL, which is exactly why the PIN gate and the
  sanitized summary exist.

## What the external summary includes — and never includes

Includes: today, the coming week, family events, that person's todos.
Never includes: finances or balances, presence/location, work or
class detail, anything about people outside the household. Add
`noindex` so search engines leave it alone. When in doubt, leave it
off the external page; the main dashboard is where detail lives.

## Alternatives

- **Home-wifi local server.** Serve the page from a computer on the
  home network. Write-back is easy and nothing leaves the house, but
  it only works at home.
- **Public unlisted link, no server layer.** Simplest to publish;
  check-offs cannot write back and there is no login log.
- **Daily snapshot image** sent to a family chat. Zero exposure, not
  live, no interaction.

## Setup checklist

1. Add the todos tile to the main board; agree the assignee list.
2. Create the private snapshot repo and the static-host project;
   connect them; create the KV store and functions for PIN auth,
   login log, check-offs, request-update.
3. Choose PINs; store them and the deploy-hook URL in a vault.
4. Assistant generates the first snapshot, deploys, and verifies:
   each PIN loads the right view, a check-off lands in the store, the
   login log records the visit, last-updated time is shown.
5. Bookmark the page on each device. Watch the first few mornings
   before adding streaks or nudges.

## Assistant maintenance prompt

> Each morning, and whenever todos change: read the board, regenerate
> the external snapshot (sanitized summary + per-person todos; never
> finances, presence, or work/class detail), deploy it, and confirm
> the new last-updated time is live. Poll the server store for login
> log entries, chore check-offs, and request-update flags; sync
> check-offs and check-ins back to the main board; regenerate on a
> request-update flag. Report a missed morning check-in only if the
> household asked for that nudge.
