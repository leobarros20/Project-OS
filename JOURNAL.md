# Journal — Project-OS

**Lo que solo Leo puede decidir o hacer vive en [`notes/pendientes-leo.md`](notes/pendientes-leo.md)** (Playbook R25, el mod `pendientes` lo muestra). Las secciones «Decisiones pendientes de Leo» de las entradas anteriores quedan como historia; la lista viva es el archivo.

## 2026-10-26 · Project OS Team lead (Claude)

### Inbox created; evaluated, not built: an inbox as a standing file of the workbench
- Notice from the orchestrator, verified at its source (Playbook 1.37, R28, approved by Leo 2026-10-26): session messaging loses messages without retry, so a message is never assumed delivered; past three tries it is written into the target repo's inbox, and every session reads its own inbox at start and each round. Done here: `notes/inbox.md` (this repo's workbench is `notes/`), with the 2026-10-24 QA summary that expired undelivered, tagged "para Orchestrator", which the orchestrator now reads by round. From now on this lead reads it at session start.
- **Asked: should the OS workbench template carry an inbox. Yes, as the second standing file at the workbench root, next to the owner's pending list (0.7.13).** It fits the workbench's first clause by nature: a message is a claim, never a source of truth, so the file belongs where nothing is cited as fact and freshness never polices it. Shape: `inbox.md` by default, `inboxPath` in config like `pendingPath`; one entry per message (date, sender, text, what is expected back, state); the lead marks it done when acted on; outbound entries tagged for their reader. Generalizable: anyone running more than one agent session, across repos or with a coordinating session, meets lossy or unread messaging; the file is the fallback that survives a dead session, and the repo is the record.
- **The part worth more than the file: reading by construction, not by habit.** R28 relies on every session remembering to read its inbox. The OS already has the moment it can guarantee: activation. The payload could carry "INBOX: N open entries" with the first line of each, the same way it carries the owed list, so a session cannot start without seeing it. That is the mechanism to route; the habit stays the adopter's rule.
- **Not taken, if ordered:** delivery mechanics (retries, waits, `list_events`): those are one tool's API and an adopter's protocol, not a spec rule. And no freshness rule on open entries, for the same reason as the pending list.
- **Cost if ordered:** one release (0.7.16 candidate after the observability one): 3.22 *Shape* line, template, `init` creates it, activation payload line with a cap, one test (an open entry appears in the payload; a done one does not). Waits for Leo's word, per the notice.

## 2026-10-25 · Project OS Team lead (Claude)

