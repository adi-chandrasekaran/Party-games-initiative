# The Forge

AISC's student-built platform for learning games, planning tools, shared decks, and private
club and class applications.

## Contributor orientation

Every contributor starts with [AGENTS.md](AGENTS.md), the [documentation index](docs/README.md),
and the [roadmap](docs/roadmap/README.md).

## Local development

Use Node 22 and the pinned pnpm version. Install dependencies with `pnpm install --frozen-lockfile`
and prepare a local PostgreSQL instance.

| Command | Browser origin | Use |
| --- | --- | --- |
| `pnpm run dev:oauth` | `http://localhost:8787` | Google sign-in through Supabase with a verified AISC account |
| `pnpm run dev:preview` | `http://127.0.0.1:8788` | Recess UI, game, and planner development with a local preview session |

See the [local development guide](docs/development/local-development.md) for database creation,
environment values, and Supabase redirect setup.

## Project layout

- `apps/hub` contains the Recess shell, the legacy Figma shell, and the shared API handlers.
- `apps/platform-server` serves the hub, game assets, API, and multiplayer namespaces.
- The other packages in `apps` contain the standalone Arcade and Planner micro-apps.
- `packages` contains shared contracts, app registration, and design tokens.
- `tests` contains the unit, integration, and Playwright suites. Run `pnpm run quality` against
  a disposable database for the full gate.

## Repository handoff

Follow [PR-36 and PR-37 in the roadmap](docs/roadmap/README.md#repository-handoff).
After the import PR merges, open future changes in
[aischennai/aisc-forge](https://github.com/aischennai/aisc-forge).
