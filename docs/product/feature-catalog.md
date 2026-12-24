# Feature Catalog

This catalog describes behavior that must be preserved through the refactor. Detailed feature
specifications can be added as separate files under `docs/product/` when a roadmap milestone
touches an area.

## Authentication and Roles

- Sign in uses Supabase-managed Google authorization for verified `@aischennai.org` accounts.
- Supabase is the identity authority; the Forge exchanges a verified Supabase session for its
  HttpOnly compatibility session at the platform boundary.
- The only platform roles are `admin`, `teacher`, and `student`. New AISC identities start as
  students; `caditi28@aischennai.org` is the bootstrap admin.
- Admins manage roles, game visibility, and host assignments. Teachers may host only their
  assigned private apps; students retain personal features and authenticated public-game access.
- Authentication and authorization decisions must be enforced by the server.
- The profile provides logout, a theme control, and editable username and profile picture.
- Profile activity shows only values the server reports, such as the last played and most
  played game; sample values are never shown.

## Runtime Operations

- The hosted platform runs as one Fly.io machine until realtime broadcasts gain a cross-machine
  adapter. Its health endpoint reports database readiness without exposing credentials.

## Forge Home

- The Home rail item opens a scrollable Forge home page.
- The page introduces The Forge, offers direct actions to open the Arcade and to request an app,
  and links to the five areas grouped as open to everyone (Arcade, Planner) and by request
  (Clubs, Classes, Requests).
- An updates area displays a truthful empty state until real updates exist.

## Shell and Navigation

- Wide screens show a labelled rail: Home, Arcade, Planner, Clubs, Classes, Requests, a theme
  control, and Profile. The owner also sees an Admin item, which opens the owner dashboard
  inside the same shell and is marked as the current page while it is open.
- Narrow screens show Home, Arcade, Planner, Clubs, and Classes in a bottom bar, with Requests,
  the theme control, and Profile in a top bar.
- Light is the default theme; a user's stored choice is kept.
- The legacy Figma shell remains reachable at `?shell=figma` until its removal milestone.

## Arcade

The arcade contains four functioning games:

1. Imposter
2. Flashcards
3. Quiz Bowl
4. Word Match

Arcade workspace utilities include statistics, chats, and decks, shown as tabs beside the game
list. Public games can be hosted or joined by any authenticated AISC member using their existing
Forge identity. The launcher lists hosted games (Imposter) separately from deck study games (Flashcards, Quiz Bowl, Word Match).

In the Recess shell all four games are drawn on Recess game surfaces and follow the shell's light
or dark theme, including while a game is open. A running game shows a "Back to Arcade" control
and, where the game uses decks, a deck picker for that game only. Their rules, rooms, and scoring
are unchanged, and the legacy shell at `?shell=figma` shows each game as it was.

### Imposter

- Word source offers Enter manually, Random and Upload deck. Only the selected source's
  controls appear before the imposter count. Random uses the built-in language and topic
  lists with optional difficulty. Upload deck selects from Arcade → Decks.
- Supports randomized words from language/topic presets.
- Supports easy, medium, and hard difficulty presets where content exists.
- Supports selecting an already uploaded deck without re-uploading it.
- Selects one hidden random word from a chosen deck for a game.
- Restart returns to word setup with the current source, selections and imposter count.
  The entire roster remains available on the player screen, including eliminated players.
  Manual removals persist across restarts. Exit clears the game and its deck selection.
- The reveal screen shows only the player's name. Continue resumes play after a tie or
  an elimination when the game is still active.

### Flashcards, Quiz Bowl, and Word Match

- Remain functioning games rather than placeholder or coming-soon cards.
- Use the shared deck model where their game format is compatible.

## Planner

The planner contains four functioning personal micro-apps:

1. Habit Tracker
2. To-do Board
3. Timer
4. Assignments

Planner workspace utilities include statistics, chats, and decks, shown as tabs beside the tool
list.

### Habit Tracker

- Provides all twelve month tabs.
- Allows any number of habits per month.
- Shows the correct number of daily checkboxes for the selected month.
- Saves completion state per signed-in user.

### To-do Board

- Provides user-created category tabs such as School or Work.
- Uses To Do, In Progress, and Finished lanes.
- Allows manual task movement between lanes.
- Supports deadlines selected from a calendar and task notes.

### Timer

- Offers 5, 25, 30, 45, 60, and 120 minute presets.
- Opens a selected timer and allows returning to the preset page.
- Supports start, pause, reset, and completion behavior.

### Assignments

- Uses Subject, Assignment, Due Date, Notes, and Teacher in Charge columns.
- Allows completion toggles.
- Orders incomplete assignments by nearest due date.
- Supports multiple user-created tabs.

## Decks

- Authenticated users can name and upload PDF decks.
- Uploaded decks are associated with the user and remain in a shared library until the owner removes them.
- A deck selection is scoped to a compatible Arcade game; launcher pages and Planner tools never display a global selected deck.
- Compatible Arcade games can select an existing library deck. Imposter uses the Arcade Decks tab for uploads.
- Compatible games select existing decks through the shared deck library.
- Games consume structured material appropriate to their format rather than displaying an
  entire PDF as one prompt.

## Statistics, Chats, and Social Spaces

- Statistics include recent and most-played activity and platform-wide popularity where
  applicable.
- Chats support AISC user search, direct conversations, and groups.
- Empty states use truthful messages rather than invented users or conversations.
- Clubs and Classes are visible directories with request-based access.
- A club or class may contain multiple private apps with hosts and members.
- Join requests and host-only actions are permission controlled.

## Requests and Owner Tools

- Requests direct app ideas to `caditi28@aischennai.org`.
- Authenticated users can also submit a short feedback message from Requests. The platform
  persists its stable author attribution and assigns it to `caditi28@aischennai.org`; the
  administrator review interface is a separately scoped feature.
- Owner controls distinguish creation of public and private app requests.
- Only `caditi28@aischennai.org` can access the Forge owner dashboard in normal operation. Its
  internal navigation presents platform play/rating statistics, all submitted feedback, persistent
  planning notes and to-dos, member role summaries, and a read-only club/class ownership view.
  The five areas are tabs on the page; the rail leaves the dashboard. A signed-in member who is
  not the owner sees the server's refusal and no dashboard data.
- Creating the actual app remains a reviewed development change, not arbitrary runtime code
  generation.

## Design and Accessibility

- The default shell follows the [Recess design reference](../design/recess-reference.md). The
  [pinned Figma prototype](../design/figma-reference.md) describes the legacy shell.
- Light and dark modes maintain readable semantic colors.
- Primary pages scroll when content exceeds the viewport.
- Navigation, theme control, and profile control remain accessible across all shell tabs.
- Interactive cards are keyboard accessible and have reliable click targets.
