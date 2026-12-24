# Refactor Roadmap

This is the authoritative execution order. Only one milestone should be active unless the human
owner explicitly changes priority. Every milestone is implemented through a self-contained,
human-approved PR.

## Status Legend

- `Planned`: scoped but not started.
- `In progress`: active branch and implementation.
- `In review`: PR open; awaiting human review.
- `Complete`: merged by a human and acceptance evidence recorded.
- `Merged; follow-up required`: merged by a human with remaining checks tracked separately.
- `Blocked`: documented dependency prevents progress.

## Local Refactor Phase

| ID | Milestone | Status | Required branch |
|---|---|---|---|
| PR-01 | Canonical repository and behavior baseline | Complete | `feat/pr-01-canonical-baseline` |
| PR-02 | Workspace foundation | Complete | `feat/pr-02-workspace-foundation` |
| PR-03 | Shared contracts and app registry | Complete | `feat/pr-03-app-registry` |
| PR-04 | Figma web shell and design system | Complete | `feat/pr-04-figma-shell` |
| PR-05 | Imposter and planner micro-app migration | Complete | `feat/pr-05-simple-microapps` |
| PR-06 | Quiz Shooter and Build A Beast client migration | Complete | `feat/pr-06-multiplayer-clients` |
| PR-07 | Modular TypeScript platform server | Complete | `feat/pr-07-platform-server` |
| PR-08 | PostgreSQL-backed persistence | Complete | `feat/pr-08-postgres-persistence` |
| PR-09 | Google authentication and authorization | Complete | `feat/pr-09-google-auth` |
| PR-10 | Consolidated realtime and resilient rooms | Complete | `feat/pr-10-realtime` |
| PR-11 | Shared deck storage and processing | Complete | `feat/pr-11-deck-pipeline` |
| PR-12 | Local quality gates and full regression suite | Complete | `feat/pr-12-quality-gates` |
| PR-13 | Legacy process and compatibility removal | Complete | `feat/pr-13-legacy-removal` |
| PR-14 | Supabase Google Workspace authentication | Complete | `feat/pr-14-supabase-auth` |
| PR-15 | Server-enforced role-based access control | Complete | `feat/pr-15-rbac` |
| PR-16 | Fly.io deployment preparation | Complete | `feat/pr-16-fly-deployment` |
| PR-19 | Local authenticated Forge preview | Complete | `feat/pr-19-local-forge-preview` |
| PR-20 | Preview-only Figma visual foundation | Complete | `feat/pr-20-preview-figma-shell` |
| PR-21 | Preview-only Arcade Figma parity | Complete | `feat/pr-21-preview-arcade-parity` |
| PR-22 | Preview-only Planner Figma parity | Complete | `feat/pr-22-preview-planner-parity` |
| PR-23 | Preview-only remaining pages and regression gate | Complete | `feat/pr-23-preview-forge-regression` |
| PR-24 | Preview-only Figma shell rebuild | Complete | `feat/pr-24-preview-shell-rebuild` |
| PR-25 | Preview-only Arcade Figma card parity | Complete | `feat/pr-25-preview-arcade-parity` |
| PR-26 | Preview-only launcher card touch-ups | Complete | `feat/pr-26-preview-card-touchups` |
| PR-27 | Preview-only light-mode correction | Complete | `feat/pr-27-preview-light-mode` |
| PR-28 | Preview-only layout polish | Complete | `feat/pr-28-preview-layout-polish` |
| PR-29 | Preview-only game back-link cleanup | Complete | `feat/pr-29-preview-game-back-links` |
| PR-30 | Preview-only deck library scoping | Complete | `feat/pr-30-preview-deck-scoping` |
| PR-31 | Preview-only request feedback submission | Complete | `feat/pr-31-preview-feedback-submission` |
| PR-32 | Preview-only owner administration dashboard | Complete | `feat/pr-32-preview-admin-panel` |
| PR-33 | Authenticated Figma shell promotion | Complete | `feat/pr-33-authenticated-figma-shell` |
| PR-34 | Recess shell redesign | Merged; follow-up required | `feat/pr-34-recess-shell` |
| PR-35 | Recess Arcade game surfaces | Merged; follow-up required | `feat/pr-35-recess-games` |

## Repository Handoff

| ID | Milestone | Status | Required branch |
|---|---|---|---|
| PR-36 | Prepare the source repository for AISC handoff | In review | `feat/pr-36-repository-handoff` |
| PR-37 | Import Forge into the AISC repository | Planned | `feat/pr-37-aisc-forge-import` |

## Arcade refresh

The owner has prioritized three stacked changes ahead of the school import. Source main
`c36e12e` merged PR-36 in #22. The PR-36 review status above reflects its pre-merge state.
The old game packages, persisted game settings and historical play titles can all surface
retired games. The current registry is the source for available games.

| ID | Milestone | Status | Required branch |
|---|---|---|---|
| PR-38 | Retire Quiz Shooter and Build A Beast | In review | `feat/pr-38-retire-games` |
| PR-39 | Competitive Crossword | Planned | `feat/pr-39-crossword` |
| PR-40 | Classroom Jeopardy | Planned | `feat/pr-40-jeopardy` |

### Imposter updates

The owner prioritized these two changes. Main at `720cf9c` contains #23. GitHub merged
#24 and #25 into the prior feature branches, so the preview includes additional games.

| ID | Milestone | Status | Required branch |
|---|---|---|---|
| PR-41 | Imposter word sources | In review | `feat/pr-41-imposter-sources` |
| PR-42 | Imposter restart and roster | In review | `feat/pr-42-imposter-replay` |

#### PR-41

The setup in `apps/imposter/script.js` displays all fields and uses typed text even when
another source is active. The hub also renders a second deck picker. Show only the selected
source, support shared deck terms and built-in topics, then choose the imposter count.
Verify source switching, validation, deck selection and both themes at desktop and narrow
widths. Revert PR-41 and rebuild to restore the previous setup.

Evidence. The local quality gate covers all three options, a stale manual word, two imposters,
an Arcade upload, invalid counts, and desktop and narrow screenshots in both themes.

#### PR-42

The reveal heading shows a calculated counter that starts at 1/0 for three players. Voting
removes names from the setup list and restart bypasses word choice. Remove the counter,
return to setup on restart and preserve the editable roster through eliminations. Verify
reveal, voting, replay, manual removal and exit. Revert PR-42 and rebuild to restore prior
restart behavior.

Evidence. The restart tests cover three-player reveals, eliminations, a changed secret word,
manual removal, deck and topic selection, exit, and continuing after a tie. The combined
six-game preview was checked in Chromium.

Both changes exclude other games, authentication, deployment and changes to voting rules.

### PR-38

Remove both games from source, staging, realtime, launcher and activity views. Retain existing
database records for rollback. Verify registry, saved settings, both shells, remaining launchers
and themed screenshots. Revert this change and rebuild to restore the games.

Evidence. The pinned Playwright image and isolated PostgreSQL passed the local quality gate,
including 78 browser tests and regression checks for retired routes and persisted settings.

### PR-39

Add a deck-based individual crossword race with authenticated rooms, private entries, timed or
manual closure and shared results. Test layout, scoring, host authorization, reconnect, privacy,
expiry and multi-browser play. Revert to PR-38 to retire the route and let rooms expire.

