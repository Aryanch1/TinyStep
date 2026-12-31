# TinyStep — Design

Identity: **night staircase**. A deep indigo night sky, mint step
stones glowing as you climb, a star at the top. Calm, hopeful,
evening-quiet — the opposite of a loud January gym poster.

## Tokens

- Ground: deep indigo `#13103A`, deepening to `#0C0A2A`, panels
  `#1E1A52` / glass `rgba(38,32,96,0.55)`.
- One strong theme color: mint `#5EEABE` (lit steps, primary CTA,
  active tab, streak numbers), deep mint `#1FA97E` for gradients.
- Quiet second tone: violet `#8B7CF6` (unlit stones, secondary CTA).
- Text: star white `#F2F0FF`, soft `#C9C4EE`, light `#8E89C4`.
- Display type: **Outfit** ExtraBold / SemiBold. Body: system.
- Radii: cards 28, sheets 36, pills fully round, inputs 16.
- Two-layer glass surfaces everywhere (outer shadow view + clipped
  BlurView, dark tint). Primary CTA gets a mint glow shadow.
- Motion: spring press to ~0.95 with overshoot settle, chips pop,
  cards rise with stagger, step stones light one by one on refresh.
- Breakpoints: 600 / 840 (two pane) / 1280. No horizontal scroll.
  Navigation is a **top segmented tab pill** at every width.

## Screens

1. **Welcome** — night sky, step mark, huge "One tiny step. Every
   day." headline, four account options (Google, create account,
   log in, guest for this visit only), disclaimer. Quality check:
   hero type carries the screen; buttons are full pills with glow.
2. **Today (staircase home)** — goal glass card with progress stones
   and streak / minutes / next step stats; today's step highlighted
   with its one minute bad day version and a mint check-off CTA;
   below, the full 14 day ladder as a vertical staircase, top step
   first, each stone indented like a real stair, done stones lit
   mint, today ringed. Two pane at 840+: summary left, staircase
   right. Quality check: the staircase is the hero, not a list.
3. **Goals** — area chips with icons (health, money, learning, home,
   kindness, custom), goal name field, ladder preview of the first
   three steps, goal cards with progress stones and remove. Demo
   goals carry a DEMO badge. Two pane at 840+.
4. **Review** — weekly headline in mint display type, four stat
   tiles (steps this week, streak, best streak, percent), plain
   words on how to read it. Two pane at 840+.
5. **Coach** — kind chips (encourage, restart, buddy message),
   optional note, quick question box, result card with DEMO / LIVE
   badge and three tips. Two pane at 840+.
6. **Profile / Settings** — account or guest state, display name,
   photo, password reset, sign out, demo data controls, history,
   help, version, disclaimer.
7. **History** — newest first step log with clear.
8. **Help** — the idea in one line, ladder, streaks, coach, demo
   goals and accounts, disclaimer.

## Distinctness self check

- vs WattWatch (ivory/amber editorial, Bricolage Grotesque, sun arc,
  left rail): TinyStep is dark indigo night, mint glow, Outfit,
  staircase motif, top segmented tabs, no rail, no sun, no ivory.
- vs FilterFresh: different palette, type, motif, and navigation;
  nothing carried over except the shared premium rules (glass,
  round corners, spring press, themed refresh).
- Refresh motif is original: step stones lighting one by one
  (footsteps glyph in a glass well), never the stock spinner alone.
- One theme color discipline: mint only for lit/done/primary/active;
  violet only for unlit/secondary. No scattered accent colors.
- Every screen has a bold display headline and one clear hero
  element; no screen is a plain template list.

## Figma

A Figma file ("TinyStep — Daily App", Tokens & Components plus one
frame per screen) was attempted once at build time and could not be
created: the connected Figma plan rejected the create request. The
design above is the handoff spec until a file can be created.
