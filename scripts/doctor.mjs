#!/usr/bin/env node
// Project-OS doctor — verifies that the INSTALLATION actually works.
//
// Why this exists, and it is not hypothetical: twice in two days we learned that
// an installed thing is not a working thing. A product measured 4 of 10 sessions
// opening blind while its skill sat installed and healthy. This repo wrote an
// injector, committed it, and never registered it — present, and never once
// called. Presence is not registration; registration is not firing; and green is
// not evidence unless the check could have gone red.
//
// Design rule: this must be able to FAIL on an install that merely looks healthy.
// If it cannot, it is decoration. scripts/doctor-sabotage.mjs breaks each check
// deliberately and confirms each one goes red.
//
// Usage: node scripts/doctor.mjs [--json]
// Exit:  0 = no failures · 1 = at least one FAIL

import { execSync } from 'node:child_process';
import { readFileSync, existsSync, writeFileSync, mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, resolve, dirname, parse, basename } from 'node:path';
import { heartbeatState, clearHint } from '../activation/heartbeat.mjs';

const JSON_OUT = process.argv.includes('--json');
const ROOT = execSync('git rev-parse --show-toplevel', { encoding: 'utf8' }).trim();
const sh = (cmd, opts = {}) => execSync(cmd, { cwd: ROOT, encoding: 'utf8', stdio: 'pipe', ...opts }).trim();
const quiet = (cmd, opts) => {
  try { return { ok: true, out: sh(cmd, opts) }; }
  catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || '') }; }
};

const results = [];
const check = (id, title, fn) => {
  let r;
  try { r = fn(); } catch (e) { r = { state: 'FAIL', detail: `check threw: ${e.message}` }; }
  results.push({ id, title, ...r });
};

const cfgPath = join(ROOT, '.project-os/config.json');
const cfg = existsSync(cfgPath) ? JSON.parse(readFileSync(cfgPath, 'utf8')) : null;
const manifestPath = join(ROOT, 'project-os-manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;

// -------------------------------------------------------------- 1. activation
// Presence is not registration, registration is not firing, and firing is not
// being read. No vendor exposes "is my hook registered?", so this check does the
// two things that ARE observable: run the shim exactly as each vendor would and
// parse its output against the shared contract, then read the heartbeat trail.
check('activation', 'Does activation behave as every vendor expects, and has it been firing?', () => {
  // --fast: the 9-process concurrency burst is a release gate, not something to
  // re-run on every doctor visit (the sabotage suite alone runs the doctor 11x).
  const suite = quiet('node scripts/activation-test.mjs --fast');
  if (!suite.ok) {
    const fails = suite.out.split('\n').filter((l) => l.includes('[ FAIL ]')).map((l) => l.replace(/.*\]\s*/, ''));
    return { state: 'FAIL', detail: `vendor simulation failed: ${fails.join(' · ') || suite.out.slice(-200)}` };
  }
  // The real trail, through the shared helper. Through 0.7.7 this read the
  // pre-0.7.4 single heartbeat.json, so the doctor reported a weeks-old record
  // as "last real heartbeat" while the per-session directory held the truth.
  const { latest: hb, stranded } = heartbeatState(ROOT);
  if (stranded.length) return { state: 'FAIL', detail: `${stranded.length} activation(s) started and never finished — ${clearHint(stranded[stranded.length - 1])}` };
  if (!hb) return { state: 'WARN', detail: 'shim behaves correctly for claude/codex/gemini (simulated), but no heartbeat exists on this machine — activation has never fired here for real. Expected on a spec repo nobody works in; a defect on a product repo.' };
  if (hb.state === 'BROKEN_ACTIVATION') return { state: 'FAIL', detail: `last activation reported BROKEN_ACTIVATION at ${hb.at}: a commit landed with no session heartbeat — a hook is unregistered, untrusted or dead on some machine` };
  const wired = ['.claude/settings.json', '.codex/hooks.json', '.gemini/settings.json'].filter((f) => existsSync(join(ROOT, f)) && /SessionStart/.test(readFileSync(join(ROOT, f), 'utf8')));
  return { state: 'PASS', detail: `simulated claude/codex/gemini all pass; last real heartbeat ${hb.at} [${hb.vendor}] state=${hb.state}${wired.length ? `; repo-level wiring present for: ${wired.join(', ')}` : '; no repo-level vendor config here (activation ships via the plugin)'}` };
});

