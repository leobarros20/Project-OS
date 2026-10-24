# Project-OS QA audit, user mode: Tomás Rivera, real use

## 1. Header

| | |
|---|---|
| Date | 2026-10-24 (work window 14:10 to 14:42 local, about 32 min of the 45 budgeted) |
| Persona | Tomás Rivera, 34, solo founder, Buenos Aires. Windows 11, Git Bash, Claude Code 6 to 8 h a day, three repos, kills sessions mid-way, reads a README once |
| Project-OS versions | v0.7.9 (J1 to J4), v0.7.10 (J5, J6), both as git tags of the published repo |
| Source | `git clone https://github.com/leobarros20/Project-OS project-os-src` worked on the first try (no local-path fallback needed). Default branch head was 0.7.10 |
| Environment | Windows 11 Pro 10.0.26300, Git Bash (MSYS), git 2.52.0.windows.1, **Node v25.2.1** (the persona says Node 22; the machine had 25, so nothing here is verified on Node 22) |
| Test projects | `tomas-app` (Node script, 1 commit, then installed), `tomas-app-es` (J6), `tomas-typo` (flag-typo probe). All under `...\scratchpad\qa-icp\` |
| Method | Played the user, not the maintainer. Nothing in Project-OS was fixed. No push, no remote, no scheduled task, no npm install, no server |

**Time warp caveat.** To test the CALENDAR lapse (J3) without waiting 7 days I made commits with `GIT_AUTHOR_DATE` set to 2026-11-04 and later. From then on the watchdog reports "HEAD is newer than the last finished activation" and "watchdog was not running". Those reds are caused by my backdating, not by a product bug, and I do not count them as findings. Anything observed after that point and used as evidence is marked "(confounded)".

**One thing I did to the source clone.** `init.mjs --help` installed Project-OS into `project-os-src` itself (finding F4). I reverted it with `git checkout -- . && git clean -fdq` and removed `.git/hooks/pre-push` so J5 started from a clean checkout. That is the only modification to the clone besides `git checkout <tag>`.

### Job timings and files opened

| Job | Wall clock | Result against its success criterion | Docs opened to find the way | Source files opened |
|---|---|---|---|---|
| J1 Install | 14:11:03 to 14:16:12 (5 min) | Install complete in 5 min, but **doctor not green** (4 FAIL) and source code had to be read. **Fail** | README.md, CHANGELOG.md, `.claude/skills/project-os/SKILL.md`, PROJECT_OS.md (head) = 4 | `scripts/doctor.mjs` (1) |
| J2 Activation | 14:16:36 to 14:21:40 (5 min) | Payload appears, fresh repo not reported broken, 9 concurrent runs fine. **Partly met**: Claude Code hook not installed by default (F5), slow verify kills the payload (F10) | none new | `.project-os/activate.mjs` (grep, to learn the drift rule) |
| J3 Change cycle | 14:21:41 to 14:30:04 (8.5 min; bootstrap 5 min of that) | Red on missing and on calendar lapse, green after fix. **Staleness against code is not measured** (F7). No shipped adopter checker (F6) | PROJECT_OS.md Part 2 and 3.21, PROJECT_OS_BEHAVIOR.md Part 1 and 5 = 2 | `scripts/freshness.mjs` (read, then copied into the app), `config.schema.json` |
| J4 Diagnosis | 14:30:22 to 14:31:38 (plus 2 min of follow-up) | **Fail**: doctor cannot see either sabotage (F2) | none | none |
| J5 Upgrade | 14:31:38 to 14:34:16 (3 min) | **Met**: 3 min, idempotent, config and docs untouched. Doctor after is red for the F1 reason | CHANGELOG.md (0.7.10 section) | none |
| J6 Spanish | 14:34:37 to 14:35:56 (1.5 min) | **Met** for folders and index names; prose stays English (F23, F24) | CHANGELOG.md line 111 to 126, `config.schema.json` | none |
| Extras | 14:36 to 14:41 | slow-verify kill, 9 distinct sessions, typo flag, blank-line journal | | |

Total docs opened across the audit: 6 (README, CHANGELOG, SKILL.md, PROJECT_OS.md, PROJECT_OS_BEHAVIOR.md, config.schema.json). Source files opened: 3 (`doctor.mjs`, `freshness.mjs`, `activate.mjs`). Opening `doctor.mjs` was needed in J1 to learn why the doctor crashed (finding F1).

---

## 2. Per job: run log and evidence

Evidence blocks are trimmed where noted. Paths are shortened to `...` inside the scratchpad.

### J1 Install (v0.7.9)

Run log:
1. 14:11 cloned, checked out `v0.7.9`, created `tomas-app` with `index.mjs` and one commit.
2. Read README.md. "Adopt it in your project" says: copy three files, tell your AI agent to bootstrap, keep building. No command, no mention of `init` or a doctor (J1 block 1).
3. Copied the three spec files as told. Nothing activates from that alone (no hook, no check). Looked for an install command: grep for `init` in README found nothing; grep `init.mjs` across `*.md` found `.claude/skills/project-os/SKILL.md` line 103 (J1 block 2). Cost: about 2 min and 3 extra files.
4. Tried `node scripts/init.mjs --help` the way any CLI user would. It did not print help, it **installed into the cwd, which was the spec clone itself** (J1 block 3). Reverted.
5. `init --dry-run`, then `init` in `tomas-app` (J1 blocks 4 and 5). Ended "Installed and OBSERVED", exit 0, RESULT line green.
6. Looked for the doctor: not named in the README, SKILL.md, or init output. Found `scripts/doctor.mjs` with `ls scripts`. Ran it from the app: 4 FAIL, 1 warn, with a raw Node stack trace in the first row (J1 block 6). Opened `doctor.mjs` to understand (J1 block 7): it shells out to `scripts/activation-test.mjs` and reads `project-os-manifest.json`, neither of which exists in an adopter.

**J1 block 1** (README, `grep -n -i "init\b|doctor|install" README.md` printed nothing; last section)
```
## Adopt it in your project
1. Copy `PROJECT_OS.md`, `PROJECT_OS_BEHAVIOR.md`, and `PROJECT_OS_VIEWS.md` into your project root.
2. Tell your AI agent to read them and bootstrap. ...
3. Keep building. ...
**Status:** working draft `v0.6`. This repository is the specification plus a reference viewer.
```
(`version.json` at this tag says 0.7.9.)

**J1 block 2** (`grep -rn "init.mjs" --include=*.md .`, trimmed)
```
./.claude/skills/project-os/SKILL.md:103:node <project-os>/scripts/init.mjs --dry-run   # the plan, writes nothing
./.claude/skills/project-os/SKILL.md:104:node <project-os>/scripts/init.mjs             # apply; ends with one OBSERVED injection
```

**J1 block 3** (`cd project-os-src && node scripts/init.mjs --help`, trimmed to 14 lines)
```
  source: Project-OS 0.7.9 (no tag v0.7.9 in this checkout)
