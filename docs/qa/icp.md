# QA ICP — the heavy user Project-OS is built for

**Status:** written 2026-10-24 for the first QA ICP audit. Built from what the repo claims today (README, the three spec files, CHANGELOG); nothing here is a feature the product does not have. One persona, because the product has one job.

## Who

**Tomás Rivera**, 34, solo founder and indie developer. Buenos Aires, Argentina. Spanish first, fluent English; writes code and commits in English, notes and thinking in Spanish.

- **Devices and tools:** Windows 11 laptop (Git Bash and PowerShell, Node 22, VS Code), a Mac mini for the iOS side, Claude Code desktop as the main agent, Codex now and then. Three repos alive at once: a mobile app with a backend, a marketing site, an internal tool.
- **Hours:** 6 to 8 hours a day with an agent, five or six days a week. Ten to twenty sessions a day, two or three in parallel, many killed half-way when he changes his mind.
- **Before:** Notion pages for product thinking, a hand-written README and a `CLAUDE.md` for the agent, a `docs/` folder that was true the week it was written. Every new session started blind, every architecture answer the agent gave was from code reading, and nobody could say which doc was still true.
- **Why he switched:** the promise that the agent maintains the map and that the map reports its own staleness, so a green means something and he never writes a doc by hand again.

## Heavy-user habits

- **Every day:** opens sessions in three repos; commits 20 to 40 times; ships at least one change that should move a doc (a flow, a screen, a decision); closes sessions by closing the window, not by a ritual.
- **Repeats many times:** session start (the activation payload is the first thing he reads), `git push` (so the pre-push watchdog runs often), the doctor whenever something looks off, `init` whenever he starts a repo or re-vendors after an upgrade.
- **Where he pushes the limits:**
  - **Volume:** repos with 200+ files under `docs/`, a `notas/` with megabytes of imported material, a dozen declared artifacts.
  - **Concurrency:** three agent sessions and a worker branch at once, plus a worktree per lane; nine activations within a minute is a normal morning.
  - **Interruptions:** kills a session during activation, pulls the laptop lid down mid-command, runs `git clean -fdx` and `git stash` without thinking.
  - **Bad input:** hand-edits `config.json` and leaves a trailing comma; sets `verify` to a Gradle command that works in his terminal and not in cmd.exe; copies a hook entry from another repo.
  - **Offline:** on flights and in the countryside with no network, where anything that phones home or needs hosted CI is dead weight.
  - **Language:** wants the workbench and its folders in Spanish; wants the agent's rules in English because the agent reads them.
  - **Long sessions:** eight-hour days where the first activation of the morning is stale by lunch.

## Jobs to be done

Each with the criterion the audit checks.

| # | When… | I want to… | so I can… | Success criterion |
|---|---|---|---|---|
| J1 | I start a new repo | install Project-OS by following the README | have the agent keep a living map from day one | Install complete and the doctor green on the first try, in 10 minutes or less, without reading source code |
| J2 | I open an agent session in my repo | have the protocol activate by itself and tell me the state | never start blind | The payload appears at session start with no manual step; a fresh repo is never reported broken; a killed run is cleared by a named command |
| J3 | I ship a change | have the docs that describe it updated and staleness visible | be sure the map never silently rots | Verify goes red when a declared artifact is stale or missing and green after the fix; the red names the file and the action |
| J4 | something is wrong with the install | run one command that tells me what is broken and how to fix it | debug my product, not the OS | The doctor names the failing check, the cause and the command that fixes it; breaking one thing turns exactly that check red |
| J5 | a new version ships | upgrade in one sitting from the CHANGELOG without losing my config or docs | stay current cheaply | Migration done in 15 minutes or less; running it twice changes nothing; config and docs untouched |
| J6 | I work in Spanish | have the workbench and its folders in my words | read my own notes tool without translating | `notesPath` and `notesFolders` create the Spanish folders and the index names them; nothing English is created next to them |

## What would make him leave

- **A red he cannot explain or clear.** A red that names no file and no command, or that blames a watchdog that ran yesterday. Two of those and the hook comes out.
- **A false green.** If the doctor says OK while the hook never fired, the whole premise is gone.
- **The OS costing more than it saves.** Tokens spent on activation and docs upkeep that exceed what blind sessions cost him. He counts.
- **Install over 30 minutes**, or an install whose path is not in the README.
- **Writing a doc by hand** because the agent did not, or being asked to maintain something the README said the AI maintains.
- **Anything that needs hosted CI, a server, or a paid service** to be green.

## What this ICP does not need (today)

Teams, lanes and the handoff queue (tier `solo`); the studio module; the viewer beyond opening it once. The audit tests the solo path; the team path is a different persona.
