# The Daily Hero Image

The overview banner at the top of the board regenerates **every day**
from what is happening that day and coming up soon. It is the board's
emotional front door: one glance tells you what kind of day this is
before you read a single tile.

## The one rule

**What is occurring drives everything** — subject, setting, medium,
and mood. The image is not locked to a style, a landscape, or a
palette. A class day might be a chalkboard-and-coffee still life; a
birthday a retro poster; a snow day a miniature village; a quiet
Sunday an overhead breakfast flat-lay. Your town may appear when it
fits naturally; it is never required.

## Inputs

From the board, in priority order:

1. **Today's items** (non-money): events, dinners, school/work shape.
2. **Coming up soon**: big-deal items in the next ~3–7 days (holiday,
   trip, game, birthday, school resume).
3. **Season + weather**: snow, early dusk, heat wave, first warm day.
4. **Household motifs**: pets, hobbies, the meal planned tonight.

Money is always excluded. So is anything confidential (see
guardrails).

## Style rotation

Rotate the medium deliberately so consecutive days feel different.
Store the style used in the hero record and never repeat yesterday's.

- cinematic photo
- editorial illustration
- retro travel poster
- paper cutout
- watercolor
- comic panel
- still life
- overhead flat-lay
- miniature diorama
- neon night scene
- vintage postcard
- linocut print
- claymation scene
- blueprint / technical drawing
- storybook gouache

A simple deterministic pick (day-of-year mod list length) works; skip
forward one if it equals yesterday's stored style.

## Prompt template

```
Wide panoramic banner artwork: {style} (no text).
Let what is happening drive the subject, setting, and mood —
today and soon: {motif 1}; {motif 2}; {motif 3}.
Seasonal feel: {season/weather}.
{town} may appear only if it fits naturally; it is not required.
Any people are generic figures with no likeness of any real person.
Family-friendly, interesting, with a calm, darker area in the
lower-left so a title can overlay readably. High resolution.
Absolutely no text, letters, numbers, logos, or watermarks.
```

Motifs are short scene phrases derived from items, not item titles
verbatim: "a cozy snow-day house, sleds, and cocoa steam" beats
"School closed." Two or three motifs maximum — more becomes collage
soup. (Unless collage is today's style. Then lean in.)

## Caption

Every hero carries a caption, shown in the pill on the banner and as
alt text:

> Wednesday — library run today; game day Saturday

The caption says what the image reflects, in plain language, so the
artwork is legible as information and accessible to screen readers.

## Guardrails

- **No text in the image.** Date/title overlay is HTML. Generated
  text is gibberish at banner sizes and dates the image instantly.
- **No likenesses.** Generic figures only; never claim the people in
  the image are household members.
- **No money, no confidential detail.** Balances, bills, student or
  work-confidential material never become motifs.
- **Readable overlay.** Calm/darker lower-left, plus a CSS scrim.
  Beauty that fights the title loses.
- **Family-friendly**, always — this hangs in the kitchen.

## Scheduling and failure behavior

- A silent daily job regenerates the hero each morning (around
  6–7am local). Nobody should have to ask.
- **Self-heal on load**: if the stored hero date is not today when
  the board opens, regenerate then.
- **Fallback chain**: today's image → yesterday's image → static
  gradient/artwork. Never a broken or blank hero.
- Store `{ date, caption, style, image }` (see DATA-MODEL.md) so the
  rotation, caption, and fallback all have what they need.
- Generation is best-effort decoration. A failed image must never
  block the board, the briefing, or anyone's morning.

## In the starter

The static starter ships a gradient hero with a computed caption and
the style-rotation helper (`heroStyleForToday()` in `app.js`), plus a
`state.hero` slot: set `state.hero = { date, caption, style,
imageUrl }` (e.g. from your own generation script writing to
localStorage, or by hand) and the banner uses it. The shared version
automates this with `getHeroPromptSummary` / `refreshDailyHero` /
`setHeroImage` actions and a morning schedule.