Project-OS init → .../qa-icp/project-os-src
  ✓ write .project-os/activate.mjs
  ✓ write .project-os/heartbeat.mjs
  ✓ write .project-os/watchdog.mjs
  ✓ merge SessionStart hook into .claude/settings.json
  ✓ add PROJECT-OS block in AGENTS.md
  ✓ add 4 line(s) to .gitignore
  ✓ install .git/hooks/pre-push (watchdog)
RESULT applied=8 refused=0 observed=yes        exit=0
$ git status --short
 M .gitignore
 M .project-os/meta.json
 M docs/project-os-status.md
?? .claude/settings.json   ?? AGENTS.md   ?? .project-os/{activate,heartbeat,shim,watchdog}
```
Same silent install for a typo, `node ../project-os-src/scripts/init.mjs --dryrun` run from a subfolder of `tomas-typo` (it resolves the git root and writes `.project-os/`, `AGENTS.md`, `.gitignore`, `.gitattributes`, `notes/`).

**J1 block 4** (`init --dry-run` in `tomas-app`, trimmed)
```
  source: Project-OS 0.7.9 (no tag v0.7.9 in this checkout)
Project-OS init → .../tomas-app  (dry run, nothing written)
  - no vendor config dirs found (.claude/.codex/.gemini); pass --vendors to force. The static block below still activates on every tool.
Plan: 10 change(s). Run without --dry-run to apply.
RESULT applied=10 refused=0 observed=yes
```
Nothing was applied and nothing observed, yet the RESULT line says both. The source line says "no tag v0.7.9" while `git describe` is at that exact tag (CHANGELOG 0.7.9 admits this is a Windows bug fixed one commit later; v0.7.10 prints "clean checkout at tag v0.7.10").

**J1 block 5** (`init` in `tomas-app`, tail)
```
Self-test — the install is not done until it has been seen firing:
  from repo root:     OK   PROJECT-OS v0.7.9 ACTIVE 2026-10-24T12:14:49.669Z [init-selftest] state=UNVERIFIED
  from a subdirectory: OK   PROJECT-OS v0.7.9 ACTIVE 2026-10-24T12:14:58.738Z [init-selftest] state=HEALTHY
Installed and OBSERVED. Next: set "verify" in .project-os/config.json, run node .project-os/watchdog.mjs --source manual once, and schedule it weekly (activation/templates/schedule.md).
RESULT applied=10 refused=0 observed=yes       exit=0
$ ls .claude
ls: cannot access '.claude': No such file or directory
$ cat .project-os/config.json | grep verify
  "verify": "echo \"set the verify command in .project-os/config.json\"",
```
No `.claude/settings.json` and no `CLAUDE.md` were created, so no Claude Code hook exists. "Installed and OBSERVED" is true only of the script run by hand.

**J1 block 6** (`node ../project-os-src/scripts/doctor.mjs` in `tomas-app`, trimmed to the failing rows; `real 0m5.360s`, exit 1)
```
[ FAIL ] Does activation behave as every vendor expects, and has it been firing?
           vendor simulation failed: le.executeUserEntryPoint [as runMain] (node:internal/modules/run_main:154:5)
    at node:internal/main/run_main_module:33:47 {  code: 'MODULE_NOT_FOUND',  requireStack: [] }
