# Current Architecture

## Repository and runtime

The original baseline is commit `19b36582ecf33325e54b08e3ab8eaebedeaeaafa`. The project now uses
pnpm and Turborepo. PR-13 removed the legacy launchers and separate frontend origins. The
TypeScript platform server serves the built hub, all staged micro-app assets, HTTP APIs, and
Socket.IO namespaces from one origin per running instance.

The hub is a React/Vite application and still contains shared HTTP handlers in
`apps/hub/server.js`. The app registry provides routes and capabilities for five Arcade games and
four Planner tools. Some apps are rendered by the hub and others load in same-origin frames.
Recess is the default shell after sign-in. The Figma shell remains available at `?shell=figma`.

## Authentication and data

Supabase validates Google identities for verified `@aischennai.org` accounts. Forge exchanges
the verified identity for an HttpOnly session used by HTTP and realtime. The platform enforces
the admin, teacher, and student roles. PostgreSQL backs the hub, platform registry, and
realtime room storage. Crossword uses authenticated HTTP requests for room updates. The Fly configuration prepared by PR-16 uses a single platform instance.

For local development, the preview and OAuth runs serve the same app code using separate
loopback origins, builds, and PostgreSQL databases. The dedicated preview changes the session
cookie name and enables the local preview identity. Hosted runs do not enable that identity.
See [Local Development](../development/local-development.md).

## Verification

The [root quality gate](../development/testing.md) covers lint, type-check, builds, workspace
contracts, unit and integration tests, and Playwright. Playwright covers the launchers,
multiplayer rooms, accessibility flows, and shell and game screenshots. The
[roadmap](../roadmap/README.md) records milestone-specific gaps.
