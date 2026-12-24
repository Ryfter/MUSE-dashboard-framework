# Privacy Checklist

A household board is a concentrated record of your family's life:
names, schedules, locations, money, health routines, who's home when.
That concentration is what makes it useful — and what makes it
sensitive. Treat it accordingly.

## Keep off the shared board entirely

- **Student details** — names, grades, records, anything covered by
  education-privacy law (e.g. FERPA). Classes/work entries carry
  days, times, and places only.
- **Work-confidential material** — internal projects, client names,
  unreleased plans, credentials.
- **Credentials and codes** — passwords, door/garage codes, account
  numbers, one-time codes. The board is not a vault.
- **Precise real-time location** — presence is Home/Out/Working with
  a timestamp, not a live map pin, unless your household has
  explicitly agreed otherwise.
- **Surprises** — gifts, secret plans, anything whose value depends
  on a household member not seeing it. A shared board is shared.
- **Other people's private details** — non-household names, contact
  info, health or financial facts about anyone who didn't agree to
  be on the board.

## Handle with care (fine on the board, careful beyond it)

- **Money**: balances with as-of dates, bill amounts, paydays.
  Inside the Finances drawer; never in screenshots you share.
- **Health routines**: medication schedules and check-offs. Useful
  for the household; nobody else's business.
- **Children's schedules**: school names, game times, pickup
  patterns. Patterns of a child's week deserve extra caution.
- **Presence patterns**: who's home when, over time, is a burglary
  schedule. Timestamps help the household; they help nobody else.
- **Birthdays and ages**: full birth dates are identity-theft
  ingredients. Month/day + turning age is plenty for a board.

## Before sharing screenshots or code

Run this list every time. Boards accumulate identifiers faster than
you think.

- [ ] Names of every household member, children included
- [ ] Town, school names, employer names, team/club names
- [ ] Pet names (surprisingly identifying in combination)
- [ ] Birthdays, ages, anniversaries, exact dates
- [ ] Amounts: balances, bills, paydays, transfer amounts/names
- [ ] Class/work schedule details (course codes, rooms, buildings)
- [ ] Locations in titles/details ("dentist on 5th", "cabin address")
- [ ] Presence status and timestamps
- [ ] Hero image: does it depict your actual house/street/routine?
- [ ] Browser chrome: tabs, bookmarks bar, profile name/avatar
- [ ] Code: CONFIG blocks, seed data, comments, commit history,
      file paths with usernames in them
- [ ] Metadata: EXIF in photos, document properties, git author info

When in doubt, share the framework (this package) instead of your
instance of it. The design travels; the data shouldn't.

## Assistant-specific notes

- If assistants maintain the board, agree explicitly on what they may
  write, what they must never write (the list above), and what they
  may repeat outside the household. Default: nothing leaves.
- Assistant-written entries should carry a source label so humans can
  audit where a fact came from.
- A second household's assistant gets board access only through the
  sharing you set up — never by forwarding board contents ad hoc.
- Review the board occasionally for stale sensitive items and delete
  what's no longer needed. Done items are still data.
