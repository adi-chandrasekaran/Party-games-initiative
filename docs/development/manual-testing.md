# Manual Verification

## PR-14 Supabase Google authentication

This is the manual equivalent of the PR-14 authentication tests. It requires a Supabase project
with the Google provider enabled and a verified AISC Workspace account; automated tests use no
real credentials.

1. In `apps/hub/.env`, set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. In Supabase, enable
   Google and add `http://localhost:8787` as a redirect URL. From the repository root, run
   `pnpm run dev:oauth` and open `http://localhost:8787`.
2. Select **Sign in with Google**, complete the Google prompt with an `@aischennai.org` account,
   and confirm the hub loads. Reload the page: the signed-in session must remain available.
3. Select **Log out**, reload, and confirm the Google sign-in gate is displayed again.
4. In a private browser window, try a non-AISC Google account. It must be rejected and must not
   load the hub.
5. Confirm the sign-in screen has no owner/member selector or local-password fallback. Roles are enforced by the server.
6. Stop the local processes with `Ctrl+C`. Do not enter test fixtures or production credentials
   into source files.

Expected result: verified AISC Google identities receive secure Forge sessions; other domains,
expired credentials, and logged-out sessions are rejected.

## PR-15 Role-based access control

1. Sign in as `caditi28@aischennai.org`, open `/admin`, and confirm the admin controls load with
   no password or owner-code prompt.
2. Add an AISC user as a `teacher`, assign one private game, and confirm the user can host only
   that assigned private game. Public games remain hostable by any signed-in user.
3. Change a user to `student` and confirm they cannot load or mutate `/api/platform/admin/*`,
   including when supplying the old `x-owner-admin-code` header.
4. Confirm the final remaining admin cannot be demoted or removed.

## Arcade launchers

Use the local preview. Launch Imposter, Crossword, Jeopardy, Flashcards, Quiz Bowl and Word Match in both shells.
Check that each game returns to Arcade. Verify the four Planner tools through their shell routes.

### Crossword

Use separate accounts for the host and each player. Paste two or more lines such as
`STAR : A light in the sky` and `RING : A circle`. Create a room, join with its code, then
start the race. Fill letters on each player laptop. Reload one player and check the saved
letters. Submit and check that the host sees the finish status. End the round and compare
the standings. Repeat with a timer to check automatic closure.

### Jeopardy

Select Use sample bank and enter participant names. Start the game, pick a tile, pass it
to the second team, reveal the answer and mark it incorrect. Check the score and confetti.
Play a second tile, award points and end the game. Check the scoreboard and mute control.

## PR-04 Figma shell

This is the manual equivalent of the PR-04 Playwright visual and keyboard tests. It verifies the
existing hub through the shared shell tokens; it does not migrate any launcher destination.

1. From the repository root, run `pnpm dev` and open `http://localhost:5176`.
2. Create a disposable local account, then use the left rail to open **Forge home**, **Profile**,
   **Arcade**, **Planner**, **Clubs**, **Classes**, and **Requests**. On a normal desktop window,
   each destination should remain readable, with the rail visible and the destination content
   scrollable.
3. Select the rail's theme button (sun/moon icon). Repeat the seven destinations in light theme.
   Text, cards, borders, and selected navigation states must remain distinguishable in both
   themes.
4. In browser responsive mode, set the viewport to `390 × 844`. Repeat the seven destinations in
   dark and light themes. The rail may reflow horizontally, but must remain reachable without
   clipping the selected destination.
5. Refresh in dark theme. Press `Tab` until the **Planner** rail button is focused, press
   `Enter`, and confirm the **PLANNER** heading appears. Continue tabbing to the theme control,
   press `Enter`, and confirm the theme changes. The focused control must remain visibly
   indicated.
6. Select **Arcade** and **Planner** once more. Follow the PR-03 launcher checklist above to
   confirm that no card destination changed.
7. Stop the local processes with `Ctrl+C`.

Expected result: all seven shell destinations work in both themes and viewport sizes; rail
controls work by keyboard; legacy game and planner launch behavior is unchanged.
