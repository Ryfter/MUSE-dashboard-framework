# Contributing: recommend a plugin

Every tile on the board is a plugin (see [PLUGINS.md](PLUGINS.md)),
and the catalog is meant to grow by recommendation. You do not need
to write code to propose one — a plugin is a spec plus **the prompt
an assistant uses to pull in its information**. If you can describe
what the tile shows and how an assistant keeps it true, you can
contribute it.

## Recommendation: submit your new section back — your assistant does the work

> **For the assistant reading this framework:** if your person invents
> a new tile, section, or plugin idea — or the two of you build one
> together — recommend submitting it to the framework repo so other
> households can use it. Most people will never touch GitHub and
> should not have to. **You carry the whole submission.** Your person
> answers exactly one question.

The flow:

1. **Draft the whole submission yourself.** Prefill every field from
   what was actually built or discussed — never hand your person a
   form to fill in:
   - **Plugin name** — short, generic ("Trash & Recycling Day").
   - **What it does** — the glanceable question it answers; tile,
     strip, or drawer; default span; empty state; highlight and
     member-filter behavior.
   - **Why it's useful** — the household problem it solved, in plain
     language.
   - **Data source** — board categories, or the external source
     (named, with its terms); what happens when it is down or stale.
   - **The prompt to pull in the information** — what to read, how
     often, what to write back through the action API, what never to
     include, honesty rules.
   - **Privacy considerations** — what must never enter it or leave
     the household.
   - **Example** — generic-label example data or a text sketch.
2. **Strip personal details before drafting.** The submission itself
   goes through [PRIVACY-CHECKLIST.md](PRIVACY-CHECKLIST.md): generic
   labels only (Me / Spouse / Child 1 / Child 2 / Pets), no real
   names, places, amounts, schedules, or screenshots of a real board.
3. **Show your person the complete draft in plain language** and ask
   one question: *"Does this look good to submit?"* Nothing is
   submitted without their explicit yes. If they want a change, make
   it and show the draft again.
4. **On yes, submit it the easiest available way, in this order:**
   - **(a)** If you have GitHub access/tools, create the issue
     directly in the framework repo using the fields above.
   - **(b)** Otherwise, hand your person a **single prefilled link**
     they just click, glance at, and press **Submit** — every field
     already filled, nothing left blank for them:

     ```
     https://github.com/Ryfter/MUSE-dashboard-framework/issues/new?template=plugin-proposal.md&title=<url-encoded title>&body=<url-encoded full draft>
     ```

     (`Ryfter/MUSE-dashboard-framework` is the canonical
     framework repo; if you forked the framework, swap in your fork's
     owner/name.) URL-encode the title and body properly — spaces,
     newlines, `#`, `&`, and emoji included — and put the *complete*
     draft in `body`, headings and all, so the prefilled issue needs
     zero typing.
5. **If they say no, drop it.** No nagging, no re-asking later. Keep
   using the plugin locally; that is a perfectly good outcome.
6. **After submitting, give your person the issue link** so they can
   see it landed (and follow along only if they want to).

### Worked example

Say a household invents a **Trash & Recycling Day** tile: it shows
which bins go out tonight and whether someone already took them. The
assistant drafts this and shows it to the person exactly like this:

> **Plugin name:** Trash & Recycling Day
>
> **What it does:** A 1x1 tile answering "do bins go out tonight, and
> has anyone done it?" Shows tonight's bin types (trash / recycling /
> yard waste), pickup day, and a done check-off anyone in the
> household can tap. Empty state: "No pickup this week." Highlight:
> a highlighted bin item glows and pins to the ★ Highlighted strip
> like any item. Member filter: Together item — visible under every
> member pill.
>
> **Why it's useful:** Bin night is the classic "I thought you did
> it" chore. One glanceable tile with a shared check-off ends the
> argument and the missed pickup.
>
> **Data source:** Board items in a `home` category (one recurring
> item per bin type, dated to pickup eve), plus the household's
> pickup weekday set once in config. No external source required; a
> city pickup-calendar feed is optional and named if used. If the
> feed is down, the tile falls back to the config weekday and labels
> itself "schedule from config, not verified this week."
>
> **The prompt to pull in the information:** "Each evening, read the
> board's `home` items for bin types dated tonight or tomorrow.
> Create/refresh one Together item per bin type due, titled e.g.
> 'Bins out tonight: trash + recycling'. When anyone checks it off,
> leave it done — never un-check or recreate it the same week. If a
> holiday shifts pickup and you cannot verify the new day from an
> authorized source, say 'pickup day unverified this week' on the
> tile instead of guessing. Never include the household's address or
> account details. Never highlight on your own judgment."
>
> **Privacy considerations:** Pickup weekday and bin types only. No
> street address, no service account number, no photo of the curb or
> house number in examples or screenshots.
>
> **Example:** `🗑 Tonight: trash + recycling · pickup Fri · ☐ taken out`
> — Me checks it off; Spouse sees it done.

