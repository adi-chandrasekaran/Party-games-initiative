# ADR-0009. Crossword rooms and private answers

Status: Proposed for PR-39

The retired clients used authenticated Socket.IO namespaces. Crossword needs a shared clock,
a live finish sheet and private drafts that survive reloads. Each room uses the existing
PostgreSQL realtime table. The platform handles authenticated same-origin requests, locks
one room per mutation and projects a different view for each user. The client polls once per
second for updates. A deadline is enforced on the server even if everyone disconnects.
A closed round becomes read-only. Rooms expire after 24 hours.

This supersedes ADR-0005 for Crossword transport only. No extra service or browser-held
account state is required. The host can reconnect using the same identity and code. Only
that identity can start or end the game. A player can rejoin an existing seat but cannot
join after the start. A new participant needs a separate Forge account.
