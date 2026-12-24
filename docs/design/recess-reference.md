# Recess Visual Reference

Recess is the canonical visual reference for the Forge shell, adopted by
[`ADR-0008`](../architecture/decisions/ADR-0008-recess-shell-design.md). The repository-owned
Playwright baselines under `tests/e2e/recess-shell.visual.spec.mjs-snapshots/` are the approved
states; this document records the rules behind them.

## What Is Canonical

- Shell layout: labelled rail on wide screens; top bar and bottom bar at narrow widths.
- Colour, typography, spacing, radii, and the block and tile components below.
- Forge Home, Arcade, Planner, Clubs, Classes, Requests, Profile, and owner dashboard
  presentation.
- Light and dark theme behavior. Light is the default.

## What Is Not Canonical

Sample clubs and classes, activity counts, and account details shown in baselines are test data.
Product behavior remains defined under `docs/product/`.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--rx-ground` | `#FFFFFF` | `#0F0F1A` | Page background |
| `--rx-surface` | `#F3F3F8` | `#1A1A28` | Rail, quiet tiles, tab track, form panels |
| `--rx-raised` | `#14142B` | `#25253A` | Emphasis strip and Updates block |
| `--rx-ink` | `#14142B` | `#F4F4FA` | Text on ground and surface |
| `--rx-muted` | `#55556B` | `#A9A9BD` | Secondary text on ground and surface |
| `--rx-line` | `#D8D8E4` | `#34344A` | Dividers and input borders |
| `--rx-cobalt` | `#2B3FE0` | `#2B3FE0` | Primary blocks, active navigation, primary buttons |
| `--rx-link` | `#2B3FE0` | `#A3AEFF` | Text links on ground and surface |
| `--rx-yellow` | `#FFC933` | `#FFC933` | Solo and personal blocks, emphasis buttons |

Cobalt and yellow blocks keep the same colour in both themes. Text on cobalt is white
(`#FFFFFF`, secondary `#E3E6FF`). Text on yellow is always dark ink (`#14142B`, secondary
`#3A3320`), including in the dark theme.

Colour carries meaning. Cobalt marks things done together and the primary action; yellow marks
things done on your own. Do not rotate colours for decoration, and do not use gradients.

## Typography

- Headings: Bricolage Grotesque, weight 800 for page and tile titles, 700 for section titles.
- Text and controls: DM Sans, weights 400, 500, and 700.
- Page title 64 px (44 px narrow); tile title 24 to 30 px; section title 22 px; body 16 px; small
  labels 13 to 14 px. Titles use sentence or title case, never all capitals.

## Shape and Spacing

- Blocks and tiles: 24 px radius. Rail items: 16 px radius. Buttons, inputs, tabs: fully rounded.
- Interactive targets are at least 44 px tall.
- Page content is left aligned in a column of at most 1180 px with 48 px side padding (16 px
  narrow) and 24 px between sections.

## Components

- **Rail item:** icon above a 13 px label; the active item is a cobalt block with white text.
- **Page header:** title, one line of description, and section tabs where the page has them.
- **Tabs:** a rounded track on `--rx-surface`; the active tab is an ink pill.
- **Block:** a cobalt, yellow, raised, or surface panel with a heading and one action.
- **Launcher tile:** the whole tile is one button with a visible action pill.
- **Row:** a surface panel with an initials badge, title, description, meta line, and one action.
  The compact row (owner dashboard lists) uses a 44 px badge and a 16 px radius.
- **Figure:** a surface tile with a small label, one large value, and one line of detail.
- **Meter:** an 8 px track with a `--rx-link` fill. It is decorative; the value is always printed
  beside it.
- **Note card:** a yellow card for the owner's private notes (yellow marks personal content).
- **Chip:** an outlined pill naming a type, such as Club or Class.

## Game Surfaces

The Arcade games use the same tokens as the shell (`packages/design-tokens/recess.css`) and
follow the hub's theme. A game is still its own page with its own layout; these rules keep it in
the same family.

- **Ground and panels:** the page is `--rx-ground`; setup forms, lobbies, and result panels are
  `--rx-surface` blocks with a 24 px radius. No gradients, glows, glass blur, or text shadows.
- **Group colour:** games you host or join with friends (Imposter, Crossword, Jeopardy)
  use cobalt for their main action and highlighted surfaces. Deck study games (Flashcards, Quiz
  Bowl, Word Match) use yellow for the surface being studied, with an ink pill as the action.
  This matches the launcher tiles that open them.
- **Titles:** the game name is set in Bricolage Grotesque 800 in sentence or title case, never
  all capitals.
- **Buttons:** pills at least 44 px tall. One primary action per screen; secondary actions are
  outlined. Leaving or restarting is always an outlined button.
- **Fields:** selects, text inputs, and text areas use `--rx-field` with a 2 px
  `--rx-line-strong` border, a 16 px radius, and a 44 px minimum height. Every field has a
  visible label.
- **Right and wrong:** `--rx-ok` and `--rx-error` on their `--rx-ok-surface` and
  `--rx-error-surface` tints, always with a word or mark as well as the colour.

## Accessibility

Text contrast is at least 4.5:1. Every control is a real button, link, or input with an
accessible name, shows a visible focus ring, and works from the keyboard. The shell uses a small hover lift.
Crossword animates panels on entry. Jeopardy flips a selected tile, reveals the answer with
a short scale animation and shows confetti for scored answers and the finale.
The games disable these effects when the user prefers reduced motion.
