# Local Development

## Canonical Worktree

The clone may live in any directory. Run commands from the Git worktree containing `AGENTS.md`
and verify it before starting:

```bash
git rev-parse --show-toplevel
test -f "$(git rev-parse --show-toplevel)/AGENTS.md"
```

Do not infer the canonical repository from a folder name or an absolute filesystem path.

## Install dependencies and create local databases

Use Node 22 and the pnpm version pinned in `package.json`.

```bash
corepack enable
pnpm install --frozen-lockfile
```

In a local PostgreSQL instance, create `forge` and `forge_preview` with access for the local
development role. For example, if the role named `forge` can create local databases:

```bash
createdb -h 127.0.0.1 -U forge forge
createdb -h 127.0.0.1 -U forge forge_preview
```

Export `DATABASE_URL` with your local development PostgreSQL connection string. For the quality
gate, use a separate disposable database. The workflow in `.github/workflows/quality.yml` shows
the CI database and credentials used only for disposable tests.

## Google OAuth on localhost

1. Copy `apps/hub/.env.example` to `apps/hub/.env` and set `SUPABASE_URL` and
   `SUPABASE_PUBLISHABLE_KEY` using the Supabase project's public settings. The OAuth command
   supplies the matching browser configuration. Keep real secrets and credentials out of Git.
2. Confirm Google is enabled in Supabase and `http://localhost:8787` is allowed as a redirect.
   Google Workspace approval may be required for AISC accounts.
3. Run `pnpm run dev:oauth` and browse to `http://localhost:8787`. Use the Google button to sign
   in with a verified AISC account.

## Local UI and game preview

Run `pnpm run dev:preview` and open `http://127.0.0.1:8788`. The preview enters the Recess
interface as the local preview identity, with the same game routes, APIs, multiplayer, and
Planner tools. Add `?workspace=arcade` to start in the Arcade. Add `shell=figma` as a query
parameter to review the legacy shell.

The preview uses the `forge_preview` database on the local PostgreSQL server from
`DATABASE_URL`. Set `PREVIEW_DATABASE_URL` if the preview database is on a different local
PostgreSQL instance. Both commands can run at the same time in separate terminals. Each has its
own browser build and the preview uses a separate session cookie. Preview access is confined to
the loopback server. Keep the preview flags disabled in hosted settings.

`pnpm dev` is the underlying platform development command used by existing automation. It
stages the hub and starts the platform server that serves the hub, API, realtime, and games.