### PR-40

Add a single-screen five-category classroom board with question import, named teams, random
speakers, passing, scoring, animated feedback and a final leaderboard. Test the full round,
keyboard use, reduced motion, audio and responsive themes. Revert to PR-39 to remove the board.

All three changes exclude deployment, authentication changes and changes to other games.

### PR-36: Source Repository Handoff

**Scope.** Preserve the Recess shell and game surfaces from source `main`. Finish the separate
local Google OAuth and UI/game preview commands and reconcile the contributor documentation
against the merged source. Source commit `45f800e` contains the PR-33, PR-34, and PR-35 merges
via `7000ac5`, `9618bea`, and `45f800e` respectively. The PR-33 merge also contains the
PR-19 through PR-32 branch commits. This roadmap previously listed those milestones as active.
The architecture summary described the
pre-PR-13 multiprocess runtime, but the current build serves the hub, staged games, API, and
realtime on the platform server. The original feature catalog footer still called Figma the
canonical shell, while ADR-0008 and the hub select Recess by default.

The source CI run [48236792666](https://github.com/adi-chandrasekaran/Party-games-initiative/actions/runs/48236792666)
fails four Recess game screenshots on the unpinned Ubuntu image. The pinned Playwright image
exposes a separate mismatch in the deck-game labels and the masked narrow profile cards.
PR-36 standardizes the visual test image and uses a fixed profile fixture before reviewing
the affected screenshots.
The [first full containerized source CI run](https://github.com/adi-chandrasekaran/Party-games-initiative/actions/runs/49740826677)
also exposed concurrent preview session requests replacing each other's stored sessions. PR-36
covers concurrent preview initialization with an integration regression.
The [school CI run](https://github.com/aischennai/aisc-forge/actions/runs/49740856192) also
showed subpixel text antialiasing in the Build A Beast native select in both themes. The
Recess game visual suite uses grayscale Chromium text rendering and stable layout for native
select labels during screenshots. The selected values remain part of the visual comparison.
The Quiz Shooter launcher test also waits for the player's profile name to finish loading
before editing the field, avoiding a race with automatic form population.

**Excluded.** New app behavior, UI redesign, production deployment, managed-service or
database-data migration, and unpublished work from other branches or checkouts.

**Acceptance and tests.** Run the root quality gate against disposable PostgreSQL, keep Google
OAuth at its existing localhost origin, and verify that preview is loopback-only with its own
build, data, and session. Check all ten launchers and the affected legacy visual baselines.
Record any outstanding checks for reviewers.

**Evidence.** The full pinned-image `CI=1 pnpm run quality` run passed workspace checks, lint,
type-check, builds, 52 unit tests, 19 root integration tests, package integration tests, and
all 81 Playwright tests against disposable PostgreSQL. A separate Chromium run opened all ten
launchers in preview, checked the distinct preview cookie, and confirmed the Google flow's
`http://localhost:8787` redirect with a test Supabase endpoint. A live AISC Google sign-in
requires an approved account and provider configuration.

**Rollback.** Revert the cleanup commits on the source repository. Existing repositories,
database records, and Google/Supabase settings require no rollback.

### PR-37: Import into aischennai/aisc-forge

**Scope.** Import the reviewed, tracked source tree on top of the school repository's existing
default branch, preserve its README introduction, and identify the school repository as the
destination for future edits and PRs once the import merges.

**Excluded.** Source branch and tag history, local environment files, generated output, database
exports, Google/Supabase settings, and GitHub administration or deployment changes.

**Acceptance and tests.** Account for every tracked source path. Verify runtime, test files, and
configuration match PR-36 byte for byte and run the school repository's quality workflow.
Review and merge PR-36 before merging the import.

**Rollback.** Close the open import PR or revert its merge through a school-repository PR. The
source repository retains the original project and history.

## PR-35: Recess Arcade Game Surfaces

Bring the six Arcade games onto the Recess design so that opening a game no longer leaves the
visual system the shell uses. Requested by the owner on 2026-12-08 while PR-34 was awaiting
review; this branch is stacked on `feat/pr-34-recess-shell` and is reviewed as its own PR. The
rules for game surfaces are recorded in
[`docs/design/recess-reference.md`](../design/recess-reference.md#game-surfaces).

### Scope

- Imposter, Quiz Shooter, and Build A Beast (their own packages) and Flashcards, Quiz Bowl, and
  Word Match (rendered by the hub): setup, lobby, play, and result screens, in light and dark
  themes at desktop and narrow widths.
- The games follow the hub's theme. The hub marks each embedded game document with
  `data-forge-shell` and `data-forge-theme` and keeps the theme in step when it changes; the
  games had no light theme before.
- The Recess colour and type tokens move from the hub stylesheet to
  `packages/design-tokens/recess.css` so the hub and the game packages read one definition.
- The per-game deck picker and the "Back to Arcade" control shown around a running game.

### Excluded

- Game rules, scoring, room and realtime behavior, deck parsing, APIs, and persistence.
- The 3D scene in Quiz Shooter and the battle simulation art in Build A Beast; only the
  interface around them changes.
- The four Planner tools, the sign-in gate, and the legacy stylesheets. With `?shell=figma` every
  game keeps its previous appearance.
- Deployment.

### Test strategy

- Existing launcher, micro-app, multiplayer host/join, deck-scoping, and Figma-boundary specs
  keep passing unchanged; the restyle adds no new selectors they depend on.
- Playwright: each embedded game document carries `data-forge-shell="recess"` and the hub's
  theme, and switches when the theme control is used; with `shell=figma` it carries neither.
- Playwright visual baselines for each game's opening screen in both themes at `1440 x 900` and
  `390 x 844`, plus a played state for the three deck games using an uploaded test deck.
- Unit test that the shared token file defines every token in both themes.

**Acceptance gate:** all six games open, play, and return to the Arcade from the Recess shell in
both themes; multiplayer host and join still work; no game page scrolls sideways at `390 px`;
text on every game surface meets 4.5:1 contrast; the previous appearance is unchanged at
`?shell=figma`; root lint, type-check, build, unit, integration, and Playwright suites pass.

**Rollback:** revert this self-contained PR. No persisted application data is changed, and PR-34
does not depend on it.

### Verification evidence (2026-12-09, Linux, local PostgreSQL 16)

`pnpm run quality` on `feat/pr-35-recess-games`:

| Stage | Result |
| --- | --- |
| `workspace:check` | 3 of 3 pass |
| `lint`, `type-check`, `build` | pass |
| `test:unit` | 52 of 52 pass (6 new in `tests/unit/recess-tokens.test.mjs`) |
| `test:integration` | 18 of 18 pass |
| `test:e2e` | 77 pass, 4 fail (the pre-existing `figma-shell` `classes` baselines) |

- The 11 tests in `tests/e2e/recess-games.visual.spec.mjs` pass against 36 new Linux baselines:
  the opening screen of all six games and seven played states of the deck games, in both themes
  at both widths. They also cover a full Imposter round, the theme following the hub while a
  game is open, and an unmarked game document at `shell=figma`. The spec was run three times in
  a row without a mismatch after its font wait was made explicit.
- The token unit test checks every text and surface pairing at 4.5:1 in both themes.
- The existing multiplayer host/join, launcher, micro-app, deck-scoping, and Figma-boundary specs
  pass unchanged.
- Quiz Shooter and Build A Beast were also played through by hand-driven scripts (host and a
  second player: lobby, play, results) in both themes at both widths, with no sideways scroll.
- The four `figma-shell` failures are the pre-existing `classes` baselines described under PR-34.

### Changes beyond stylesheets

- `apps/quiz-shooter/client/src/App.tsx`: the in-game message gains a class naming its kind
  (correct, wrong, killed, hazard) so right and wrong can be marked. No logic or text changed.
- `apps/imposter/index.html`: the Recess font stylesheet is linked after the game script. In the
  head it held that script back until the fonts answered, and the script's start-up clears the
  setup form, so a word typed early could be lost.
- `scripts/stage-simple-microapps.mjs` copies the shared token file into a staged app that
  ships a `recess-tokens.css`.

### Known gaps

- Quiz Shooter and Build A Beast identify their username, room-code, and beast-name fields by
  placeholder only. The game-surface rules ask for a visible label; adding one is a markup
  change left for a follow-up.
- A chosen deck does not collapse the deck picker in the three deck games, so on a phone the
  play surface starts below the fold.
- macOS (`-darwin`) baselines for `recess-games.visual.spec.mjs` have not been generated.
- The game pages load Bricolage Grotesque and DM Sans from Google Fonts, as the shell does.

## PR-34: Recess Shell Redesign

Replace the Figma-derived shell with the Recess design for every authenticated Forge user. Recess
is a brighter, flatter visual system with labelled navigation: a white (or near-black) ground,
cobalt and yellow content blocks, Bricolage Grotesque headings over DM Sans, and a labelled rail
that becomes a bottom bar on narrow screens. The decision and its reference are recorded in
[`ADR-0008`](../architecture/decisions/ADR-0008-recess-shell-design.md) and
[`docs/design/recess-reference.md`](../design/recess-reference.md).

### Scope

- New shell chrome: labelled rail (Home, Arcade, Planner, Clubs, Classes, Requests, theme,
  Profile, plus the existing admin entries for admins); top bar and bottom bar at narrow widths.
- Recess versions of Forge Home, the Arcade and Planner launchers, Clubs, Classes, Requests, and
  Profile, in light and dark themes at desktop and narrow widths.
- Arcade and Planner utilities (Stats, Chats, Decks) move from the second sidebar to tabs on the
  page. Their content, and the in-shell games and embedded micro-app frame, keep their existing
  components inside the new chrome. Inside Recess only, a small adapter restores inherited text
  colour and recolours the legacy primary button, chat icon buttons, and input placeholders so
  they are readable on the Recess ground.
- The Arcade launcher groups games by how they are played: hosted multiplayer games
  (`access: public-host`) and deck study games. Launcher titles are shown in title case; registry
  manifests are unchanged.
- Copy changes: Home headline and section descriptions, the Updates empty state, and the Requests
  guidance, which no longer prints the owner's email address.
- Profile shows only the activity the server reports (last played and most played game) instead
  of the sample counts the previous page fell back to, drops the masked password row, and gains
  an on-page theme control. Admin shortcuts move from the rail to an Admin block on Profile.
- Light becomes the default theme when a user has no stored preference.
- The owner dashboard at `/admin` (added to this milestone on 2026-12-08 at the owner's request)
  is drawn inside the Recess shell: the rail stays visible with Admin marked as the current
  page, the five areas (Stats, Feedback, Planning, Members, Permissions) become tabs, and the
  rail replaces the separate "Exit admin" control. Its API, authorization, and data are
  unchanged. With `?shell=figma` the previous dashboard is shown, and opening or leaving it
  keeps the `shell=figma` parameter.
- The Figma shell stays available at `?shell=figma` as a compatibility path, and its existing
  visual and parity tests keep running against that path.

### Excluded

- Authentication, roles, APIs, persistence, realtime contracts, game rules, and planner data.
- The sign-in gate and the embedded micro-app packages, which keep their current styling. The
  Arcade game surfaces are restyled separately in PR-35.
- A launcher-level room-code field or selected-deck indicator. Deck selection stays scoped to
  each game as required by PR-30.
- Removing the legacy shell components or pruning the legacy stylesheet; that is a later
  milestone once Recess is accepted.
- Deployment.

### Test strategy

- Unit tests for shell selection, the default theme, launcher grouping and title formatting, and
  profile activity values.
- Playwright: all ten launchers open from the Recess shell; rail, tabs, and theme control work by
  keyboard; decks, requests feedback, and the owner dashboard round trip keep passing.
- Playwright visual baselines for the seven Recess pages in light and dark at `1440 x 900` and
  `390 x 844`.
- Owner dashboard: unit tests for its display helpers; a Playwright round trip through all five
  areas in the Recess shell, the same round trip for the previous dashboard at `shell=figma`,
  and visual baselines for the five areas against a fixed dashboard payload.
- The existing Figma shell and preview specs run unchanged apart from opting in with
  `shell=figma`.

**Acceptance gate:** an authenticated user receives `data-forge-shell="recess"` by default and
`data-forge-shell="figma"` only with `?shell=figma`; an unauthenticated URL stays at the sign-in
gate; all ten launchers, the embedded-game back controls, the per-game deck library, feedback
submission, and admin authorization regressions pass in the Recess shell; Recess visual baselines
exist for both themes and both widths; root lint, type-check, build, unit, integration, and
Playwright suites pass.

**Rollback:** revert this self-contained PR, or as an immediate mitigation change the default in
`apps/hub/src/recess/shell-skin.js` back to `figma`. No persisted application data is changed; a
stored `forge.theme` preference is still honoured.

### Verification evidence (2026-12-08, Linux, local PostgreSQL 16)

`pnpm run quality` on `feat/pr-34-recess-shell`:

| Stage | Result |
| --- | --- |
| `workspace:check` | 3 of 3 pass |
| `lint`, `type-check`, `build` | pass |
| `test:unit` | 46 of 46 pass (11 new in `tests/unit/recess-shell.test.mjs`, 9 in `tests/unit/recess-admin.test.mjs`) |
| `test:integration` | 18 of 18 pass |
| `test:e2e` | 66 pass, 4 fail (see below) |

- The 15 tests in `tests/e2e/recess-shell.visual.spec.mjs` pass against 28 new Linux baselines
  (seven pages, two themes, two widths). The updated launcher, micro-app, multiplayer, and
  local-preview specs pass in the Recess shell.
- Owner dashboard: the seven tests in `tests/e2e/recess-admin.visual.spec.mjs` pass against 20
  new Linux baselines (five areas, two themes, two widths) drawn from a fixed payload; the live
  round trip through all five areas passes in the Recess shell, and the same round trip passes
  for the previous dashboard at `shell=figma`. A member who is not the owner gets the server's
  403 and no dashboard data.
- The four failures are the `classes` screenshot of the legacy Figma shell in each
  viewport/theme combination (379 to 405 differing pixels against a 200 pixel limit). The same
  four fail with the same pixel counts on an unmodified checkout of `main` (`7000ac5`) on this
  machine: the difference is the system emoji glyph on the Pre-Calculus card, not this change.
  With that one view removed from a temporary copy of the spec, every other Figma baseline,
  including `requests`, which the failure otherwise hides, matches. The committed baselines were
  left untouched.
- Stats, Chats, Decks, a deck game, and an embedded micro-app were also checked by hand inside the
  Recess shell in both themes at desktop and phone widths. That check found white text on the
  light ground and three off-palette legacy controls; both are fixed in
  `apps/hub/src/recess/recess.css` under `.rx-legacy` and do not affect the Figma shell.

**Open before this milestone can move to `In review`:**

- macOS (`-darwin`) baselines for `recess-shell.visual.spec.mjs` and
  `recess-admin.visual.spec.mjs` have not been generated; this was only run on Linux.
- A human decision on the legacy `classes` baselines, which do not reproduce on this Linux
  machine with or without this change.
- The Recess pages load Bricolage Grotesque and DM Sans from Google Fonts, so the visual tests
  need network access to match their baselines.

## PR-33: Authenticated Figma Shell Promotion

Promote the approved Forge interface from the explicit local-preview branch to the normal
authenticated Forge experience. A successfully authenticated `@aischennai.org` user receives
the Figma shell, launcher cards, light/dark surfaces, embedded-game controls, decks, requests,
and owner dashboard that were approved in the local preview. The separate local preview stays
available only when both local-preview environment switches and `?dev-auth=1` are present.

**Excluded:** changing Google Workspace approval, Supabase configuration, hosted deployment,
roles, game rules, planner data, or enabling any unauthenticated hosted access.

**Acceptance gate:** an authenticated Forge user receives `data-forge-preview="figma"` without
`dev-auth=1`; an unauthenticated normal URL remains at the sign-in gate; `dev-auth=1` creates a
session only with both explicit local flags; all ten launchers, embedded game back controls,
deck drawer, and admin authorization regressions pass.

**Rollback:** revert this self-contained PR. The approved local-preview worktree and its two
explicit local flags remain available; no persisted application data is changed.

## PR-20: Preview-Only Figma Visual Foundation

Apply the supplied Figma Make shell to the explicit local Forge preview only. The skin covers
the outer rail, workspace sidebar, typography, colour tokens, launcher cards, and responsive
layouts. It never enables AI-assistant UI and must not apply to a normal authenticated URL.

**Excluded:** game or planner behavior changes, production styling changes, authentication
changes, and deployment.

**Acceptance gate:** the preview URL has the Figma visual attribute and reference screenshots at
desktop/narrow dark/light sizes; the normal URL does not; all existing launcher actions and six
Arcade cards remain present.

**Rollback:** remove `?dev-auth=1` or unset `VITE_ENABLE_LOCAL_PREVIEW`; no persisted user or
application state changes.

## PR-21: Preview-Only Arcade Figma Parity

Apply the approved preview Figma treatment to the Arcade workspace and its six existing game
surfaces: Imposter, Quiz Shooter, Build a Beast, Flashcards, Quiz Bowl, and Word Match. Routes,
deck selection, realtime transport, game rules, and all persisted data remain unchanged.

**Excluded:** new games, AI-assistant UI, production styling, authentication changes, and game
logic changes.

**Acceptance gate:** an explicit local preview URL presents all six Arcade cards and each game
surface in the preview treatment at desktop and narrow sizes; launching each game retains the
preview query; ordinary URLs do not receive the treatment; focused functional and visual
Playwright coverage passes.

**Rollback:** remove `?dev-auth=1` or unset `VITE_ENABLE_LOCAL_PREVIEW`; no game data or room
state is changed by this visual layer.

## PR-22: Preview-Only Planner Figma Parity

Apply the preview Figma treatment to Planner and its four existing apps: Habit Tracker, To-do
Board, Timer, and Assignments. Browser-local data, timers, sheets, boards, and all interactions
are preserved.

**Excluded:** new planner tools, data-model changes, AI-assistant UI, production styling, and
authentication changes.

**Acceptance gate:** all four Planner launch cards and surfaces retain the local preview marker
only with the explicit build and URL flags; existing focused Playwright interactions pass at
desktop and narrow viewports.

**Rollback:** remove the preview query or build flag; no planner data is migrated or modified.

## PR-23: Preview-Only Remaining Pages and Regression Gate

Complete the preview visual layer for Profile, Statistics, Chats, Decks, Clubs, Classes,
Requests, and admin-facing cards. Add regression coverage for the explicit preview boundary and
the complete six-game/four-planner inventory.

**Excluded:** all product behavior, roles, data, authentication, and production UI.

**Acceptance gate:** desktop and narrow reference tests retain the preview-only style; all
remaining navigable pages use preview card/tokens; an ordinary URL has no preview marker.

**Rollback:** omit `?dev-auth=1` or `VITE_ENABLE_LOCAL_PREVIEW=true`; no stored data is affected.

## PR-24: Preview-Only Figma Shell Rebuild

Replace the previous preview CSS overlay with a final-order, scoped Figma shell layer. It owns
the 64px outer rail, 240px workspace sidebar, Figma typography, card canvas, and responsive
collapse behavior while preserving the existing component tree and every current route/action.

**Excluded:** application logic, game or planner content, authentication, production styling,
and AI-assistant UI.

**Acceptance gate:** the preview URL visibly differs from the normal URL at desktop and narrow
sizes, matches the pinned Figma shell proportions and tokens, and no style applies without both
the local preview build flag and `?dev-auth=1`.

**Rollback:** remove the explicit preview URL flag or build flag.

## PR-25: Preview-Only Arcade Figma Card Parity

Use the pinned Figma Arcade card hierarchy for the six real Forge games, and bring each existing
entry surface into that preview-only visual system. Imposter, Quiz Shooter, Build a Beast,
Flashcards, Quiz Bowl, and Word Match retain their existing routes, decks, realtime behavior,
and game rules.

**Excluded:** game logic, game inventory, authentication, production styling, and AI UI.

**Acceptance gate:** exactly six Arcade launch cards appear in the Figma grid; every card opens
and returns; iframe and embedded entries retain the preview marker only on the explicit local
preview URL.

**Rollback:** remove the local preview flag; no game or room data changes.

## PR-26: Preview-Only Launcher Card Touch-Ups

Remove the duplicate launcher action treatment introduced by legacy preview rules. Each Arcade and
Planner launcher remains one compact coloured, clickable square with one in-card action. Normalize
all launcher icons to a contained 40px box so titles and descriptions remain unobstructed.

**Excluded:** card inventory, layout beyond the card hit area, game and planner behavior, routes,
authentication, and production styling.

**Acceptance gate:** Arcade shows exactly six and Planner exactly four coloured 190px launcher
squares at desktop width, each has one action, and every icon is contained without overlapping its
title. The appearance is active only on the explicit local preview URL.

**Rollback:** remove the local preview flag; no persisted data changes.

## PR-27: Preview-Only Light-Mode Correction

Correct the explicit local preview's light theme. Forge pages use white cards with fine grey
borders and readable dark text; Arcade and Planner use a light canvas with separately tinted
launcher cards. Community and request pages use the same readable surface and typography rules.

**Excluded:** dark-theme appearance, app/game logic, content, routes, authentication, and
production styling.

**Acceptance gate:** in the preview's light theme, core Forge cards, community cards, and the
request panel are white with subtle grey borders; headings are near-black and supporting text is
grey; Arcade and Planner canvas backgrounds are light while their card colours remain distinct.

**Rollback:** select the dark theme or omit the local preview flag; no persisted data changes.

## PR-28: Preview-Only Layout Polish

Arrange the six Arcade launchers in one desktop row, center and enlarge the Requests copy, and
remove duplicate navigation inside preview-embedded legacy apps. The parent Forge shell keeps the
single Back to Arcade/Planner control. Make the embedded app frame fill the available preview
workspace while retaining rounded lower corners.

**Excluded:** micro-app behavior, routes, standalone app pages, game/planner content, production
styling, and authentication.

**Acceptance gate:** a desktop Arcade grid has six cards on one row; Requests is centered with
larger copy; each of the seven embedded apps shows only the parent shell back action in preview;
the embedded frame fills its shell to the bottom edge with rounded corners.

**Rollback:** omit the explicit local preview URL; no persisted data changes.

## PR-29: Preview-Only Game Back-Link Cleanup

Hide the duplicate in-frame “Back to The Forge” links in the explicit local preview for Imposter,
Quiz Shooter, and Build-a-Beast. Preserve their parent-shell Back to Arcade action and all game
behavior.

**Excluded:** game behavior, standalone game pages, routes, production styling, and
authentication.

**Acceptance gate:** each of the three embedded multiplayer games has one visible Back to Arcade
control in the parent Forge shell and no visible in-frame Forge link.

**Rollback:** omit the explicit local preview URL; no persisted data changes.

## PR-30: Preview-Only Deck Library Scoping

Keep uploaded PDFs in the user's shared Decks library, but scope selection to the compatible
Arcade game that selected or uploaded it. Launcher pages never show a selected-deck banner.
Each of the six Arcade games provides a game-level control to select an existing library deck
or upload a new PDF. The four Planner tools retain their documented `none` deck capability.
Removing a deck from the Decks library deletes it through the existing owner-only API and clears
any game selection that referenced it.

**Excluded:** deck parsing, permissions, planner behavior, game rules, realtime behavior,
authentication, production UI, and deployment.

**Acceptance gate:** Arcade and Planner launchers show no global deck state; every Arcade game
can select or upload a library deck without changing another game's selection; the Decks X
removes the deck and a deleted deck can be restored only by a new upload; unit, integration,
and focused Playwright coverage pass in the explicit local preview.

**Rollback:** return the preview worktree to PR-29. The shared deck API is unchanged; only
client-side game selection metadata is removed.

## PR-31: Preview-Only Request Feedback Submission

Add a simple, authenticated feedback form below the existing Requests copy. A user may submit a
short message through the platform API; PostgreSQL stores its author, timestamp, message, and the
configured Forge administrator recipient (`caditi28@aischennai.org`). This PR deliberately adds
no feedback inbox, list, review, response, or email-delivery UI: that admin-panel work is the
next separately reviewed milestone.

**Excluded:** admin feedback review UI, email delivery, role-policy changes, authentication,
production UI, and deployment.

**Acceptance gate:** an authenticated user can submit a non-empty feedback message from Requests;
the server rejects anonymous, empty, or oversized requests; the record is persisted with stable
user attribution for the configured administrator; dark/light preview layouts remain readable;
unit, integration, and focused Playwright coverage pass.

**Rollback:** remove the Requests form and feedback endpoint. Existing submitted records remain
in PostgreSQL and are not exposed by this PR.

## PR-32: Preview-Only Owner Administration Dashboard

Provide a protected Forge administration dashboard for `caditi28@aischennai.org`. Normal
authenticated users are denied dashboard data by its API and see no dashboard content. The explicit local
preview identity may access it only while the local-preview server flag is enabled, so the owner
workflow remains testable without weakening normal authorization.

The dashboard has an internal sidebar for platform statistics, submitted feedback, owner planning
notes and to-dos, account members grouped by role, and a read-only view of club/class ownership.
Planning data and feedback remain PostgreSQL-backed. Current club and class ownership is shown
truthfully as unassigned until a future membership-management feature records an assignee.

**Excluded:** teacher/student admin access, editing community ownership, invite management,
email delivery, changes to application/game permissions, production styling, authentication, and
deployment.

**Acceptance gate:** only the configured owner (plus the explicit local test identity) can load
dashboard data; statistics reflect recorded plays and ratings; all submitted feedback
is visible to the owner; notes and to-dos persist; known account users are grouped by role; every
current club/class appears in permissions with its recorded owner state; unit, integration, and
focused Playwright coverage pass.

**Rollback:** remove the dashboard route and its API. Existing planning records and feedback stay
in PostgreSQL and remain inaccessible until a replacement owner interface is enabled.

## PR-19: Local Authenticated Forge Preview

**Status reconciliation:** `origin/main` contains merge commit `cb922a1` for PR-16, so its
previous `In progress` status is corrected to `Complete` here before PR-19 begins.

Provide a separate local development branch and a direct preview URL for shell and game work.
The URL must create a real, local server session so game and admin APIs retain their normal
authorization behavior. It is enabled only by explicit browser and server environment switches,
and the server must reject it in production.

**Excluded:** changing Supabase authentication, weakening hosted access control, committing or
deploying credentials, and Fly deployment.

**Acceptance gate:** with both local preview switches set, the documented URL opens Forge as the
local preview admin and can call an admin API; without the server switch the endpoint returns
`404`; production mode always rejects it; integration and Playwright tests cover the behavior.

**Rollback:** unset either preview switch or stop the separate local process. No customer
identity, hosted configuration, or production session is changed.

## PR-16: Fly.io Deployment Preparation

Add the container, Fly configuration, deployment ADR, health checks, and documented human-only
release procedure for one Singapore-region platform machine. This PR intentionally creates no
cloud resources and performs no deployment.

**Acceptance gate:** the image builds locally; `/api/health` returns 200 only when PostgreSQL is
ready; Fly configuration keeps one machine running and has no committed secrets; docs cover
Supabase callback configuration, smoke tests, and release rollback.

**Rollback:** no live release exists from this PR. If a later authorized release fails, roll back
to the prior Fly image rather than changing database data or scaling realtime instances.

## PR-15: Server-Enforced Role-Based Access Control

Replace `owner`, `member`, `host`, and `other` with `admin`, `teacher`, and `student`. New AISC
identities default to students, while the existing bootstrap identity remains an admin. Admin APIs
authorize the authenticated server session against the persistent platform registry; browser-held
admin codes are removed.

**Excluded:** Fly deployment, hosted Supabase dashboard provisioning, and new application features.

**Acceptance gate:** unauthenticated and student callers cannot use any admin API even with the
old header; admins can manage valid roles and host assignments; the final admin cannot be removed
or demoted; public games remain available to every authenticated user.

**Rollback:** restore the previous role adapter only as a local emergency rollback. No user or
host-assignment records are deleted by this migration.

## PR-14: Supabase Google Workspace Authentication

**Status reconciliation:** this table previously recorded PR-11 through PR-13 as `In review`.
`origin/main` contains merge commits `844c076`, `52a6056`, and `11ac0eb`, respectively, so their
status is corrected to `Complete` here.

Replace direct Google ID-token handling with Supabase Auth Google OAuth for verified
`@aischennai.org` accounts. The browser exchanges its Supabase access token with the platform,
which validates it and creates the existing HttpOnly compatibility session so current HTTP and
Socket.IO contracts remain stable. Existing Forge users are matched by Supabase user ID or email.

**Excluded:** RBAC replacement, owner-code removal, and Fly deployment are PR-15 and PR-16 work.

**Acceptance gate:** the server rejects missing, expired, non-Google, unverified, and non-AISC
Supabase identities; a verified identity receives a stable Forge user ID and can use existing
HTTP/realtime workflows; no Supabase secret is committed.

**Rollback:** remove Supabase environment values to re-enable the tested local Google adapter;
no user records are deleted.

**Test plan:** unit/integration tests cover Supabase-token verification, domain enforcement,
identity mapping, and rejected browser role input; Playwright retains the authenticated fixture
workflow without real cloud credentials.

## PR-01: Canonical Repository and Behavior Baseline

### Scope

- Establish a committed baseline in this canonical repository.
- Pin the exact Figma source revision and capture approved reference viewports in
  `docs/design/figma-reference.md`.
- Inventory current app routes, processes, user workflows, and known defects.
- Inventory machine-specific filesystem paths and hardcoded service endpoints as baseline
  portability defects.
- Add a root Playwright harness and smoke tests around the current shell and app launchers.
- Add root lint, test, and build commands without changing product behavior.
- Document exact current startup behavior and required local dependencies.

### Excluded

- No workspace migration.
- No shell redesign.
- No game refactor.
- No deployment configuration.

### Acceptance Criteria

- A fresh clone can install and start the existing application from documented commands.
- Playwright verifies the hub loads and records launcher behavior for all current apps.
- Known failures are represented as explicit skipped/expected-failure tests with linked issues,
  not silently ignored.
- Root quality commands have deterministic exit codes.
- All current files are tracked or intentionally ignored.

### Test Plan

- `pnpm run lint`
- `pnpm run type-check`
- `pnpm run build`
- `pnpm run test` (unit, integration, and Playwright launcher smoke coverage)

### Rollback

Revert the PR-01 documentation, root quality configuration, test harness, and the test-only
`HUB_DATA_FILE` override. The legacy runtime, its default data path, and all launcher behavior
remain unchanged.

### Evidence

- Canonical baseline: `19b36582ecf33325e54b08e3ab8eaebedeaeaafa`.
- Pinned Figma source: `4e57eb0ccf3e766c5b2dc2dee90c11bf70f5fe36`.
- Full behavior and defect inventory: `docs/architecture/pr-01-baseline.md`.

## PR-02: Workspace Foundation

Introduce `pnpm` workspaces, Turborepo, strict shared TypeScript configuration, and root task
orchestration without changing runtime behavior. Verify every existing app still builds and
launches.

**Acceptance gate:** A fresh install uses one lockfile; root lint, type-check, test, build, and
dev tasks address every package; runtime dependencies, including PDFJS, resolve through
workspace manifests without contributor-specific paths; Playwright smoke tests from PR-01
produce the same results.

**Rollback:** Revert this workspace/tooling configuration to restore the prior npm manifests and
scripts from Git history. No product files or data formats change in this PR.

### Excluded

- No app relocation, route change, game fix, shell work, persistence/auth change, or old-game
  removal. `apps/` is the active source; `old-games/` remains a historical duplicate until PR-13.

### Test Plan

- `corepack enable && pnpm install --frozen-lockfile`
- `pnpm run workspace:check`
- `pnpm run lint`, `pnpm run type-check`, `pnpm run build`, and `pnpm run test`
- `pnpm dev` port-map verification and the PR-01 Playwright smoke result

## PR-03: Shared Contracts and App Registry

Add typed app manifests, same-origin route definitions, permissions, deck capabilities, shared
environment validation, and API/realtime schemas. Remove new reliance on launcher conditionals
and hardcoded URLs.

**Acceptance gate:** Registry validation rejects duplicate IDs/routes; contract tests cover each
manifest; Playwright proves every existing launcher resolves through the registry while legacy
destinations remain available.

**Rollback:** Revert the registry adapter and restore the prior launcher configuration. No app
implementation is removed.

### Excluded

- No app relocation, same-origin micro-app loading, shell redesign, persistence/auth change,
  server replacement, or legacy app removal.
- Legacy launcher URLs and ports remain compatibility targets until PR-05, PR-06, and PR-13.

### Test Plan

- Registry unit tests reject duplicate IDs/routes and invalid manifest capabilities.
- Contract tests cover every manifest's package, API, realtime, permission, and deck metadata.
- Hub integration tests confirm platform launcher records originate from the registry.
- Playwright clicks every registry-backed launcher and verifies its legacy destination; the
  manual equivalent is documented in the PR evidence.

## PR-04: Figma Web Shell and Design System

Port the approved Figma shell into the active `apps/hub` web-shell adapter; extract shared design
tokens and components; wire real product data through adapters. Add light/dark, responsive,
keyboard, and Playwright visual tests for Forge Home, Profile, Arcade, Planner, Clubs, Classes,
and Requests. The target `apps/web` directory remains a later physical migration so this PR does
not create a second competing web runtime.

**Acceptance gate:** Approved Playwright screenshots pass for all seven shell destinations in
light and dark themes; keyboard navigation and persistent rail controls pass end-to-end; current
app launch behavior remains unchanged through adapters.

**Rollback:** Revert the shell-token and visual-regression commits to return to the existing hub
stylesheet. Micro-app and backend code is not migrated in this PR.

### Excluded

- No micro-app relocation, registry-contract change, persistence/auth migration, or realtime
  server change.
- No physical `apps/hub` to `apps/web` relocation; that target-layout step requires its own
  documented milestone.
- Existing legacy launcher destinations remain registry-backed compatibility targets.

### Test Plan

- Playwright screenshots at desktop `1440 × 900` and narrow `390 × 844` viewports in light and
  dark themes for Forge Home, Profile, Arcade, Planner, Clubs, Classes, and Requests.
- Keyboard navigation verifies the rail, workspace sidebar, theme control, and profile control.
- Existing launcher Playwright tests remain green, with the same legacy destinations.

## PR-05: Imposter and Planner Micro-Apps

Move Imposter, Habit Tracker, To-do Board, Timer, and Assignments into lazy-loaded workspace
packages. Preserve their workflows and use same-origin routes through the registry.

**Acceptance gate:** Each package has unit coverage for its domain logic and Playwright coverage
for its primary workflow; all five open under the shell origin; no separate frontend port is
needed for them; legacy versions remain available behind a temporary fallback.

**Rollback:** Switch their registry entries back to the legacy launch adapter.

### Excluded

- No Quiz Shooter or Build A Beast client migration; those multiplayer clients remain PR-06.
- No platform-server replacement, persistence/auth migration, realtime protocol change, or legacy
  source removal.
- No game-rule or planner-workflow redesign. Existing standalone destinations remain temporary
  fallbacks until the same-origin routes pass acceptance tests.

### Test Plan

- Unit tests cover each migrated app's route adapter and deterministic workflow entry state.
- Playwright covers each app's primary workflow under the hub origin, including the temporary
  legacy fallback when a same-origin route cannot load.
- Existing launcher smoke coverage verifies all five cards now use same-origin registry routes;
  PR-06 multiplayer launcher destinations remain unchanged.
- Root lint, type-check, build, unit, integration, and Playwright commands remain green, with
  BD-001 and BD-002 retained as explicit expected baseline results.

## PR-06: Multiplayer Client Micro-Apps

Move Quiz Shooter and Build A Beast clients into lazy-loaded workspace packages. Preserve
multiplayer behavior and eliminate their separate frontend ports.

**Acceptance gate:** Playwright launches both cards; two-browser tests host and join rooms;
integration tests cover invalid usernames, disconnect, reconnect, and deck selection; existing
gameplay contracts remain green.

**Rollback:** Switch both registry entries back to their legacy client URLs. Existing realtime
servers remain unchanged in this PR.

### Excluded

- No Socket.IO server consolidation, room-protocol redesign, authentication migration, or shared
  persistence change; those remain PR-07 through PR-10 work.
- No game-rule, deck-content, or visual redesign. Existing standalone clients remain temporary
  fallbacks until same-origin client routes pass acceptance tests.
- No removal of legacy client/server source or compatibility adapters; PR-13 owns removal.

### Test Plan

- Unit tests cover same-origin client manifest entries and compatibility fallback resolution.
- Integration tests exercise the existing Quiz Shooter and Build A Beast server contracts for
  invalid usernames, host/join, disconnect/reconnect, and deck-selection handoff.
- Two-browser Playwright tests host and join a room in each migrated game through the hub origin.
- Existing shell visual, launcher, unit, integration, lint, type-check, and build coverage remains
  green, with BD-001 and BD-002 retained as explicit expected baseline results.

### Evidence

- `CI=1 pnpm run lint`, `CI=1 pnpm run type-check`, `CI=1 pnpm run build`, and
  `CI=1 pnpm run test` pass locally; the final Playwright run covers 23 tests, including two
  independent browser contexts hosting and joining each migrated game.
- BD-001 and BD-002 remain confirmed expected build failures. BD-004 records the pre-existing
  Build A Beast shared-deck handoff gap, deferred to PR-11 without a protocol change in this PR.

## PR-07: Platform Server

Replace the monolithic hub server with modular TypeScript API modules while preserving tested
contracts. Mount micro-app server plugins through explicit boundaries.

**Acceptance gate:** Old and new server contract suites return equivalent supported responses;
all authentication, profile, deck, statistics, chat, private-app, and launcher E2E flows pass;
one configuration selects the legacy server during rollback.

**Rollback:** Restore the legacy server entry point. Persistence formats remain unchanged until
PR-08.

### Excluded

- No PostgreSQL migration, schema change, or JSON-store removal; PR-08 owns persistence.
- No Google-authentication policy change, Socket.IO consolidation, game-rule change, or shell
  redesign; those remain PR-09, PR-10, and later work.
- No public endpoint, response-shape, cookie-name, default data-path, or API-port change.

### Test Plan

- Unit tests cover server-mode configuration and route registration.
- Contract tests run the supported authentication, profile, deck, social, private-app, and
  platform-game requests against both the legacy and TypeScript server modes and compare status
  codes and response shapes.
- Existing Playwright shell, launcher, simple-microapp, and multiplayer workflows run through the
  TypeScript server mode; a focused legacy-mode smoke check proves rollback remains selectable.
- Root lint, type-check, build, unit, integration, and Playwright commands remain green with
  existing baseline defects BD-001 through BD-004 unchanged.

### Evidence

- `CI=1 pnpm run lint`, `CI=1 pnpm run type-check`, and `CI=1 pnpm run build` pass locally;
  focused root unit and integration suites pass, and the default platform-server mode passes all
  23 Playwright workflows without changing the API port, response contracts, or data path.

## PR-08: PostgreSQL Persistence

Replace JSON files and account-related browser persistence with migrations, typed repositories,
and PostgreSQL. Include migration, rollback, concurrency, and data-integrity tests.

**Acceptance gate:** Migration tests preserve representative legacy records; repository
integration tests run against an isolated local database; concurrent-write tests pass; planner
and social data survive browser and server restarts in Playwright.

**Rollback:** Retain a read-only legacy export and documented down/restore procedure. Do not
delete source JSON until human verification is complete.

### Excluded

- No authentication policy, realtime protocol, UI workflow, or deployment change.
- No removal of the JSON compatibility adapter; `PERSISTENCE_MODE` rollback remains until PR-13.

### Test Plan

- Migration and rollback tests run against an isolated local PostgreSQL database.
- Contract and Playwright suites run with `DATABASE_URL` so accounts, sessions, decks, chats,
  statistics, and private-app records use PostgreSQL.
- Concurrent writes preserve a valid JSONB state document and subsequent reads.

### Evidence

- PostgreSQL migration/read/write integration test passes against the local `forge-postgres`
  container. Lint and type-check pass, and the 23-workflow Playwright suite runs with
  `DATABASE_URL` supplied to the platform server.

## PR-09: Google Authentication

Implement production-grade Google identity verification, AISC hosted-domain enforcement,
server-side sessions, role storage, CSRF protection, and rate limiting. Keep local test identity
fixtures isolated from production behavior.

**Acceptance gate:** Unit and integration tests verify signature/audience/issuer/expiry/domain
handling through an injectable verifier; Playwright covers member, owner, rejected-domain,
expired-session, and logout flows; no real credentials are required by automated tests.

**Rollback:** Authentication provider selection can return to the tested legacy adapter locally
without altering migrated user identities.

### Excluded

- No persistence schema redesign, realtime migration, UI redesign, or production deployment.
- No acceptance of unverified local passwords as a production authentication path.

### Test Plan

- Unit tests inject verified, expired, wrong-audience, wrong-issuer, and non-AISC Google identity
  claims into the server verifier boundary.
- Integration tests verify server-issued sessions, owner/member roles, logout, and rejection of
  invalid credentials without Google network access.
- Playwright uses isolated signed-in fixture identities; no Google credential is required.

### Evidence

- `CI=1 pnpm run lint`, `CI=1 pnpm run type-check`, `CI=1 pnpm run build`, unit tests, and
  integration tests pass. BD-001 and BD-002 remain confirmed expected build defects.
- The focused Google authentication Playwright suite passes all five member, owner, rejected-domain,
  expired-credential, expired-session, and logout workflows without real credentials.
- The full Playwright suite passes 27 workflows and has one pre-existing, documented BD-005
  narrow/light Profile visual-mask mismatch. No product visual behavior was changed in PR-09.

## PR-10: Consolidated Realtime

Move realtime games into authenticated platform-server namespaces. Add reconnect, host transfer,
room authorization, and multi-instance-ready state boundaries with integration tests.

**Acceptance gate:** Automated multi-client tests cover create, join, unauthorized access, host
disconnect, reconnect, transfer, and room cleanup for each game; a two-server local test proves
the shared state boundary.

**Rollback:** Registry/configuration can route realtime clients to the previous game servers until
the milestone is human-approved.

### Excluded

- No game-rule redesign, deck-pipeline work, shell redesign, authentication-policy change, or
  deployment infrastructure.
- No legacy source removal: the standalone Socket.IO servers remain selectable rollback adapters
  until PR-13.

### Test Plan

- Unit tests cover room ownership, reconnection identity, host transfer, authorization, and stale
  room cleanup.
- Socket.IO integration tests connect multiple authenticated clients to the platform namespaces;
  they cover create, join, unauthorized mutations, host disconnect/transfer, reconnect, and cleanup.
- A two-server test uses one shared PostgreSQL-backed room repository to prove room visibility does
  not depend on a single process.
- Playwright retains the two-browser host/join journeys through the hub origin and adds reconnect
  and host-transfer coverage without real Google credentials.

### Evidence

- `CI=1 pnpm run test:unit`, `CI=1 pnpm run test:integration`, `CI=1 pnpm run lint`,
  `CI=1 pnpm run type-check`, and `CI=1 pnpm run build` pass locally. The two documented
  client build defects remain explicit expected baseline results.
- Playwright is configured to use isolated, configurable hub and platform ports; this allows its
  authenticated two-browser journeys to run without taking over an existing developer server.

## PR-11: Deck Pipeline

Add shared deck metadata, PDF validation, storage abstraction, extraction jobs, compatibility
rules, and tests proving games consume structured deck content appropriately.

**Acceptance gate:** Integration tests cover accepted/rejected files, ownership, extraction,
game compatibility, and cleanup; Playwright uploads once and selects the same deck in every
compatible game; Imposter receives one hidden randomized word rather than the entire document.

**Rollback:** The storage interface supports the previous local implementation while retaining
new metadata. Destructive migration is excluded.

### Scope

- Validate uploaded PDF bytes, size, name, and user-supplied title at the platform boundary.
- Persist deck metadata, ownership, source bytes, extraction status, and structured study items
  through a storage abstraction with the local PostgreSQL compatibility store as the initial
  implementation.
- Extract PDFs synchronously in the local workflow and expose only compatible structured items to
  each game. Quiz games receive question/answer candidates; Imposter receives candidate terms.
- Enforce owner-only source retrieval and deletion, while allowing authenticated users to discover
  usable shared deck metadata.
- Pass compatible selected deck material to Imposter, Quiz Shooter, Build A Beast, Flashcards,
  Quiz Bowl, and Word Match without a second upload.

### Excluded

- No object-storage provider, asynchronous worker deployment, deck OCR, game-rule redesign, or
  legacy source removal.
- No migration that deletes existing deck records or PDF data.

### Test Plan

- Unit tests cover PDF signature/size checks, extraction-to-item normalization, compatibility, and
  owner authorization.
- Integration tests cover accepted/rejected uploads, metadata persistence, owner-only read/delete,
  extraction results, and cleanup.
- Playwright uploads one PDF and selects it through the compatible arcade game workflows.

### Evidence

- `CI=1 pnpm run test:unit`, `CI=1 pnpm run test:integration`, `CI=1 pnpm run lint`,
  `CI=1 pnpm run type-check`, and `CI=1 pnpm run build` pass locally. The existing two
  documented client build defects remain explicit expected baseline results.

## PR-12: Local Quality Gates

Complete unit, integration, contract, realtime, accessibility, visual, and end-to-end suites.
Add CI definitions, but keep deployment implementation deferred. Establish performance baselines
for future production work.

**Acceptance gate:** One documented root command runs all local quality gates; CI executes the
same commands; flaky retries do not hide failures; local API and realtime baseline results are
recorded without provisioning production infrastructure.

**Rollback:** CI configuration can be reverted independently; no product runtime changes belong
in this PR.

### Scope

- Provide one deterministic root `pnpm run quality` command for workspace, static, build, unit,
  integration, and Playwright checks.
- Execute the exact command in GitHub Actions with an ephemeral PostgreSQL service.
- Disable Playwright retries so a flaky test is visible rather than hidden by a later pass.
- Record the local API/realtime performance baseline and keep deployment work excluded.

### Excluded

- No production deployment, hosting, observability service, load-test service, or performance
  optimization work.

### Evidence

- `CI=1 PLAYWRIGHT_HUB_PORT=5190 PLAYWRIGHT_PLATFORM_PORT=8800 pnpm run quality` runs the
  full local sequence with zero retries.

## PR-13: Legacy Removal

Remove compatibility launchers, hardcoded ports, duplicated CSS, JSON stores, and obsolete app
copies only after all replacement paths pass regression tests.

### Scope

- Remove legacy launch modes, fallback links, and standalone launcher origins from the registry,
  clients, tests, and local-running documentation.
- Serve the built hub and staged micro-app assets from the platform server so one browser origin
  provides shell, API, and realtime behavior.
- Move the remaining hub and platform-registry JSON stores to PostgreSQL and remove their files.
- Keep the current canonical routes, authentication, authorization, shared decks, and realtime
  room contracts unchanged while refreshing the Figma visual baselines for the supported runtime.

### Excluded

- No deployment, managed-database, backup, or hosting work.
- No product redesign or new game behavior.

### Test strategy

- Unit tests reject compatibility fields and legacy launcher documentation.
- Integration tests cover PostgreSQL-backed hub, auth, deck, platform, and realtime behavior.
- Playwright launches all ten micro-apps and validates Figma baselines from the one platform
  origin.

**Acceptance gate:** Repository search and automated tests prove no launcher depends on legacy
frontend ports, no production-intended path writes JSON/browser-only account state, all ten
micro-apps pass Playwright, and the complete local exit gate below is satisfied.

**Rollback:** This PR is not merged until a tagged pre-removal commit and restoration procedure
are recorded. Reverting it restores compatibility code without reversing migrated data.

### Evidence

- `CI=1 pnpm run test:integration` passes the PostgreSQL, auth, deck, platform, and realtime
  contracts.
- `CI=1 PLAYWRIGHT_PLATFORM_PORT=8800 pnpm run test:e2e` passes all 28 browser tests, including
  all ten micro-app launchers and the refreshed light/dark Figma baselines.
- `CI=1 PLAYWRIGHT_PLATFORM_PORT=8800 pnpm run quality` passed workspace checks, lint,
  type-check, build, and unit coverage; the final isolated integration and Playwright reruns above
  provide the completion evidence after the test-row isolation correction.

## Local Refactor Exit Gate

Deployment planning may begin only when:

- All ten micro-apps launch from one web origin.
- One platform server provides shared API and realtime behavior.
- Root lint, type-check, build, unit, integration, and Playwright suites pass.
- Figma shell visual baselines pass in light and dark themes.
- No production-intended data uses JSON-file or browser-only persistence.
- No launcher requires a separate frontend URL or hardcoded local port.
- No source, configuration, test, or documentation depends on a contributor-specific absolute
  filesystem path.
- Human reviewers have merged PR-01 through PR-13.

## Deferred Deployment Phase

After the local exit gate, create new roadmap milestones for hosting, managed PostgreSQL, Redis,
object storage, observability, backups, staged rollout, and concurrent-user load validation.