// ------------------------------------------------------- 2. freshness sabotage
// An unproven green is not evidence. Prove the check can fail, in a scratch copy.
check('non-vacuous', 'Is the freshness check non-vacuous?', () => {
  if (!manifest) return { state: 'FAIL', detail: 'no project-os-manifest.json to sabotage' };
  const scratch = mkdtempSync(join(tmpdir(), 'po-doctor-'));
  try {
    // Copy the tree without history, then make it a real repo: freshness.mjs
    // reads git dates, and a scratch with no .git would fail for the wrong
    // reason — which would look like a passing sabotage and prove nothing.
    cpSync(ROOT, scratch, {
      recursive: true,
      filter: (s) => !/[\\/]\.git[\\/]|[\\/]\.git$|node_modules/.test(s),
    });
    const git = 'git -c user.email=doctor@local -c user.name=doctor';
    quiet(`${git} init -q && ${git} add -A && ${git} commit -q -m sabotage-scratch`, { cwd: scratch });
    const mPath = join(scratch, 'project-os-manifest.json');
    const m = JSON.parse(readFileSync(mPath, 'utf8'));
    const victim = m.artifacts.find((a) => a.class === 'DESCRIPTIVE' || a.class === 'DEBT');
    if (!victim) return { state: 'FAIL', detail: 'manifest has no removable entry to sabotage with' };
    m.artifacts = m.artifacts.filter((a) => a.path !== victim.path);
    writeFileSync(mPath, JSON.stringify(m, null, 2));
    const r = quiet(`node "${join(scratch, 'scripts/freshness.mjs')}" --check`, { cwd: scratch });
    const wentRed = !r.ok && /UNCLASSIFIED/i.test(r.out);
    return wentRed
      ? { state: 'PASS', detail: `removing "${victim.path}" from a scratch manifest produced a red — the check can fail, so its green means something` }
      : { state: 'FAIL', detail: `removing "${victim.path}" did NOT produce an UNCLASSIFIED red. A check that cannot fail is decoration. Output: ${r.out.slice(0, 180)}` };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

// ------------------------------------------------ 3. every artifact classified
check('classified', 'Is every artifact classified, and no debt past due?', () => {
  const r = quiet('node scripts/freshness.mjs --check');
  if (r.ok) return { state: 'PASS', detail: 'freshness green: every declared artifact classified, nothing lapsed, no expired debt' };
  const reds = r.out.split('\n').filter((l) => l.trim().startsWith('- ')).map((l) => l.trim().slice(2));
  return { state: 'FAIL', detail: `freshness red (${reds.length}): ${reds.slice(0, 4).join(' · ')}${reds.length > 4 ? ' …' : ''}` };
});

// ------------------------------------------------------------ 4. generator alive
// "A generated artifact is only as alive as its generator" — from a real
// dead-scheduler incident: the file looked fine, nothing had regenerated it.
check('generators', 'Is every generator actually alive?', () => {
  if (!manifest) return { state: 'FAIL', detail: 'no manifest' };
  const gens = manifest.artifacts.filter((a) => a.class === 'GENERATED');
  if (!gens.length) return { state: 'SKIP', detail: 'no GENERATED artifacts declared' };
  const problems = [];
  for (const g of gens) {
    if (!existsSync(join(ROOT, g.emitter))) { problems.push(`${g.path}: emitter ${g.emitter} missing`); continue; }
    if (!existsSync(join(ROOT, g.path))) { problems.push(`${g.path}: declared GENERATED but never emitted`); continue; }
    const lastGen = quiet(`git log -1 --format=%h -- "${g.path}"`).out;
    if (!lastGen) continue;
    const behind = Number(quiet(`git rev-list --count ${lastGen}..HEAD`).out || 0);
    if (behind > 20) problems.push(`${g.path}: last emitted at ${lastGen}, ${behind} commits behind HEAD — the generator may be dead`);
  }
  return problems.length
    ? { state: 'FAIL', detail: problems.join(' · ') }
    : { state: 'PASS', detail: `${gens.length} generated artifact(s); each emitter present and its output current` };
});

// --------------------------------------------------- 5. config matches reality
check('config', 'Does the config match reality?', () => {
  if (!cfg) return { state: 'FAIL', detail: 'no .project-os/config.json — nothing is parameterized' };
  const problems = [];
  if (!cfg.verify) problems.push('no verify command configured');
  else if (!quiet(cfg.verify).ok) problems.push(`verify command "${cfg.verify}" exited non-zero`);
  if (cfg.repo) {
    // Only compare when the lookup SUCCEEDED. Reading a failed command's output
    // as data turns "there is no remote" into "the remote is wrong" — which is
    // how this check first produced a false red on a clean clone.
    const r = quiet('git remote get-url origin');
    const name = cfg.repo.split('/')[1];
    if (r.ok && r.out && name && !r.out.toLowerCase().includes(name.toLowerCase())) {
      problems.push(`config repo "${cfg.repo}" does not match origin "${r.out}"`);
    }
  }
  if (cfg.tracker === 'github' && !quiet('gh auth status').ok) {
    problems.push('tracker is github but gh is not authenticated — the handoff queue would fail at the moment it is needed');
  }
  if (cfg.tier && cfg.tier !== 'solo' && (!cfg.lanes || !cfg.lanes.length)) {
    problems.push(`tier is ${cfg.tier} but no lanes are declared`);
  }
  if (cfg.tier === 'solo' && existsSync(join(ROOT, cfg.docsPath || 'docs/', 'ORCHESTRATOR.md'))) {
    problems.push('tier is solo but a team board exists — one of the two is wrong');
  }
  // Worktrees have a declared home, and a stray is visible. Worktrees are the
  // branch-per-worker model of Part 7, so agents create them constantly, and
  // where they land is whatever the command defaulted to — a sibling of the
  // repo, which for a repo near the top of a disk is the disk's root. The
  // convention is the project's (`worktreesPath`); the doctor only says when
  // reality left it. Read every time the doctor runs, because worktrees are
  // created long after install, which is why this is not an `init` check.
  const norm = (p) => { const r = resolve(p).split('\\').join('/').replace(/\/+$/, ''); return process.platform === 'win32' ? r.toLowerCase() : r; };
  const wts = (quiet('git worktree list --porcelain').out || '').split('\n').filter((l) => l.startsWith('worktree ')).map((l) => l.slice(9).trim());
  const linked = wts.slice(1);
  const warns = [];
  if (cfg.worktreesPath) {
    const main = wts[0] || ROOT;
    const raw = String(cfg.worktreesPath).split('{repo}').join(basename(main)).replace(/^~(?=$|[\\/])/, homedir());
    const home = norm(resolve(main, raw));
    const stray = linked.filter((w) => norm(w) !== home && !norm(w).startsWith(home + '/'));
    if (stray.length) problems.push(`worktreesPath is ${home} but ${stray.length} worktree(s) live elsewhere: ${stray.join(', ')}`);
  } else {
    const atRoot = linked.filter((w) => dirname(resolve(w)) === parse(resolve(w)).root);
    if (atRoot.length) warns.push(`${atRoot.length} worktree(s) sit directly at a filesystem root (${atRoot.join(', ')}) and no worktreesPath is declared — declare where worktrees belong`);
  }
  if (problems.length) return { state: 'FAIL', detail: [...problems, ...warns].join(' · ') };
  if (warns.length) return { state: 'WARN', detail: warns.join(' · ') };
  return { state: 'PASS', detail: `tier=${cfg.tier} · verify runs green · repo and tracker resolve${linked.length ? ` · ${linked.length} worktree(s)${cfg.worktreesPath ? ', all under worktreesPath' : ''}` : ''}` };
});

// -------------------------------------------------------------- 6. umbrella
// A folder of repos is where sessions open, and it is not a git repo, so a
// per-repo activation exits silently there. Measured on a real three-repo
// umbrella: every member installed correctly, activation had fired zero times.
check('umbrella', 'If this is an umbrella, does it dispatch to its members?', () => {
  const decl = join(ROOT, '.project-os/umbrella.json');
  const dispatcher = join(ROOT, '.project-os/activate.mjs');
  
  if (!existsSync(decl)) return { state: 'SKIP', detail: 'no .project-os/umbrella.json — this is a single repo, not an umbrella' };
  if (!existsSync(dispatcher)) return { state: 'FAIL', detail: 'umbrella.json declares members but .project-os/activate.mjs is missing — nothing would dispatch' };
  const members = (JSON.parse(readFileSync(decl, 'utf8')).members || []).map((m) => (typeof m === 'string' ? { name: m, path: m } : m));
  const missing = members.filter((m) => !existsSync(join(ROOT, m.path, '.project-os/config.json')));
  const r = quiet(`node "${dispatcher}" doctor`);
  const head = (() => { try { return JSON.parse(r.out.trim()).hookSpecificOutput.additionalContext.split('\n')[0]; } catch { return ''; } })();
  if (!/umbrella=/.test(head)) return { state: 'FAIL', detail: `the dispatcher produced no umbrella payload: ${head || r.out.slice(0, 120)}` };
  if (missing.length) return { state: 'FAIL', detail: `declared but not installed: ${missing.map((m) => m.name || m.path).join(', ')} — run project-os init in each` };
  return { state: 'PASS', detail: `${members.length} member(s) declared and installed; dispatcher emits: ${head}` };
});

// ------------------------------------------------------------- 7. the watchdog
// The out-of-band witness must itself be witnessed. Commit-relative, never
// wall-clock: a quiet repo with an old ledger is fine; commits with no ledger
// row behind them mean the watchdog stopped — the one failure nothing else sees.
check('watchdog', 'Is the out-of-band watchdog alive?', () => {
  const ledger = join(ROOT, '.project-os/activation-ledger.md');
  if (!existsSync(join(ROOT, 'activation/watchdog.mjs')) && !existsSync(join(ROOT, '.project-os/watchdog.mjs'))) return { state: 'FAIL', detail: 'no watchdog installed — nothing runs when nobody is working, so a stopped heartbeat can never be noticed' };
  if (!existsSync(ledger)) return { state: 'WARN', detail: 'watchdog present but has never run (no activation ledger). Install the pre-push hook and a scheduled run (activation/templates/schedule.md).' };
  const rows = readFileSync(ledger, 'utf8').split('\n').filter((l) => /^\| \d{4}-/.test(l));
  if (!rows.length) return { state: 'WARN', detail: 'ledger exists but holds no rows yet' };
  // newest by timestamp, never the last line: the ledger is merge=union, and a union merge leaves rows in arbitrary order
  const parsed = rows.map((l) => l.split('|').map((s) => s.trim()));
  const last = parsed.reduce((m, r) => ((Date.parse(r[1]) || 0) > (Date.parse(m[1]) || 0) ? r : m), parsed[0]);
  const lastAt = Date.parse(last[1]);
  const headTime = Date.parse(quiet('git log -1 --format=%cI HEAD').out || 0);
  if (headTime > lastAt + 7 * 86400e3) return { state: 'FAIL', detail: `commits landed more than 7 days after the last ledger row (${last[1].slice(0, 10)}, ${last[2]}) — no row was written here or merged into this branch in that time; the merger writes the row that lands on main: node .project-os/watchdog.mjs --source merge --commit after merging (the /handoffs skill does it); solo, run the watchdog once and commit its row; the scheduled run (activation/templates/schedule.md) writes one weekly` };
  if (last[4] === 'RED') return { state: 'FAIL', detail: `last watchdog run (${last[2]}, ${last[1].slice(0, 10)}) was RED: ${last[5]}` };
  return { state: 'PASS', detail: `last run ${last[1].slice(0, 16)} via ${last[2]} at ${last[3]}: ${last[4]}; ${rows.length} row(s) in the ledger` };
});

// ------------------------------------------------------------------ 7. honesty
const CANNOT_SEE = [
  'Whether any documented sentence is TRUE. Every check here verifies structure, presence and freshness — never correctness.',
  'Whether an injection actually reached a model. The shim is run and its output measured; that an agent then read it is unobservable from here.',
  'The concurrency burst: the doctor runs the activation suite with --fast, so the nine-session race is proven at release time and not on every visit.',
  'Whether Claude Code or Gemini REGISTERED the hook: neither exposes an API for it, so only their config file, the shim and the heartbeat trail are observable here. Codex DOES expose it (codex app-server -> hooks/list -> trustStatus) and this doctor does not probe it yet. Codex trust hashes the hooks.json ENTRY (command, timeout, matcher, path), not the shim bytes: changing activate.mjs does not invalidate trust, changing the entry does.',
  'Whether a CHANGELOG migration works. Nothing executes an upgrade against a real older repo, so every migration step stays a claim until an adopter runs it.',
  'Anything about build caches. This runs as a plain script with no cache; a port into a caching build system must re-verify the inputs-as-a-set trap itself.',
  'Whether the spec is any good. Adoption experience arrives as a message, never as a file date.',
];

const fails = results.filter((r) => r.state === 'FAIL');
const warns = results.filter((r) => r.state === 'WARN');

if (JSON_OUT) {
  console.log(JSON.stringify({ ok: fails.length === 0, checks: results, cannotSee: CANNOT_SEE }, null, 2));
} else {
  const glyph = { PASS: '  ok  ', FAIL: ' FAIL ', WARN: ' warn ', SKIP: ' skip ' };
  console.log('\nProject-OS doctor — is this installation actually working?\n');
  for (const r of results) console.log(`[${glyph[r.state]}] ${r.title}\n           ${r.detail}\n`);
  console.log('What this doctor CANNOT see:');
  for (const c of CANNOT_SEE) console.log(`  - ${c}`);
  console.log('');
  console.log(fails.length ? `VERDICT: ${fails.length} FAIL, ${warns.length} warn` : `VERDICT: healthy${warns.length ? ` (${warns.length} warn)` : ''}`);
}
process.exit(fails.length ? 1 : 0);
