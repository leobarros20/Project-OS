---
date: 2026-10-24
topic: the 13 qa-icp issues of QA ICP round 1, ready to create (this session may not write to GitHub)
status: ready-to-promote
---

# qa-icp issues, round 1 — drafts

Creating issues on GitHub was denied in the lead's session (external-system write), so the P0 and P1 findings of `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md` wait here as drafts. Labels `qa-icp`, `P0` and `P1` already exist on the repo. Each block below is one issue: title, labels, body. Once created, set `status: promoted → issues #…` above and delete nothing.

## 1. [P0] Doctor is unusable in an adopter repo: not installed, needs spec-repo files, raw stack trace, blind to sabotage

- labels: `qa-icp`, `P0`

**Severity:** P0 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F1, F2; UX #9 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J1, J4).

**Problem.** Activation tells the adopter "Run the doctor" (UNVERIFIED, DEGRADED_PREVIOUS), but `init` does not install the doctor and `scripts/doctor.mjs` depends on files only the spec repo has (`scripts/activation-test.mjs`, `scripts/freshness.mjs`, `project-os-manifest.json`). Run by absolute path from a freshly initialised, committed, correct repo: 4 FAIL, 1 warn, exit 1; the first detail is a raw Node `MODULE_NOT_FOUND` stack fragment; another reads `freshness red (0):`. Removing the hook entry from `.claude/settings.json` or deleting `.project-os/activate.mjs` produces the same output as the healthy baseline, so the doctor cannot see either sabotage in an adopter.

**Expected.** A doctor that runs in an adopter repo, is green on a correct install, goes red naming the removed hook or the missing file and the command that restores it, and never prints a stack trace.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 2. [P0] README still describes the 0.6 copy model: no install or doctor command, footer says v0.6

- labels: `qa-icp`, `P0`

**Severity:** P0 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F3; UX #1, #2, #24 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J1).

**Problem.** The README's only install path is "copy the three spec files and tell your agent to bootstrap" (lines 72-78). The shipped product installs through `node <project-os>/scripts/init.mjs`, wires a SessionStart hook, vendors a `.project-os/` runtime and proves an observed activation; none of that is on the page, nor the doctor, tiers or the watchdog. The footer reads "working draft v0.6" at 0.7.x. The persona found `init` only by grepping the markdown files for `init.mjs` (the skill file), and the doctor by listing `scripts/`. Following the README literally yields no activation at all.

**Expected.** Three runnable lines under "Adopt it in your project" (clone or plugin, `init`, doctor), a current status footer, and a short "Needs / Not for" block (git, Node, which agents fire hooks).

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 3. [P1] init runs a real install on --help and on any unknown flag; dry-run ends with observed=yes

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F4, F13; UX #4, #5 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J1).

**Problem.** Unknown flags are ignored, so `node scripts/init.mjs --help` and a typo such as `--dryrun` perform a real install in the current git root, with no prompt. In the audit that root was the Project-OS clone the persona was reading, which received `.claude/settings.json`, `AGENTS.md`, `.gitignore` lines and a pre-push hook. A dry run ends with `RESULT applied=N refused=0 observed=yes` although nothing was applied or observed, and the skill documents that line as the one a wrapper keys on.

**Expected.** Strict flag parsing: `--help` prints usage, an unknown flag stops with the usage line; dry-run prints `RESULT dry-run planned=N`; optionally a one-step confirmation on a TTY.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 4. [P1] A repo without .claude/ gets no Claude Code hook, only AGENTS.md, yet init ends "Installed and OBSERVED"

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F5; UX #6 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J1, J2).

**Problem.** In a new repo (no `.claude/`, no `CLAUDE.md`) `init` wires no hook, prints one line ("no vendor config dirs found ...; pass --vendors to force") and writes only `AGENTS.md`. The self-test calls `activate.mjs` directly, so the closing "Installed and OBSERVED", `observed=yes`, exit 0 proves the shim works, not that Claude Code will fire it. For the ICP (Claude Code is the main agent) the install ends green and the first session starts blind. Whether Claude Code reads `AGENTS.md` without an import is unverified.