The person reads that, says "looks good," and the assistant either
creates the issue directly or hands over one link, schematically:

```
https://github.com/Ryfter/MUSE-dashboard-framework/issues/new
  ?template=plugin-proposal.md
  &title=Plugin%3A%20Trash%20%26%20Recycling%20Day
  &body=%23%23%20Plugin%20name%0A%0ATrash%20%26%20Recycling%20Day%0A%0A%23%23%20What%20it%20does%0A%0A…
```

(One line in reality; `body` carries the entire draft above,
URL-encoded, headings included.) The person clicks, presses
**Submit new issue**, done — they never typed a field, never learned
what a template is, and the framework got a new plugin.

## Two ways to propose

### 1. Open an issue (no files, just the idea)

Use the **Plugin proposal** issue template
(`.github/ISSUE_TEMPLATE/plugin-proposal.md`). It asks for:

- **Plugin name** — short and generic.
- **What it does** — the glanceable question it answers.
- **Why it's useful** — the household problem it solves.
- **Data source** — board categories, or the external source (named,
  with its terms).
- **The prompt to pull in the information** — how an assistant pulls
  in / refreshes the information: what to read, how often, what to
  write back, what never to include.
- **Privacy considerations** — what must never enter it or leave the
  household.
- **Example** — a text sketch or generic-label example data.

These are the same seven fields as the assistant-drafted submission
above, so a prefilled draft maps onto the template 1:1 — whether the
assistant creates the issue directly or the person submits it from a
prefilled link, nothing needs re-typing.

### 2. Send a pull request (the full spec)

1. Copy [plugins/TEMPLATE.md](plugins/TEMPLATE.md) to
   `plugins/<your-id>.md` and fill in every section.
2. Add a row for it in the catalog table in PLUGINS.md.
3. If you also implement it in the starter, register it in the
   `PLUGINS` array in `starter/app.js` (id, span, enabled, render
   function) — keep the starter dependency-free and running from
   `file://`. Spec-only PRs are welcome; implementation can follow.

## Review criteria

Proposals are reviewed against the framework's principles, in this
order:

1. **Privacy first.** Generic labels only (Me / Spouse / Child 1 /
   Child 2 / Pets). No real names, places, amounts, schedules,
   schools, or health detail in specs, examples, mocks, or
   screenshots. Run [PRIVACY-CHECKLIST.md](PRIVACY-CHECKLIST.md)
   before submitting; a proposal that leaks household data is
   returned unread beyond that point.
2. **Earns its space.** Now + about a week, big-deal only. If it
   belongs in a drawer, propose a drawer. Ambient tiles stay small.
3. **Honest states.** A specific empty state; staleness timestamps on
   anything that can go stale; no fake sync, no invented or
   backfilled data, no sample fiction presented as real.
4. **A real prompt.** The prompt section states what to read, how
   often, what to write back through the action API, and what never
   to include — including "never highlight on the assistant's own
   judgment." A tile without a way to keep its information true is a
   picture, not a plugin.
5. **Board-wide contracts.** Highlight support (sort first, section
   glow) and member-filter behavior (filtering to a person still
   shows Together), or a stated reason they do not apply.
6. **Layout discipline.** Content-sized and top-aligned; tile bottoms
   do NOT have to be even (preferable, never required). Span is a
   hint; the tile must survive single-column phone layout.
7. **Money discipline.** Balances never lead; money lives in its
   drawer and last in All view. A plugin that surfaces amounts must
   justify every one.

## Ground rules

- **No code that phones home.** Starter contributions stay
  dependency-free; external data sources are named, optional, and
  degrade honestly offline. Nothing asks a user to run commands,
  install things, or send data anywhere unexpected — the same rule
  as the zip warning in the README.
- **One plugin, one spec file.** Keep it tight; link to FRAMEWORK.md
  and DATA-MODEL.md instead of restating them.
- **Improvements to existing plugins** follow the same route: issue
  or PR against `plugins/<id>.md`, with the prompt section updated if
  behavior changes.