[ FAIL ] Is the freshness check non-vacuous?     no project-os-manifest.json to sabotage
[ FAIL ] Is every artifact classified, and no debt past due?   freshness red (0):
[ FAIL ] Is every generator actually alive?      no manifest
[  ok  ] Does the config match reality?          tier=solo · verify runs green · repo and tracker resolve
[ warn ] Is the out-of-band watchdog alive?      watchdog present but has never run
VERDICT: 4 FAIL, 1 warn
```
"verify runs green" is the placeholder `echo`. The first FAIL does not name the missing file.

**J1 block 7** (`scripts/doctor.mjs` header and line 52, why it cannot work in an adopter)
```
// Usage: node scripts/doctor.mjs [--json]
52:  const suite = quiet('node scripts/activation-test.mjs --fast');      (cwd = the adopter's git root)
41:const manifestPath = join(ROOT, 'project-os-manifest.json');
```
`init` copies `activate/heartbeat/watchdog/shim` into `.project-os/`; it does not copy the doctor, `activation-test.mjs` or `freshness.mjs`.

---

### J2 Activation (v0.7.9, then 0.7.10 for the extras)

Run log:
1. Looked for `tomas-app/.claude/settings.json` as the brief says: absent (J1 block 5). Re-ran `init --vendors claude` as the init message hinted. It added the hook and kept everything else (J2 block 1).
2. Fired the hook command from root and from `src/deep` with stdin `/dev/null`: both give a payload, `state=HEALTHY`, exit 0, 3.6 to 3.9 s each (J2 blocks 1 and 2).
3. 9 concurrent runs, empty stdin: 9 payloads, 9 exit 0. A tenth run afterwards 2.1 s (J2 block 3). With real-shaped stdin: 9 distinct session ids give 9 payloads, 3 concurrent fires of one id give exactly 1 (the double-fire guard holds).
4. Killed a run after 0.15 s: stdout empty, a `started` heartbeat `pid-1256.json` left behind. Next activation, watchdog and doctor stay quiet at that moment (J2 block 4). After I aged that record by 3 h, the watchdog, the next activation and the pre-push hook all went RED with the file and a clearing command; running the printed command made the watchdog green (J2 block 5). That message is the best-in-class moment of the audit.
5. Dirty tree: activation HEALTHY, watchdog green (nothing complains). `git clean -fdxn` on the uncommitted install lists the whole install as removable; after committing the install, `git clean -fdx` removed only the empty `src/` and activation still worked (J2 block 6).
6. Slow verify (20 s) under a 15 s kill: no payload, exit 124, stranded heartbeat (J2 block 7).
7. Doctor after every step: unchanged 1 FAIL for the F1 reason (it never reaches the heartbeat rows).

**J2 block 1** (hook entry and a payload, fresh repo; `timeout` in the entry is 15)
```
"command": "node \"$(git rev-parse --show-toplevel 2>/dev/null || pwd)/.project-os/activate.mjs\" claude", "timeout": 15
{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"PROJECT-OS v0.7.9 ACTIVE 2026-10-24T12:17:07.269Z [claude] state=HEALTHY
OPENING: read docs/project-os-status.md ...
CLOSING, ... run `echo \"set the verify command in .project-os/config.json\"`. ...
OWED RIGHT NOW:
- No status file at docs/project-os-status.md yet — run: echo \"set the verify command in .project-os/config.json\""}}
```
The agent is told to read a file that does not exist and to "run" a placeholder echo.

**J2 block 2** (timings, wall clock)
```
hook command via bash, root:         3.851 s
hook command via bash, subfolder:    3.580 s
single run after the burst:          2.076 s
node .project-os/activate.mjs direct: 1.271 s      (3-file repo; hook timeout is 15 s)
```

**J2 block 3** (9 concurrent runs, `< /dev/null`)
```
run 1..9: bytes=861 exit=0  {"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"PROJE...
9 distinct session ids -> payloads: 9, empty: 0
3 concurrent fires of ONE session id -> payloads: 1
```
The wall time of the burst was not captured (`bc` is not installed in Git Bash).

**J2 block 4** (run killed at 0.15 s, empty stdin)
```
delay=0.15 bytes_out=0
.git/project-os/heartbeat/pid-1256.json:  { "phase": "started", "at": "2026-10-24T12:18:52.029Z", "vendor": "claude", ... }
next activation payload: state=HEALTHY ... OWED RIGHT NOW: nothing — freshness is green.     (no mention of the stranded run)
watchdog: green      doctor: unchanged
```

**J2 block 5** (same record, `at` edited to 3 h earlier)
```
PROJECT-OS watchdog [manual] RED:
  - trail: 1 activation(s) started and never finished (oldest 2026-10-24T09:18:52.029Z, session pid-1256) — file .../tomas-app/.git/project-os/heartbeat/pid-1256.json — finish that session: printf '{"session_id":"pid-1256"}' | node .project-os/activate.mjs <tool>  (or delete the file if that session is gone for good)
exit=1
$ sh .git/hooks/pre-push origin nowhere < /dev/null -> same RED, exit=1
$ printf '{"session_id":"pid-1256"}' | node .project-os/activate.mjs claude ; node .project-os/watchdog.mjs --source manual
PROJECT-OS watchdog [manual] green (063befc)
```
The watchdog row carries a literal `<tool>`; the payload version of the same message has `claude` filled in.

**J2 block 6** (dirty tree and `git clean`)
```
$ git clean -fdxn          (install not yet committed)
Would remove .claude/ .gitignore .project-os/ AGENTS.md PROJECT_OS*.md notes/ src/
$ git commit -m "02 - install"; git clean -fdx
Removing src/
$ activation after clean: ACTIVE ... state=HEALTHY ; heartbeat dir intact (it lives in .git/project-os/)
```

**J2 block 7** (verify = `node -e "setTimeout(()=>{},20000)"`, vendor kill at 15 s emulated with `timeout 15`)
```
exit=124 after 23s (vendor kills at 15s); stdout bytes=0
.git/project-os/heartbeat/slow-verify-1.json: { "phase": "started", ... "vendor": "claude" }
```
`activate.mjs` runs the project's `verify` inside the hook (source lines 136 to 140). `verify` is the thing the install step tells you to set to your test command.

---

### J3 Change cycle (v0.7.9)

Run log:
1. Read PROJECT_OS_BEHAVIOR.md Part 5: **bootstrap is 19 numbered steps plus 12a, 12b, 13a, 13b, 16a, 16b: about 25 steps**; PROJECT_OS.md Part 2 lists 10 day-one artifacts. Nothing in the repo says which command writes any of this (J3 block 1).
2. Ran `scripts/freshness.mjs` copied from the spec repo with an empty manifest: RED (30). Built a manifest by script: 10 day-one artifacts classified, the status file as GENERATED, **20 further declared artifacts recorded as `exempt`** (J3 block 1). Wrote 7 minimal docs, set `verify` to `node scripts/freshness.mjs`, committed: green. Reached 12 of about 25 steps; not done: components, diagrams, viewer (declared "not optional"), the `project-os` skill, security docs, data-model, flows, Mode 3 check-in. About 5 min.
3. Changed `index.mjs` and committed with no doc change: green, "OWED RIGHT NOW: nothing" (J3 block 2). Three more code-only commits: still green.
4. Backdated commit +10 days with no journal entry: `RED (1): JOURNAL.md — LAPSED` (J3 block 3). Added a journal entry: green.
5. Deleted `docs/architecture.md`, committed and also plain-`rm`'d: `docs/architecture.md — MISSING (classified DESCRIPTIVE)`; restored: green (J3 block 4).
6. A blank line appended to JOURNAL.md after a 16-day lapse turned red to green (J3 block 5).
7. Bad input (J3 blocks 6 and 7).

**J3 block 1** (first run of the copied checker; then manifest)
```
$ node scripts/freshness.mjs        (manifest has no artifacts)
RED (30):
  - README.md — declared in PROJECT_OS.md Part 2 but UNCLASSIFIED in the manifest
  - docs/ORCHESTRATOR.md — declared in PROJECT_OS.md Part 2 but UNCLASSIFIED in the manifest
  - docs/studio/director-runbook.md — declared in ... (team-tier and generated files included)
  ... (trimmed, 30 lines)
$ node mkmanifest.cjs      -> declared 31 classified 11 exempt 20
```
A solo one-script project has to classify or exempt team-tier files (ORCHESTRATOR, studio runbook, security controls, token ledger, diagrams, viewer).

**J3 block 2** (code change, no docs)
```
$ git commit -m "06 - greet by name"   (index.mjs only)
$ node scripts/freshness.mjs         -> Project-OS freshness: green
activation payload: ... OWED RIGHT NOW: nothing — freshness is green.
$ 3 more code-only commits; node scripts/freshness.mjs -> green
.project-os/activate.mjs:143  else if (meta && meta.docsVerifiedAtCommit && head && meta.docsVerifiedAtCommit !== head) state = 'LATE';
```
`verify` (the freshness script) rewrites `meta.json` to HEAD each time it runs, and activation runs `verify` before reading `meta.json` (lines 136 to 143), so with this verify the LATE comparison can never differ.

**J3 block 3** (CALENDAR lapse, commit dated 2026-11-04, JOURNAL last touched 2026-10-24, limit 7 d)
```
RED (1):
  - JOURNAL.md — LAPSED                                 exit=1
payload: OWED RIGHT NOW:
- JOURNAL.md — LAPSED
after a journal entry + commit: Project-OS freshness: green
```
The line has no age, no limit, no action. The action is the generic sentence in the payload ("write the missing artifact").

**J3 block 4** (delete a declared file)
```
RED (1):
  - docs/architecture.md — MISSING (classified DESCRIPTIVE)        exit=1
git checkout -- docs/architecture.md  ->  Project-OS freshness: green
```

**J3 block 5** (gate satisfied by whitespace)
```
commit dated 2026-11-20, code only:   RED (1): - JOURNAL.md — LAPSED
echo "" >> JOURNAL.md ; commit:       Project-OS freshness: green
```
This is the documented ceiling ("never that it says anything true"), but it means the gate is cleared by one keystroke.

**J3 block 6** (`.project-os/config.json` set to `{ "tier": "solo", "verify": `, invalid JSON)
```
activation:  PROJECT-OS v0.7.9 ACTIVE ... state=LATE
             CLOSING, ... run `verify`. ...        OWED RIGHT NOW: nothing — freshness is green.       exit=0
watchdog:    SyntaxError: Unexpected end of JSON input
                 at file:///.../tomas-app/.project-os/watchdog.mjs:36:18          exit=1
doctor:      SyntaxError: Unexpected end of JSON input
                 at file:///.../project-os-src/scripts/doctor.mjs:40:40
freshness:   Project-OS freshness: green    (it swallows the broken file, falls back to notes/)
```
The hook, the one thing that runs every session, hides the problem and says freshness is green. The two tools that notice crash without naming the file or the fix.

**J3 block 7** (`verify` = `nonexistent-cmd --check`)
```
activation:  state=DOCS_STALE ... run `nonexistent-cmd --check`. ...  OWED RIGHT NOW: nothing — freshness is green.
watchdog:    RED: - freshness: "nonexistent-cmd --check" is red — 'nonexistent-cmd' is not recognized as an internal or external command, · operable program or batch file.
doctor:      FAIL config | verify command "nonexistent-cmd --check" exited non-zero
restored config.json from a copy -> watchdog green
```
The watchdog is the only tool that gives the cause. The payload contradicts itself.

---

### J4 Diagnosis (v0.7.9)

Run log: ran the doctor as a baseline with the manifest and checker I had wired in J3 (so only the install differs), then sabotaged twice, then restored with `init`. About 4 min including follow-ups.

**J4 block 1** (baseline, J3 artifacts in place; trimmed)
```
[ FAIL ] Does activation behave ...   vendor simulation failed: le.executeUserEntryPoint ... MODULE_NOT_FOUND
[  ok  ] Is the freshness check non-vacuous?   removing "README.md" from a scratch manifest produced a red — the check can fail, so its green means something
[  ok  ] classified / generators / config / watchdog
VERDICT: 1 FAIL, 0 warn
```
So even a fully wired adopter cannot get a green doctor: that one FAIL stays.

**J4 block 2** (hook entry removed: `.claude/settings.json` = `{}`)
```
[ FAIL ] Does activation behave ...   vendor simulation failed: le.executeUserEntryPoint ... MODULE_NOT_FOUND
(all other rows identical to J4 block 1)          VERDICT: 1 FAIL, 0 warn
```
Same output as the healthy baseline. The row that should read `.claude/settings.json` (`doctor.mjs` line 64) is never reached because the row before it crashes.

**J4 block 3** (`rm .project-os/activate.mjs`)
```
doctor:   identical to J4 block 2, VERDICT: 1 FAIL, 0 warn   (names neither the file nor init)
hook:     Error: Cannot find module '.../tomas-app/.project-os/activate.mjs'   MODULE_NOT_FOUND   hook exit=1
watchdog: RED: - install: activate.mjs missing from .../tomas-app/.project-os        exit=1
```
The watchdog names the file; no tool says "run `node <project-os>/scripts/init.mjs`".

**J4 block 4** (restore: `settings.json` set to a file with my own `permissions` and a `PreToolUse` hook, config given `owner: "tomas"`; then `init`)
```
  ✓ write .project-os/activate.mjs
  = .project-os/config.json exists, not touched
  ✓ merge SessionStart hook into .claude/settings.json
RESULT applied=2 refused=0 observed=yes     exit=0
sha256 of config.json, AGENTS.md, .gitignore: identical before and after
settings.json: my permissions and my PreToolUse hook kept; SessionStart added
doctor right after: VERDICT: 2 FAIL    (activation row + "last watchdog run (manual) was RED: install: activate.mjs missing ...")
after node .project-os/watchdog.mjs --source manual: that second FAIL clears
```
Restore is clean and non-clobbering. The doctor stays red on the stale watchdog row and does not say that running the watchdog once clears it.

---

### J5 Upgrade (v0.7.9 to v0.7.10)

Run log (3 min): read "How to update" and the 0.7.10 section. Compared the `Status:` lines (0.7.9 vs 0.7.10). Ran `init --dry-run` (6 changes), copied the three spec files from the checkout, ran `init`, ran it a second time, added the journal entry, committed.

**J5 block 1** (version compare and dry run, trimmed)
```
**Status:** Working draft · 0.7.9      (local)       **Status:** Working draft · 0.7.10     (checkout at tag)
  source: Project-OS 0.7.10 (clean checkout at tag v0.7.10)
[dry-run] would write .project-os/activate.mjs / watchdog.mjs / shim.sh
[dry-run] would update PROJECT-OS block in AGENTS.md
[dry-run] would declare merge=union for the activation ledger in .gitattributes
[dry-run] would install .git/hooks/pre-push (watchdog)
Plan: 6 change(s).
```
**J5 block 2** (apply)
```
  ✓ write .project-os/activate.mjs   ✓ write .project-os/watchdog.mjs   ✓ write .project-os/shim.sh
  = .project-os/config.json exists, not touched
  = .claude/settings.json already has the activation hook
  ✓ update PROJECT-OS block in AGENTS.md   ✓ declare merge=union ...   ✓ install .git/hooks/pre-push (watchdog)
RESULT applied=6 refused=0 observed=yes      exit=0
.gitattributes: .project-os/activation-ledger.md merge=union
```
**J5 block 3** (idempotency and untouched data)
```
sha256 before/after for .project-os/config.json, docs/*.md (except the generated status), README.md, JOURNAL.md, PROJECT_SUMMARY.md, notes/README.md: identical
second `init`:  RESULT applied=0 refused=0 observed=yes
tree hash (all non-.git files, excluding generated status/meta/ledger) before/after second run: identical
```
**J5 block 4** (doctor after; confounded by the backdated commits)
```
FAIL activation | vendor simulation failed ... MODULE_NOT_FOUND            (F1, as always)
FAIL watchdog   | commits landed more than 7 days after the last ledger row (2026-10-24, manual) ...   (my time warp)
```
Ambiguities hit, in order: (a) "Overwrite the three spec files with the 0.7.10 versions" does not say from where; I copied from my checkout of the tag. (b) "Re-vendor every adopting repo with `project-os init`" assumes a `project-os` command; there is only `node <checkout>/scripts/init.mjs`. (c) Step 3, "Open PRs that conflict on the ledger", is irrelevant for a solo repo with no PR and no hint that it can be skipped. (d) "Dry run first: list what each step would create" is addressed to an agent; for a person, `init --dry-run` covers only step 2. (e) The migration is "agent instructions", so Tomás runs it by hand or hands it to his agent without a command that does steps 1 to 4 together.

---

### J6 Another language (v0.7.10)

Run log (1.5 min): found `notesFolders` by grepping CHANGELOG (line 123: "set `notesFolders` ... before step 2") and `config.schema.json`. Created `tomas-app-es` with a hand-written `.project-os/config.json` (only `tier`, `notesPath: "notas/"`, `notesFolders` with six Spanish names), then ran `init`. Then the "re-run" variant on `tomas-app`.

**J6 block 1** (fresh repo, config written before the install)
```
  = .project-os/config.json exists, not touched
  ✓ create notas/ with its index README (the workbench — nothing under it is a source of truth)
  ✓ create 6 kind folder(s) in notas/: investigacion/, reuniones/, marketing/, diseno/, referencias/, borradores/
$ find . -type d (excluding .git):  ./notas  ./notas/borradores  ./notas/diseno  ./notas/investigacion  ./notas/marketing  ./notas/referencias  ./notas/reuniones
```
No English folder exists. The same run printed `note: no PROJECT_OS.md here — the spec ships with the plugin; activation will run, the freshness manifest is yours to write`.

**J6 block 2** (`notas/README.md`, first lines and the table)
```
# Notes
The workbench. `docs/` is the map and must be true; this is where thinking is
allowed to be wrong: explorations, references, links, drafts, notes from a conversation ...
| `investigacion/` | competitors, user signals, market notes, anything learned about the problem |
| `reuniones/` | notes from conversations, and the decisions still pending someone |
...
status: exploring        # exploring | ready-to-promote | promoted → <where> | archived
```
Folder names are Spanish and the index names them. The title, the intro, the descriptions of each folder (and each folder's README) and the note-header template stay English.

**J6 block 3** (re-run variant, `tomas-app` already had English `notes/`; set `notesPath: "notas/"` and five of six folder names)
```
  ✓ create notas/ with its index README
  ✓ create 6 kind folder(s) in notas/: investigacion/, reuniones/, marketing/, diseno/, referencias/, borradores/
$ ls -d notes/* notas/*   ->  both trees exist: notes/{README.md,design,drafts,marketing,meetings,references,research} and notas/{...}
$ node scripts/freshness.mjs -> green
```
`marketing` has no Spanish value in the config, so it keeps its default, which happens to be the same word. The old `notes/` stays with its English folders, not moved, not flagged.

---

## 3. Findings

Severity: P0 blocks the job, P1 hurts it, P2 polish. 24 rows.

| # | JTBD | Type | Severity | Steps | Expected | Actual | Evidence | Suggested improvement |
|---|---|---|---|---|---|---|---|---|
| F1 | J1, J4 | bug | **P0** | `init` in an app, then `node <src>/scripts/doctor.mjs` from the app root | Doctor green on a fresh install ("install, then the doctor green on the first try") | 4 FAIL, 1 warn out of the box; first row is a raw Node stack ending in `MODULE_NOT_FOUND`; the doctor needs `scripts/activation-test.mjs` and `project-os-manifest.json`, which only the spec repo has. Even with a manifest and checker wired by hand, one FAIL remains | J1 blocks 6, 7; J4 block 1 | Ship an adopter doctor with `init` (or `init --doctor`) that only checks the adopter's install; make the suite-based checks spec-repo only. Never print a stack trace as a check result; name the missing file |
| F2 | J4 | bug | **P0** | Set `.claude/settings.json` to `{}`; or `rm .project-os/activate.mjs`; run the doctor | A check that names the removed hook or the missing file and the command that restores it | Output identical to the healthy baseline: same single FAIL, same irrelevant stack. The hook-registration row (`doctor.mjs` line 64) is never reached. Only the watchdog names `activate.mjs`, and no tool says "re-run `init`" | J4 blocks 2, 3 | Run the install checks before and independently of the suite; each FAIL ends with the fix command (`node <project-os>/scripts/init.mjs --vendors claude`). Keep the sabotage cases as a test of the adopter doctor |
| F3 | J1 | missing | P1 | Follow README "Adopt it in your project" literally | An install command, a doctor command, current version | README says copy 3 files and ask your agent; no `init`, no doctor, no hook. Literal path yields no activation at all. Status line says `v0.6` at 0.7.9. `init` was found by grepping `*.md` for `init.mjs` (SKILL.md line 103), the doctor by `ls scripts` | J1 blocks 1, 2 | Put three lines in README: the clone, `node <src>/scripts/init.mjs --dry-run` then without flag, and the doctor. Fix the status line. State that `init` does not copy the spec files |
| F4 | J1 | bug | P1 | `node scripts/init.mjs --help` (or a typo such as `--dryrun`) | Help text, or an error for an unknown flag | Performs a real install in the current git root, here the spec clone itself (wrote `.claude/settings.json`, `AGENTS.md`, `.gitignore`, `.git/hooks/pre-push`, edited `.project-os/meta.json`); the typo variant did the same from a subfolder | J1 block 3 | Parse flags strictly: `--help` prints usage, unknown flags exit 2 before writing. Refuse to install into the Project-OS source checkout |
| F5 | J1, J2 | trust | P1 | `init` in a repo with no `.claude/` (every new repo) | A Claude Code hook, or a loud "no hook installed" | No `.claude/settings.json`, no `CLAUDE.md`; only `AGENTS.md` and a line saying "pass --vendors to force". The run still ends "Installed and OBSERVED", `RESULT ... observed=yes`, exit 0. A Claude Code user who never reads that one line has no activation and no signal | J1 block 5; J2 block 1 | Detect the tool from the environment or ask; default to installing the Claude hook when none is detected, or exit 3 ("needs a human") with the exact `--vendors` command. Reword "OBSERVED" to say what was observed (the script, not a registered hook) |
| F6 | J3 | missing | P1 | Follow the spec's bootstrap in an adopter | A checker and manifest, or a command that generates them | None ships to the adopter. `verify` defaults to a placeholder `echo` that is green; the bootstrap is about 25 steps; the agent must copy `scripts/freshness.mjs` from the spec repo's source and classify 30 declared artifacts (20 had to be marked exempt for a one-file app). The doctor's config row calls the placeholder "verify runs green" | J1 block 5; J3 block 1 | `init` should install the checker and a starter manifest with a "solo day-one" preset; make the doctor warn when `verify` is still the placeholder |
| F7 | J3 | bug | P1 | Change code, commit, touch no doc | The map reports that docs are behind the code | Verify green, payload "OWED RIGHT NOW: nothing". Staleness is the file's last commit date compared with the newest commit, so it only reddens on CALENDAR lapse (the journal, 7 days). The "LATE" state (docs verified at an older commit) cannot occur when `verify` is the freshness check, because verify rewrites `meta.json` to HEAD before the comparison. A blank line in JOURNAL.md clears a lapse | J3 blocks 2, 3, 5 | Compare the commit that last touched each DESCRIPTIVE doc with code commits under paths the doc declares (even coarse: "N code commits since architecture.md"). Read `meta.json` before running verify. Make the README's promise match what is measured |
| F8 | J3 | trust | P1 | Break `.project-os/config.json` (invalid JSON) | A message naming the file and the line | Activation exits 0 and says `state=LATE` ... `run \`verify\`` ... "freshness is green"; watchdog and doctor die with a stack trace and no file name; freshness script goes green | J3 block 6 | One shared config reader that fails with `.project-os/config.json: invalid JSON at line N. Fix it, or restore with git checkout .project-os/config.json`, surfaced in the payload as BROKEN |
| F9 | J3 | trust | P1 | Set `verify` to a command that does not exist | Red, with the cause, consistently across tools | Payload says `state=DOCS_STALE` and "OWED RIGHT NOW: nothing — freshness is green" in the same message. The doctor says "exited non-zero" with no reason. Only the watchdog prints "'nonexistent-cmd' is not recognized" | J3 block 7 | Put the verify command's last lines in the payload and the doctor row (the watchdog already does); never print "freshness is green" when verify failed |
| F10 | J2 | performance | P1 | Set `verify` to anything over 15 s (for example the test suite) and fire the hook under the vendor's 15 s timeout | Activation does not depend on the length of the project's tests | `activate.mjs` runs `verify` inside the hook. 20 s verify gives exit 124 (23 s wall), zero bytes of payload (session starts blind) and a stranded `started` heartbeat that later turns the pre-push gate red | J2 block 7 | Do not run `verify` in the SessionStart path (run the cheap freshness part only, or read the last result); cap it with its own timeout well below the vendor's and emit a payload anyway. Tell the user at install that `verify` runs at every session start |
| F11 | J3 | copy | P2 | Read any red line | The file, the reason, and what to do | `JOURNAL.md — LAPSED`, `docs/architecture.md — MISSING (classified DESCRIPTIVE)`: no days over the limit, no limit, no action. The action is only the generic closing sentence in the payload | J3 blocks 3, 4 | `JOURNAL.md — LAPSED: last entry 2026-10-24, limit 7 d, 11 d over. Add a dated entry.` |
| F12 | J2 | copy | P2 | Open a session in a freshly installed repo | A first message that says something true | "OWED RIGHT NOW: No status file at docs/project-os-status.md yet — run: echo \"set the verify command in .project-os/config.json\"" and the closing gate is that same echo | J2 block 1 | In a repo whose `verify` is still the placeholder, say "verify is not set; set it in config.json to your test command" and skip the CLOSING gate |
| F13 | J1 | trust | P2 | `init --dry-run` | A plan | The last line is `RESULT applied=10 refused=0 observed=yes`: nothing was applied or observed | J1 block 4 | Print `RESULT dry-run planned=10` |
| F14 | J1 | bug | P2 | `init` from a checkout at the tag, on Windows, v0.7.9 | `source: ... clean checkout at tag v0.7.9` | `(no tag v0.7.9 in this checkout)`. Known and fixed in 0.7.10 (CHANGELOG admits it, v0.7.10 prints the right line); noted because an adopter on 0.7.9 cannot tell whether the source is trustworthy | J1 blocks 3, 4 | Already fixed; keep the Windows run in the release test |
| F15 | J2, J3 | friction | P2 | Commit, then work normally | A clean tree after a commit | Three tracked generated files (`docs/project-os-status.md`, `.project-os/meta.json`, `.project-os/activation-ledger.md`) are rewritten by verify, activation and the watchdog, so the tree is dirty after every commit and `git commit -a` sweeps them in. `init` never says to commit the install; until it is committed `git clean -fdx` would delete it all | J2 block 6; J3 run log | Say "commit these files" at the end of `init`; consider keeping the ledger and `meta.json` out of the working tree or ignoring them, and writing status only when it changes |
| F16 | J2 | performance | P2 | Time the hook command | Well under the 15 s budget | 3.6 to 3.9 s through `bash` + `git rev-parse` + node, 1.3 s for node alone, on a 3-file repo, before any real `verify` cost | J2 block 2 | Measure and report the hook's own time in the payload; trim the double git calls |
| F17 | J2 | copy | P2 | Stranded-run watchdog message | A command I can paste | `... node .project-os/activate.mjs <tool>` has a literal placeholder and a single-quoted `printf` that works in Git Bash only (the payload version is filled in) | J2 block 5 | Fill `<tool>` with the vendor recorded in the heartbeat; offer a `node .project-os/watchdog.mjs --clear <session>` form that works in any shell |
| F18 | J4 | friction | P2 | Fix a broken install, run the doctor | Green after the fix | Doctor keeps a FAIL on the watchdog row (last ledger row was RED) and does not say that `node .project-os/watchdog.mjs --source manual` clears it | J4 block 4 | End that row with the command |
| F19 | J5 | friction | P2 | Follow CHANGELOG "How to update a project" | One sitting from one place | It worked in 3 min and is idempotent (positive), but needs five guesses: where the new spec files come from, that `project-os init` means `node <checkout>/scripts/init.mjs`, which steps to skip on a solo repo (open PRs), what "dry run first" means for a person, and no way for a person to learn that a new version exists | J5 blocks 1 to 3 | An `upgrade` mode in `init` that copies the spec files, re-vendors, and prints the journal line to paste; a `Solo? Do steps 1, 2, 4` line in each migration |
| F20 | J6 | missing | P2 | Spanish workbench | Index and folder pages in Spanish | Folder names and index table rows follow `notesFolders`; the title, intro, per-folder descriptions, each folder README and the note header template stay English | J6 block 2 | Ship a small `es` template set selected by `"lang": "es"`, or tell the user in the CHANGELOG that only folder names are localised |
| F21 | J6 | friction | P2 | Rename `notesPath` after the workbench exists | A warning and a move hint | `init` creates `notas/` and silently leaves `notes/` with its English folders next to it | J6 block 3 | Detect a populated old workbench and print `notes/ still exists with N files; move them to notas/ and delete notes/` |
| F22 | J6 | missing | P2 | Hand-write a config before install | Know the keys | The config key names (`notesPath`, `notesFolders`, its six keys) are only in `config.schema.json` and CHANGELOG line 123; `init` writes a config that does not list them | J6 run log | Have `init` write the full defaults including `notesFolders` so a user edits values rather than discovers keys |
| F23 | J1, J3 | friction | P2 | `git add -A` on Windows after install | No noise | Every add prints `LF will be replaced by CRLF` for every generated file (autocrlf on this machine); `.gitattributes` only appears from 0.7.10 and only carries the ledger line | J2 block 6 (stderr) | Add `* text=auto eol=lf` for the installed files in `.gitattributes` |
| F24 | J2 | trust | P2 | Kill a run mid-way, check the tools at once | Some signal | Nothing (activation, watchdog, doctor) reports the stranded record until it is older than the watchdog's age rule (I aged it 3 h to see it). That window is not documented in README or install output | J2 blocks 4, 5 | State the age rule in the install output and the watchdog line ("stranded runs are reported after N min") |

Counts: **P0: 2 (F1, F2). P1: 8 (F3 to F10). P2: 14 (F11 to F24).**

What worked, for balance: concurrency claims hold (9 sessions, 9 payloads; 1 payload for 3 fires of one session); the stranded-record message with file, cause and command is excellent and the printed command clears it; `git clean -fdx` does not kill the trail; the install is idempotent and never overwrote my config, my foreign hooks or my docs; the v0.7.9 to v0.7.10 migration took 3 minutes; Spanish folder names work.

---

## 4. What I did not reach, and why

- **A real Claude Code session.** Cannot open one here. Whether Claude Code registers and runs the hook, and whether the 15 s timeout kills a slow verify exactly like `timeout 15`, was emulated only. Nothing is proven about the payload reaching a model.
- **Node 22.** The machine has Node 25.2.1.
- **The weekly scheduled watchdog.** The install output asks to "schedule it weekly (activation/templates/schedule.md)". That is an OS-level scheduled task; I stopped at that step as instructed and did not register one.
- **A real `git push`** through the pre-push gate (no remote allowed). I ran `.git/hooks/pre-push` directly: it exits 1 with the same RED text.
- **Real-time behaviour of time-based rules.** The 7-day lapse used backdated commits, which also produced confounded watchdog reds; I could not observe the stranded-record age threshold except by editing the record's timestamp. Whether the watchdog notices a missing hook inside minutes is inconclusive (a clean-room test in `tomas-app-es` stayed green after two commits without the hook; the grace window is undocumented).
- **Bootstrap steps 12a/12b, 13, 15, 16, 16a, 16b, 17 to 19** (components, diagrams, the viewer, the `project-os` skill file, security docs, team module, Mode 3 check-in). The 20-minute cap was not the limit (I stopped after about 5 min because the minimal path was green); I did not build the viewer or the skill file. How long the full 25 steps take with an agent is unmeasured.
- **A multi-version upgrade** (for example 0.7.5 to 0.7.10 through five migration sections) and the agent's session-start version check, which needs the network.
- **PowerShell / cmd** execution of the hook command (it uses `$(...)` and `||`), codex and gemini vendors, umbrella folders, team tier.
- **Wall time of the 9-run burst** (no `bc` in Git Bash).

---

## 5. Tomás's verdict

"I came in because I'm tired of every session starting blind, and the idea is exactly right: a hook that tells the agent what it owes before it types a word. The part that works, works really well. Nine sessions at once, a session killed mid-way, a `git clean -fdx`, a three-hour-old dead run, and the thing told me the file, the cause and the command, and the command worked. The upgrade took me three minutes and never touched my config. I'd have paid for that.

But the first ten minutes cost me my trust. The README doesn't have an install command. I typed `--help` like a normal person and it installed itself into the repo I was reading. The installer said 'Installed and OBSERVED' and there was no Claude hook, because my brand-new repo doesn't have a `.claude` folder yet. The doctor, the one command that is supposed to tell me what's broken, was red on a perfect install with a stack trace, and when I broke the install on purpose, it said the exact same thing as when it was fine. And the thing that sold me, 'the map never silently rots', I changed the code, touched no doc, and it told me 'nothing owed'. I can clear the journal gate with a blank line. That's a smoke detector without a battery.

Would I keep using it? On this repo, yes, because the hook and the watchdog are worth it and I now know the traps (add `--vendors claude`, ignore the doctor, wire my own `verify`). Would I pay? Not today. I'd pay when the doctor is real and when 'docs are behind the code' means something measurable. Would I recommend it? To a friend who reads source code for fun, yes; to anyone who reads a README once, not yet.

The three things I'd ask for first:
1. An adopter doctor that works, shows green on a good install, goes red with the file and the fix command when I remove the hook or delete `activate.mjs`, and never prints a stack trace.
2. A real README install path (three lines), with `--help` that prints help, unknown flags that stop, and an installer that either wires Claude Code or says in capital letters that it did not.
3. A staleness signal tied to the code: tell me when `architecture.md` is N commits behind the files it describes, keep `verify` out of the 15-second session-start path, and ship the freshness checker with the install so I'm not copying a script out of your repo."