**Expected.** When no vendor dir exists, either ask which agent to wire or end with a visible "NO HOOK INSTALLED for <vendor>: run `init --vendors claude`" and exit 3 (applied with refusals), never a plain OBSERVED.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 5. [P1] A fresh install reports green on an empty state: placeholder verify, no freshness checker shipped, code changes without doc updates stay green

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F6, F7, F12; UX #15 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J2, J3).

**Problem.** `init` writes `verify: echo "set the verify command ..."`, which always exits 0, so the first session reports `state=HEALTHY`, tells the agent to run that echo as its closing gate and points at a status file nothing installed can produce. No freshness checker ships to the adopter: the persona had to copy `scripts/freshness.mjs` out of the spec repo and classify about 30 declared artifacts (20 exempted for a one-file app). With the checker wired, a code change committed with no doc update is still green ("OWED: nothing"), because staleness is commit-date relative; the LATE state cannot occur when `verify` is the freshness check (it rewrites `meta.json` to HEAD first); a blank line in `JOURNAL.md` clears a lapse.

**Expected.** Ship the freshness checker with the install; make the placeholder verify report UNVERIFIED (or a dedicated NOT_CONFIGURED), never HEALTHY; a staleness signal tied to the code (an artifact N commits behind the files it describes).

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 6. [P1] Bad config or verify produce contradictory payloads and stack traces

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F8, F9 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J3).

**Problem.** Invalid JSON in `.project-os/config.json`: activation exits 0 with `state=LATE` and "freshness is green"; the watchdog and the doctor die with a stack trace that names no file; the freshness script goes green. A `verify` command that does not exist: the payload says `state=DOCS_STALE` and "OWED RIGHT NOW: nothing - freshness is green" in the same message; the doctor says "exited non-zero" with no reason; only the watchdog prints the shell's "not recognized" line.

**Expected.** One shared config reader that fails with `.project-os/config.json: invalid JSON at line N` across all tools; the verify command's last lines in the payload and the doctor; a payload whose state and owed list cannot contradict each other.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 7. [P1] verify runs inside the 15 s session-start hook: a slow verify means no payload and a stranded heartbeat

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F10, F16 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J2).

**Problem.** `activate.mjs` runs the project's `verify` inside the hook. A 20 s verify under the vendor's 15 s timeout gives exit 124 (23 s wall), zero bytes of payload (the session starts blind) and a stranded `started` heartbeat that later turns the pre-push gate red. The hook's own cost is 3.6 to 3.9 s on a three-file repo before any verify work.

**Expected.** Keep verify out of the session-start path (read the last verified result and its HEAD; run verify at close and in the watchdog), or cap it with a budget that degrades to LATE with a reason instead of silence.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 8. [P1] Doctor output names expectations, not reasons; one cause counts as three FAILs; no fix command per row

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F18; UX #10, #11 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J4).

**Problem.** Check 1 fails with the name of each expectation ("claude: exactly one parseable payload with sentinel, exit 0, within budget") and strips the suite's reason one line below (the regex in doctor.mjs drops it), so a known expired debt and a machine-load timing budget read the same. One cause (an expired debt) drives three of four FAILs and `VERDICT: 4 FAIL` gives no sense that one fix clears them. PASS and FAIL lines weigh the same, no FAIL names the command that fixes it (the watchdog row does not say that `--source manual` clears a RED last row), and the verdict is the last line after seven long "CANNOT see" bullets.

**Expected.** Each FAIL carries the suite's reason and one fix command; group FAILs by cause; verdict first, then detail, then the cannot-see list.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 9. [P1] Activation payload: boilerplate before the variable part, owed list truncated first, unreadable for a human, no rule to tell the user on DOCS_STALE

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** UX #12, #13, #14 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J2).

**Problem.** After the sentinel the payload carries about 520 characters of identical OPENING and CLOSING text before the variable part (detail and OWED list), and the 9000-character cap truncates from the tail, so the owed list is the first thing lost when it grows; the agent pays for the static text 10 to 20 times a day. Run by hand it is one line of JSON with `\n` escapes. The static block requires the agent to speak only when activation did NOT fire; on DOCS_STALE nothing tells it to tell the user in one line. Eight state names carry no legend; the OWED row has an opaque ticket id and no why or next step.

