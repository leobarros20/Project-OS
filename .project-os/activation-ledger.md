# Activation ledger

Append-only. One row per out-of-band watchdog run (pre-push, scheduled, manual, or hosted CI where an adopter has it). This is the team-scale detector: heartbeats are machine-local and gitignored, so a stopped heartbeat on someone else's machine is only visible here, as commits with no rows behind them.

| When (UTC) | Source | HEAD | State | Detail |
|---|---|---|---|---|
| 2026-09-08T05:02:04.320Z | manual | e40daf3 | GREEN | ok |
| 2026-09-20T23:41:56.848Z | manual | 12ff8a3 | RED | trail: last activation reported BROKEN_ACTIVATION; trail: commits landed more than 7 days after the last ledger row (2026-09-08) — the watchdog itself was not running |
| 2026-09-21T02:36:52.402Z | manual | df86e2b | RED | trail: last activation reported BROKEN_ACTIVATION |
| 2026-09-21T02:37:41.867Z | manual | df86e2b | GREEN | ok |
| 2026-09-22T06:52:59.816Z | manual | 4db59fa | GREEN | ok |
| 2026-09-28T21:28:46.880Z | manual | 1bf6a0c | GREEN | ok |
| 2026-09-28T22:53:58.739Z | manual | e46c861 | GREEN | ok |
| 2026-10-03T03:44:04.335Z | manual | 2b983da | GREEN | ok |
| 2026-10-03T04:24:38.130Z | manual | 2b983da | GREEN | ok |
| 2026-10-16T05:56:01.457Z | manual | 7d384a3 | RED | freshness: "node scripts/freshness.mjs" is red — RED (1): · - PROJECT_SUMMARY.md — PAST DUE (self-host-1, due 2026-10-15); trail: HEAD (2026-10-16T05:30:59.000Z) is newer than the last finished activation (2026-10-07T23:38:02.627Z) — a session committed here without activation firing; trail: commits landed more than 7 days after the last ledger row (2026-10-03) — no row was written on this clone or merged into this branch in that time; the merger writes the row that lands on main: node .project-os/watchdog.mjs --source merge --commit after merging (the /handoffs skill does it); solo, run the watchdog once and commit its row; the scheduled run (activation/templates/schedule.md) writes one weekly |