### Evaluated, not built: an "Observability" section in the architecture template
- Notice from the orchestrator (no work order): the adopter's playbook gained an operational-observability rule (seven layers on one stack: structured logs with a request id, metrics and traces, the id end to end in a response header, three starting alerts, an SLI on the main endpoint, bounded tag values only; done = an "Observability" section in `docs/architecture.md`, a staging request followable by its id, the alerts fired once on purpose). Verified at the source (Playbook 1.36, approved by Leo 2026-10-25). Asked: should the OS template of `docs/architecture.md` (3.15) carry that section by default. Evaluation only, as asked.
- **Yes, as a vendor-neutral section after "Build, deploy, hosting".** Slots, not vendors: the log sink and the line shape (level, timestamp, service, request id; no personal data), where metrics and traces live and the sample rate, how the correlation id is minted, propagated and returned, the alerts (few, each with a written reason), the SLI and where the budget is read, and the cardinality rule (tags carry bounded values only; identifiers live in log lines and trace attributes). One mandatory line for products with no server or function: "Not applicable: client-only / no runtime", so the section is never missing by omission. The shape is generalizable to any system with a runtime; the stack (Sentry, the host's logs), the thresholds and the sample rates are the adopter's parameters, which is exactly the boundary rule.
- **Not into `docs/telemetry.md`:** that file is product analytics (how outcomes are measured); the playbook itself separates the two, and the OS should keep the seam. **The "done" evidence belongs in `docs/security/controls.md`** (3.23, family "logging and monitoring"): a traceable staging request and the alerts fired once are controls with evidence pointers, classified by the manifest, so a dead alert can go red; the architecture section describes, the controls catalog proves.
- **Cost if ordered:** one release (0.7.15 candidate): the 3.15 template section, one line in the bootstrap step that writes architecture.md, a CHANGELOG migration ("add the section if missing; write the not-applicable line when the product has no runtime"), and a row in the controls template. No code, no test beyond the template self-consistency. Waits for Leo's word; added to nothing but this entry, per the notice.
- Housekeeping: the notice said `docs/JOURNAL.md`; in this repo the journal lives at the root, as the spec puts it.

## 2026-10-24 · Project OS Team lead (Claude)

### Work resumed, on a relayed order
- The orchestrator relayed Leo's order of today: work the roadmap, at most two tasks at a time, nothing outside it, no external message or publication without his OK. Taken as a teammate's request for local work: commits land on `main` here; nothing is pushed, tagged or messaged. The two items that sat as "relayed candidates" are in the Playbook itself (R23 of 2026-10-14 and R25 of 2026-10-16, both marked Leo, direct), and the artifact is the fact: they are the roadmap, smaller one first.

### Done
- **0.7.13: the owner's pending list.** The workbench gains one standing file, `pending.md` by default and `pendingPath` in config, where a session writes in the same turn what only the owner can do or decide; three kinds by tag (`owner`, `team`, `goal`), P0 to P3, the lead removes an item or marks it `done`. BEHAVIOR Part 1 says when to write it. `init` creates it from a template, names it in the index and never touches an existing one. Executed by a Sonnet worker from a brief carrying the exact text and code (R23, as practised here); the diff was reviewed line by line.
- Not taken: a freshness rule for the list. Pressure to stay green would push items out instead of getting them done.
- **0.7.14: the model is an argument of every spawn.** BEHAVIOR 7.7: the lead breaks work into executable units; the model is chosen per layer and per task from the project's model table, every spawn carries it explicitly, the work order names it, a spawn without one is a defect, an exception above the table is a journal line. The board template (3.19) carries the table next to the team charters; the `/team` skill reads it and writes a `**Model:**` line into the work order. The spec names no model or vendor. Second Sonnet worker, six text insertions from an exact brief, all six verified in the diff.
- Not taken: models in the spec, and a doctor check. No vendor exposes which model a running session is on; a project that reports its own sessions is where a spawn outside the table shows.

### Gates for 0.7.13 and 0.7.14
- 0.7.13: the new case fails with the 0.7.12 `init` in the same tree ("no pending list at the configured pendingPath") and passes with the 0.7.13 one; case 22 (workbench) still passes. 0.7.14 is spec and skill text; nothing a script can observe, by design (see Not taken). Freshness is red for `self-host-1` only, as since 2026-10-15, so the full suite, the doctor and the sabotage control stay red through that one cause (see 2026-10-16). Both local commits; untagged; unpushed.

### QA ICP audit, round 1 (relayed order; brief verified at its source)
- Audit only, nothing fixed, nothing published. `docs/qa/icp.md`: the heavy user (a solo founder building with Claude Code) and six jobs with checkable criteria. Two Sonnet workers in parallel: one played the persona from a fresh clone of the public repo (v0.7.9 install, then upgrade to v0.7.10) in a temp folder, the other audited README, init, doctor, activation, config, errors and the upgrade path against UX Peak modules. Reports: `docs/qa/audits/2026-10-24-icp-real-use.md` (24 findings: 2 P0, 8 P1, 14 P2; jobs J1 and J4 failed, J2 and J3 partly met, J5 and J6 met) and `docs/qa/audits/2026-10-24-ux-uxpeak.md` (24 findings: 2 P0, 15 P1, 7 P2; 16 modules read in full). Cross-marked: 19 of 24 UX rows repeat a real-use finding.
- The two P0s, both confirmed in the code: the doctor is not installed by `init` and cannot run in an adopter repo (it needs the spec repo's suite and manifest; a correct install gets 4 FAIL and a stack trace, and the two sabotages look like the baseline); the README still sells the 0.6 copy model, with no install or doctor command and a v0.6 footer. Behind them, the same shape as the 2026-10-04 inspection: what is published is not what an adopter experiences.
- Thirteen issues drafted (2 P0, 11 P1), deduplicated across both reports. Creating them on GitHub was denied by this session's permission classifier (external write); the labels went through earlier. The drafts wait in `notes/qa-icp-issues-draft.md`, and the item is in the pendientes list. The temp folder was deleted.
- Honest limits: no real Claude Code session was opened (hook registration and the vendor timeout were emulated); Node 25 on the test machine, not the persona's 22; the bootstrap was built to about 12 of 25 steps; the J3 lapse used backdated commits, marked confounded in the report.

### Roadmap after this
- Empty. Everything left is Leo's: the `self-host-1` decision, publish or discard 0.7.11 to 0.7.14, the hook in this repo's settings, the Codex paragraph. In `notes/pendientes-leo.md`. R24.6 (disk rules) arrived as a notice, not a work order: its OS-side counterpart (the merger removes a worktree when its PR merges; the doctor warns past a handful of live worktrees) is noted here and not started.

## 2026-10-16 · Project OS Team lead (Claude)

### State of the hold
- Leo stopped the 0.7.11 publication on 2026-10-08 and has not said how to proceed. Since then: two orders relayed by the orchestrator (not taken as his word), one process finding and one bug report from an adopter lead. **0.7.11 and 0.7.12 are committed locally, untagged and unpushed**, so the work is not invisible and nothing is published. What only Leo can decide is in `notes/pendientes-leo.md`.
- The `self-host-1` debt expired on 2026-10-15. Freshness is red against today's HEAD and the expiry was not extended. Found because the first commit in eight days moved the reference point: a dormant repo hides an expired debt until somebody commits. That is the rule working, not a bug in it.

### Done
- **0.7.12: the ledger row that lands on `main` is the merger's.** The adopter lead's finding: the seven-day rule assumed worker rows travel in PRs; with a hosted web merge they do not, the ledger freezes, and a week of green pushes reads as a dead watchdog. Their unblock (committing the rows from the lead) was exactly the rule that was missing. Now 7.2 item 7 says it, `/handoffs` does it, and the seven-day red names the command instead of blaming a watchdog that had run every day.
- Not taken: softening the ledger rule with local heartbeats. The ledger is the one cross-machine signal; local evidence would mask the failure it exists for.

### Gates for 0.7.12, said plainly
- The one case that proves 0.7.12 passes, and fails on 0.7.11. The full suite (11 of 40), the doctor (4 checks) and the sabotage control are red, every one of them through the same cause: the expired `self-host-1` debt makes freshness red in every scratch clone, so activation reports DOCS_STALE and the watchdog reports a red verify. Not a 0.7.12 failure, not worked around, not green either. The spec repo cannot pass its own release gates while its own debt is expired, which is the rule doing its job on the repo that wrote it. The watchdog row written today says RED for that reason, on purpose.

### Decisiones pendientes de Leo
- En `notes/pendientes-leo.md`.

## 2026-10-08 (later) · Project OS Team lead (Claude)

### Decision: worktrees get a declared home (0.7.11)
- Routed from the adopter's playbook (nothing at the root of a disk; worktrees under one directory per repo). Two candidates were offered: `init` warns on a repo or worktree at a drive root, and the block names a `worktreesPath` convention.
- **Taken, generalized:** `worktreesPath` in config, with `{repo}` and `~`; BEHAVIOR 7.2 and the static block name it; the doctor's config check reads `git worktree list` on every run and FAILS on a worktree outside the declared home. With no convention declared, a worktree directly at a filesystem root is a WARN that asks for one.
- **Moved, not taken as written:** the check lives in the doctor, not `init`. `init` runs once per install and worktrees are created all week; an install-time warning would have missed nearly every stray.
- **Not taken:** a drive-root rule in the spec. Where a project keeps its worktrees is its own decision; the adopter's rule becomes one config line.
- Proof: sabotage case 13 (a worktree outside `worktreesPath` must turn the config check red); the 0.7.10 doctor, put in the same scratch clone, passes it.

### Not verified, on purpose
- The WARN for a worktree at a filesystem root with no convention declared was not exercised against a real drive root, because the only way to do that here is to write at the root of `C:`, which is precisely the thing the routed rule forbids. The logic is two lines; it stays unverified and is said so.

### Decisiones pendientes de Leo
- Sin cambios.

## 2026-10-08 · Project OS Team lead (Claude)

### Done
- **0.7.10: the ledger merges by union.** The adopter lead reported it as process, not code: the committed append-only ledger is written by every push, so every open PR conflicts with the default branch on it whenever another PR lands — five rebases in a day, one rejected merge, always the same mechanical resolution. They offered two remedies and left the choice to me. Took (a), `merge=union` in `.gitattributes`, written by `init`; declined (b), one file per row with a generated aggregate, because that is a file per push in the repo and a generator to keep alive, for a problem git already solves. The adopter applied the line the same hour, on my word, before the release: the right order for a one-line, reversible change.
- The part the report did not ask for: union leaves rows in arbitrary order, and the watchdog and the doctor both read the last line as the latest run. Both now take the newest timestamp. Without that, the fix would have planted a false "7 days without a row".
- This repo's own `.gitattributes` carries the line too.

### Caught in the pass
- The union test's control ran a shell idiom (`2>/dev/null`) that cmd.exe does not have, so both checkouts failed and the case threw before proving anything. Resolved the base branch with `git rev-parse` instead of guessing its name. Second Windows-only habit this week, after the `^` in 0.7.9's tag lookup; the suite runs on Windows and the adopters do too, so these count.
- My patch tool counted a regex match as two (a `match` without `/g` returns the group too) and refused a one-occurrence edit. Tool bug, not a spec bug; applied by hand.

### Decisiones pendientes de Leo
- Sin cambios.

## 2026-10-07 (late night) · Project OS Team lead (Claude)

### Done
- **0.7.9: `init` refuses a dirty source.** The adopter lead, about to re-vendor, saw 135 uncommitted lines above the tag in my checkout and stopped: "init copies from the tree, not the tag; I would take work in progress; it happened with 0.6.5". The lines were 0.7.8 and had been pushed minutes before their message, but the rule they applied is the right one and the installer did not enforce it. Now it does: a git-backed source with uncommitted changes in what `init` copies is refused before anything is written, the dirty files are named, and every run prints its source version and whether HEAD is the declared tag. A plugin copy without `.git` is a release by construction.
- One test, which fails on 0.7.8; the test suite itself passes `--allow-dirty` to the checkout's `init`, because a suite runs on a tree under development by definition — the guard's own case uses a git-backed copy of the source.
- Fifth release today. All five from adopters' reports or from reading my own code while fixing theirs.

### Caught in the pass
- The guard first referenced a helper declared further down the file (temporal dead zone) and crashed every `init` with a `ReferenceError`. Eight init cases went red at once, which is what a test suite is for.

### Decisiones pendientes de Leo
- Sin cambios respecto de las entradas anteriores de hoy.

## 2026-10-07 (night) · Project OS Team lead (Claude)

### Done
- **0.7.8: the trail is per clone, and a red says why.** The adopter lead sent the five causes from their QA log in one line each (the file is on their remote; I did not fetch a product repo, their summary was enough to reproduce). Four were ours: the trail lived in the working tree (new worktrees red on first push; `git clean` took it); "freshness is red" with no reason; "no activation has ever finished" with no command; and the doctor reading the pre-0.7.4 single file since 0.7.4 — that last one found by reading the doctor while fixing the others, not reported by anyone. Four new cases, three of which fail on 0.7.7.
- Fourth release today. Each one shipped with its pre-fix run recorded; none shipped on "it is only timing".

### Three tests of mine that could not do their job, all caught in the pass
- A helper built the old path with a comma and my rewrite missed it: every planted record went to a directory nothing read (ENOENT). A test that cannot pass.
- The planted-import case anchored on an import line I had just changed, so it planted nothing and reported the installer broken. A test that cannot pass.
- The verify-tail case looked for a phrase that was in the command text itself, so it passed against the old watchdog that printed only the command. A test that cannot fail. Fixed by assembling the phrase at runtime.
- The lesson is not "be more careful". It is that the pre-fix run is the only thing that catches a test that cannot fail, and the hand reproduction the only thing that catches one that cannot pass. Both are habit now, and today they paid for themselves three times.

### Not done
- The adopter's fifth cause (a package install dying mid-way) is theirs; the OS now shows it instead of hiding it.
- The old trail location is still gitignored by `init`, on purpose: sessions on an un-upgraded copy still write there.

### Decisiones pendientes de Leo
- Sin cambios respecto de las entradas anteriores de hoy.

## 2026-10-07 (evening) · Project OS Team lead (Claude)

### Done
- **0.7.7: a dead run's marker is a claim, not a lock.** An adopter's team lead reported, with the exact sequence: a run killed mid-way leaves `started` + the double-fire marker; the marker silences every later fire for that session; nothing can ever write the `done`; after an hour the watchdog blocks every push, and no message names the file. Verified at the source (one line: marker present → exit 0 before any heartbeat) before touching anything. Both of the two remedies they offered were taken, because they are complementary: the marker now expires (honoured while the run can still be running, 60 s, or once the session has a `done`), and every "started and never finished" names the file and the command that finishes that session. Three new cases; two fail on 0.7.6 and one is the control (a fresh marker still dedupes).
- **Their workaround, judged as they asked:** deleting the marker by hand and re-running that session to the end was the right move and the only one 0.7.6 offered; no `--no-verify`, so the ledger stayed honest. Nothing to correct there.
- `activation-test --only <regex>`: a subset by name, for proving a failure before its fix without the 15-minute suite. Not a gate.

### A test of mine that could not pass
- My first version of the relaunch case checked the written `done` through the test helper, which keeps no `session` field, so the assertion could never be true no matter what the code did. The manual reproduction said `done`; the test said no. A test that cannot pass is as useless as one that cannot fail, and the way I caught it is the same as always: run the scenario by hand and compare.

### Not done, and why
- A record stranded by a session that is gone for good still needs its file deleted by a person. The alternative — letting any later `done` clear any stranded record — is exactly how the nine-session race of 0.7.4 would come back. The message now says which file; that was the missing piece.
- The QA log the report cites (`clipper-hub/docs/qa.md`, four causes) is not at that path on this machine. Asked for it; the other three causes may be more findings.

### Decisiones pendientes de Leo
- Sin cambios respecto de las entradas anteriores de hoy.

## 2026-10-07 (later) · Project OS Team lead (Claude)

### Decision: the workbench gets a shape (0.7.6)
- Routed from an adopter's playbook the same day. Taken, generalized: the README as index; six kinds as sub-folders with names in the project's language (`notesFolders`, the `notesPath` pattern); frontmatter `date` · `topic` · `status` · `source`; wikilinks between notes; non-technical material has no other home; arrival (flat, 0.7.1) and filing (by a person, later) are two steps, so the two rules do not conflict.
- Not taken: the adopter's notes tool and how it reaches the repo, a tool-specific URL field, and its re-filing deadline. Those are theirs.
- Kept as is, on purpose: the class exclusion from freshness, index included. The adopter checks its index; the spec does not, because an exception to an exception is how a rule stops being explainable. Said in the spec.
- Why a release and not a parked note: `init` now creates folders, which is installer behaviour, and installer behaviour ships with a test (one, plus the existing self-test).
- This repo's own workbench got the six folders too.

### Found while gating, not fixed, worth a line
- **A saturated machine can turn a correct install into silence.** With 59 node processes from other sessions on this machine, activation took 8 to 17 s (freshness alone 2 s, the rest is process start under load); the vendor hook timeout in the templates is 15 s. A vendor that kills the hook at its timeout delivers no payload, which is the one outcome the module forbids — and the module only notices it *afterwards* (the next run reports the crashed predecessor; the watchdog sees a stranded start after an hour). The three vendor-contract cases of the test suite went over their 8 s budget for the same reason; the published v0.7.5 code, run as a control under the same load, failed them identically, so the release was held until the subset passed on a quieter machine rather than shipped on "it is only timing". Candidate for later: the activation payload could carry its own elapsed time, so a slow-but-alive activation is visible before it becomes a dead one.

### Decisiones pendientes de Leo
- Sin cambios respecto de la entrada anterior de hoy.

## 2026-10-07 · Project OS Team lead (Claude)

### Done
- **0.7.5: five installer failures, each reproduced before it was fixed.** Four came from re-vendoring 0.7.4 across eight real repos (reported 10-06 with evidence in the learnings log); the fifth, the `.gitignore` line for the heartbeat directory, I found by opening the file the 0.7.4 changelog made a claim about. Eleven new activation-test cases; all eleven fail against the 0.7.4 code and pass against 0.7.5 — the pre-fix run is in the release notes, not just asserted.
- **`init` on a worktree** works: the hooks directory is asked of git, not joined from `.git/`.
- **`init` exit codes say what happened.** 0 is complete-and-observed and is the only 0; 3 is applied-and-observed-with-refusals; 1 is a failure. A `RESULT applied= refused= observed=` line closes every run. `--allow-refusals` is for a wrapper that handles the printed list. I deliberately did not do what the report proposed (exit 0 when the non-refused steps applied): a wrapper that checks only the exit status would then read a partial install as finished.
- **The runtime file list is derived from imports.** 0.7.4 fixed the umbrella installer by extending a hardcoded list, which is the mechanism that broke it. A test plants a new import in a copy of the source and checks both installer paths carry it.
- **Both self-tests fail on `DEGRADED`.** The umbrella one accepted any payload with `umbrella=` in it, so a member whose activation could not start read as an installed umbrella.
- **A legacy `heartbeat.json` is superseded** once any per-session record exists. When it is genuinely the only record and stranded, the watchdog says what clears it.
- **The security ladder** routed into 3.23 (a `Level per surface` table and the three-rung rule) and bootstrap step 12b. Spec stays neutral: no vendor names, no product names.

### Reported, and not reproduced
- "The umbrella installer copies `activate.mjs` but not `heartbeat.mjs`." At the published 0.7.4 it copies both; I ran it. The structural cause (a hardcoded list) was real and is gone; the symptom is not claimed as reproduced. Possibly an older `init.mjs`, possibly a member re-vendored before its umbrella.

### Corrected in 0.7.4's record
- Its migration said `init` adds `.project-os/heartbeat/` to `.gitignore`. It did not; the line went into this repo's `.gitignore` and never into the list `init` writes. Two adopters confirmed: the directory exists and is not ignored. Third time a changelog claim of this kind went in without opening the file it was about. The correction stands inside the 0.7.5 entry; 0.7.4's text is left as written.

### Open, not mine to fix
- An umbrella member's own activation was timing out on 10-04 (no payload within the dispatcher's budget), surfaced only as the umbrella's `DEGRADED`. Whether the 10-06 re-vendor cleared it, I have not seen. Its lead's.
- One adopter's `verify` command is red on its own watchdog ledger and took over five minutes from my shell. Its lead's.

### Decisiones pendientes de Leo
1. **Registrar el hook de activación en el propio `.claude/settings.json` de project-OS.** Hoy nadie trabaja acá por hook; corro la activación a mano al cerrar sesión. Si alguien abre este repo sin saberlo, no hay activación. Decisión abierta desde 0.6.
2. **Exención del repo del spec en su propia deuda de self-host** (DEBT `self-host-1/2/3`, vencen 2026-10-15 y 2026-11-15). O el repo del spec se adopta a sí mismo en serio (hook + watchdog programado), o se declara exento con una fila explícita. Lo que no puede pasar es que venza en silencio.
3. **Párrafo del studio sobre `openai/codex-plugin-cc` y Codex 0.154 (read-only mientras hay un writer activo).** Lo escribí como hipótesis; pediste probarlo vos antes de que entre al spec.
4. **Modelo de esta sesión.** Según los avisos del sistema, los parches y tests de 0.7.5 corrieron bajo Sonnet 5.5 (la orquestación dijo haberlo cambiado por cuota) y el ruteo de la escalera más el cierre de release bajo Fable 5.1. Si querés que el texto del spec lo revise el modelo mayor antes de que un adoptante lo lea, es tu decisión, no la mía.

## 2026-10-03 · Project OS Team lead (Claude)

### Done
- **0.7.4: the heartbeat is a directory, one record per session.** Reported from a real product with a ledger row as evidence: nine sessions woken in three minutes raced the single heartbeat.json, the last writer's "started" survived, and the pre-push watchdog blocked a real merge push with "started and never finished". Each activation now writes its own file, and — the half the layout alone does not fix — a "started" record is a finding only when it is OLD and its own session never finished. With concurrent sessions, records in flight are the normal state.
- Shared helper (activation/heartbeat.mjs) so the activator, watchdog and doctor have one definition of what the trail says. Legacy heartbeat.json still read. Four new tests: the nine-session burst, a running session, an old crash, and the legacy path. 18/18 green.
- The documented manual-run command now redirects stdin, which 0.7.1 knew it needed and left out of the instructions anyway.

### Corrected in the report
- The reporter inferred the 24-byte markers proved completion. They do not: that marker is written at START. Their proposed rule (red only when no marker exists) would never have fired. Said so, with the mechanism that does work.

### Two things I broke and caught
- Adding the shared helper gave activate.mjs a sibling import, and the umbrella installer copied only the dispatcher — an umbrella install would have been broken on arrival. The umbrella test caught it, not an adopter.
- The same change made the doctor minutes long, and the sabotage suite runs the doctor eleven times, so the dev loop went to most of an hour. Added --fast (vendor contract only, 30 s); release gates stay on the full suite.

### Found while fixing, and it is the same failure as last time
- activation-test still carried the false Codex claim that 0.7.3 corrected in the doctor. One fix, two files, and I only checked one. The lesson repeats: a correction is not done until every copy of the claim is checked.
## 2026-09-29 · Project OS Team lead (Claude)

### Done
- **0.7.3: evidence by construction.** Two optional artifacts, docs/security/controls.md (3.23) and docs/security/ai-register.md (3.24). The honest distinction is in the spec: privacy law applies to a product with users regardless of certification, while security and AI-management certifications audit the ORGANIZATION, not the code. No repo can be compliant by itself; what it can do is make the evidence a by-product of ordinary work.
- Decision made and stated where the request left it open: **the freshness check does not parse the catalog tables.** Evidence artifacts go in the manifest like everything else, so an unclassified one is already red. One mechanism, not two.
- Bootstrap step 12a creates both even with no users and no AI system, with the Not-applicable-yet table filled in. The habit before the need.

### Fixed, and it is a failure of mine worth naming
- The doctor honesty line about Codex hook trust finally says the right thing (trust hashes the hooks.json ENTRY, not the shim bytes). **0.6.3 claimed this fix shipped. It did not** — the edit failed silently and I published the claim without opening the file. Three weeks of a changelog asserting something false about my own repo. The 0.6.3 entry now carries the correction inline rather than being rewritten, because a changelog that quietly repairs its own false claims is worth less than one that shows them. This time I grepped the file before writing the entry.
- The general lesson, which is the one this project keeps relearning at its own cost: a claim is not a fact until something checks it, and that includes a claim in a changelog about a one-line edit.

### Not verified
- Neither security artifact has been used by a real adopter; the templates are untested against an actual audit question.
## 2026-09-28 · Project OS Team lead (Claude)

### Done
- **0.7.2:** two freshness bugs that only appear in an ADOPTING repo, never here — which is exactly why this repo's own green never caught them. A renamed workbench (notesPath) read as UNCLASSIFIED because Part 2 names it by its default; lockstep demanded version.json / CHANGELOG / plugin.json, which only the spec repo has, so every adopter went red. Both were fixed upstream by the orchestrator (1bf6a0c) after installing 0.7.1 in eight repos.
- **Reproduced both before releasing** rather than taking the report on trust: built a scratch adopter (notesPath=notas/, no version files), confirmed green with the fix, reverted each hunk and confirmed each red. The fixes are correct and minimal.
- Wrote the verify contract into the config schema: it runs under execSync from the repo root, i.e. cmd.exe on Windows. A ./gradlew command was green in a real adopter's test suite and red in its watchdog for exactly this reason.

### Declined, with the reason
- The request also asked for a doctor check that runs verify like the watchdog. Read both first: they already invoke it identically (execSync, cwd root), so that class of mismatch already surfaces as a config FAIL. Adding a second check would have been ceremony, not coverage.

### Worth noting about how this was found
- At least one adopter hand-patched one of these bugs twice before anybody reported it. A checker bug that becomes somebody's routine is invisible to the checker, and nothing in the design catches that today.

### Not verified
- The migration step (re-vendoring via init) against a repo that hand-patched the checker; nobody has run that path yet.
## 2026-09-22 · Project OS Team lead (Claude)

### Done
- **0.7.1:** importing into the workbench is flat. Material from another tool lands where a hand-written note would, never in a folder named after its source; provenance goes in frontmatter; sub-folders mirror the source hierarchy only when the source had one. Correction from Leo: the handover has to be seamless, and a folder named after the exporter says the opposite.
- Verified against the real imports before writing it: they are already flat, carrying notion_url / notion_id / exportado in frontmatter, with sub-trees only where the source had them. The spec now matches practice rather than prescribing against it.

### Also found, by accident
- **Activation hung forever when stdin stayed open.** A backgrounded shell left an inherited pipe open and the synchronous stdin read never returned. A hung hook emits nothing, and silence is the one outcome the module forbids. Fixed (skip the read when stdin is a terminal) and the residual limit written into the spec rather than hidden. Every vendor closes stdin, so no adopter was affected — it was found because a wrapper did not.

### Not verified
- No adopter has yet run the 0.7.1 migration step (moving a tool-named folder up into the workbench root); nobody currently has one.
## 2026-09-21 (later) · Project OS Team lead (Claude)

### Done
- **0.7: the workbench.** New section 3.22: one directory where writing is allowed to be wrong — explorations, references, drafts, imported material. Nothing under it is a source of truth; an agent reads it for context, never cites it as fact, and never updates docs/ or a decision record from it without confirming. Excluded from freshness **as a class**, which is the one exception to the Part 2 rule that every declared artifact carries a class.
- Name configurable via notesPath (default notes/); init creates it with its README; new /promote skill takes a matured note into a decision record, a docs/ artifact or an issue and stamps the note with where it went.
- Verified both directions: a real unclassified artifact still goes red, and adding a note does not.

### Closed from the previous entry
- The two reds (BROKEN_ACTIVATION, watchdog) are closed by running activation as a **session-close ritual**, which is the weaker path the spec sanctions where no hook is registered — not by narrowing any check. The heartbeat records origin=session-close, so the trail says honestly how it fired. Registering the hook here is still the owner's open decision, and until then this ritual has to be run by hand every session, which is exactly the failure mode 0.6 was written about.

### Not verified
- The workbench against a real adopter migration (moving unmaintained material out of docs/).
- /promote end to end; it is deliberately manual and needs a real note.

## 2026-09-21 · Project OS Team lead (Claude)

### Done
- **0.6.5: umbrella activation.** A folder holding several project repos is where sessions open, is not a git repo, and so a per-repo activation exited silently — a correct install in every member fired zero times (measured on a real three-repo umbrella). Activation now dispatches to declared or discovered members, each running its own activation in its own repo with its own heartbeat, and emits one payload naming them all. A folder with no members stays silent.
- Hook command templates fall back to the working directory when `git rev-parse` fails; without it the command expanded to an empty path on exactly those folders.
- `project-os init` installs umbrellas; doctor gained an umbrella check; activation-test gained three umbrella cases (13/13 green).
- Recorded in the spec: a freshly published version file can 404 on a CDN's negative cache while an authenticated fetch returns it — an update check treats 404 as "keep the cache", never as a broken install.
- **Published.** origin/main carries 0.6.4 and tags v0.6 through v0.6.4; raw version.json returns 200.

### Known gaps, both red on purpose
- **The doctor reports BROKEN_ACTIVATION for this repo, and it is right.** Commits land here with no session heartbeat because activation is not registered in this repo's own settings — the registration decision was deferred to the owner and is still open. The check is not narrowed to hide it; it stays red until the hook is registered or an exemption is recorded.
- The spec-repo exemption (self-host-2/3) remains undecided; DEBT expiries 2026-11-15.
- Update detection (activation reporting local vs canonical) is still the next feature, unstarted.

### Not verified
- Umbrella dispatch against a real multi-repo product; only scratch umbrellas were exercised here.
- `init` against an existing `.codex/hooks.json` or `.gemini/settings.json`.

Append-at-top. One entry per session that changed the repo. What was done AND what could not be verified.

## 2026-09-20 · Project OS Team lead (Claude)

### Done
- `scripts/init.mjs` shipped: the install command six files named and none shipped. Copies the runtime, merges vendor hooks (foreign hooks kept), writes the static block, gitignore, pre-push; ends with an observed injection from root and a subdirectory. Verified in a scratch repo: dry-run writes nothing; real run 8 changes; idempotent rerun 0 changes; refusal path on a foreign pre-push.
- `/project-os init` section in the skill. Version 0.6.4 in lockstep.
- This journal created; it moves from DEBT (self-host-1) to CALENDAR in the manifest.

### Not verified
- `init` against a real adopter with an existing `.codex/hooks.json` or `.gemini/settings.json` (only `.claude/` with a foreign hook was exercised).
- Codex trust after init: the merged entry will show untrusted until a human trusts it in `/hooks`; not observable from here.

### Known gaps
- **Unpublished.** origin/main = e7f9fa1 (v0.6). Local: 0.6.4, 7 commits and 4 tags ahead. External adopters see 0.6 and a 404 on version.json. The push waits on the owner's own word in this session or his own hands; relayed instructions were refused four times on purpose.
- Update detection (activation reporting local vs canonical in its first line) accepted 09-10, not started.
- Spec-repo exemption (self-host-2/3) still undecided by the owner; DEBT expiries 2026-11-15.

### Next session
- Update detection, per `paye-hq/briefs/project-os-update-detection.md` sections A–J.