**Expected.** Variable part first (state, detail, owed), static text last and short; a `--text` form for humans; a one-line "tell the user" rule for any non-HEALTHY state; a why and a next step per owed row.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 10. [P1] Error copy: freshness red lacks the why and the exit; watchdog seven-day sentence packs three tiers; init "Next" line cites checkout-relative paths

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F11, F17; UX #7, #18, #19, #21 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J2, J3).

**Problem.** Freshness red is one line that names the file and not why it is owed, what ends it or where the detail lives (the generated status file has a Why column). The watchdog seven-day rule is a ~400-character sentence with three remedies for three tiers, the solo user's in the middle, and a mangled join (`is red - RED (1): · - ...`); on a blocked pre-push this is all the user sees. `init` ends with three steps in one sentence and paths relative to the Project-OS checkout (`activation/templates/schedule.md`, `activation/templates/pre-push`), not the adopter repo; the same sentence prints on a second run even when verify is set. The stranded-run hint has a literal `<tool>` placeholder and a printf that works only in Git Bash.

**Expected.** Each red names the file, the reason, the limit and the action; the watchdog prints the remedy for the configured tier only; init ends with the next step that matters ("open a session and see it fire") and adopter-relative paths.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 11. [P1] One action has four names and no runnable entry point

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F3, F19; UX #20 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J1, J5).

**Problem.** `project-os init` (CHANGELOG, pre-push comment, umbrella NOT_ACTIVATED text), `/project-os init` (the skill), `node <project-os>/scripts/init.mjs` (the only runnable form) and "re-vendor" name the same action; there is no `project-os` executable (no `package.json`), so the most repeated instruction cannot be pasted into a terminal. "Run the doctor" has the same gap.

**Expected.** One entry point (`npx project-os init|doctor|status|upgrade`, or a plugin command) and every message printing a copy-pasteable command.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 12. [P1] CHANGELOG "How to update" assumes the copy model; init installs have no local spec; two version numbers coexist

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F19; UX #22, #23 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J5).

**Problem.** Step 1 reads the version from the project's local `PROJECT_OS.md` Status line and every migration starts "Overwrite the three spec files", but an init install has no local spec. Nothing says how to fetch the newer checkout or plugin, which steps a solo repo skips, or what "dry run first" means for a person. The only version markers in an adopter are the AGENTS.md block header and a constant in `.project-os/activate.mjs`, and they disagreed in the audit (v0.7.12 vs v0.7.14). Each entry opens with a long narrative before the three-line migration. The upgrade itself worked in 3 minutes and was idempotent.

**Expected.** A how-to for init installs (version from `.project-os/`, fetch, re-run init), an `Impact:` and `Run:` first line per version, one version marker.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

## 13. [P1] The project-os skill is written for the spec repo; the adopter's install section is last and no subcommands exist

- labels: `qa-icp`, `P1`

**Severity:** P1 · **Source:** QA ICP audit, round 1 (2026-10-24), persona Tomás (solo founder building with Claude Code).
**Rows:** real use F3; UX #24 — reports in `docs/qa/audits/2026-10-24-icp-real-use.md` and `docs/qa/audits/2026-10-24-ux-uxpeak.md`; persona and jobs in `docs/qa/icp.md` (JTBD J1, J4).

**Problem.** The skill's description and title are about sessions on the spec repo itself (freshness, manifest, "never push without the owner saying so"); the adopter-facing `/project-os init` section is last, after "What this process cannot do", and the frontmatter does not mention install. The four things a user returns for (install, diagnose, read state, upgrade) are four invocations in four places. Whether an adopter sees the skill at all is unverified (`plugin.json` declares no skills path).

**Expected.** An adopter-facing skill (or plugin commands) with `init`, `doctor`, `status`, `upgrade`; the spec-repo ritual moves to a maintainer-only file.

This round fixes nothing; the finding feeds the roadmap. P2 findings stay in the reports.

