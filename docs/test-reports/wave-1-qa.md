# Test report: wave 1 (v0.1, v0.2, v0.3 parts, figures, Italian docs)  (21/12/2026)

Run by the Tester in WSL (`~/via-libera`, node 22) on commit `1f65585` **plus the uncommitted working tree** (56 files: review round 1 to 3 fixes in `src/app`, `src/ui`, `src/i18n`, `src/store/backup.ts`, `tools/build-content.mjs`, content and tests). `src/model` and `tests/calibration` are the same as the commit, so the gate numbers hold for `1f65585`. The screen results do not: they hold only for the working tree.

## Verdict
- **v0.2.0: NO-GO for the tag today.** The engine passes every gate that exists. Two things are missing: the quota audit owed before v0.2 (D-02, SME veto S-03) and a PO sign-off. Both are small.
- **v0.3.0: NO-GO.** The round-3 blockers I could re-test are fixed in the working tree, but the fixes are not committed, the UI tests do not run, and v0.3 is only partly built.
- No tag was made.
- Tester veto: no open S1 in the working tree. Open blockers: 5 (table below).

## What is done

| Part | State | Evidence |
|---|---|---|
| **v0.1 Port**: model, store, backup | Done | 44 model + 27 guide checks green; store 50 cases green |
| v0.1: screens for US-01 to US-03 | Done (built directly as the new screens) | Journey run below |
| v0.1: golden parity on 20 synthetic histories (D-36) | **Not done** | `tests/model/golden/` does not exist |
| v0.1: owner-history parity | Not run | `db.json` is not on this machine |
| **v0.2 Engine**: ability, priors, FSRS, E, selection, goals, simulator | Done | 89 engine cases green; gates below |
| v0.2: quota audit `docs/audits/quota-<date>.md` (D-02) | **Not done** | `docs/audits/` does not exist |
| **v0.3 parts**: tokens, nav, Welcome, Setup, Check, Result, Today, Practice, Mock, Debrief, Mistakes, Words, Progress, Settings, three hints | Built; fixes uncommitted | 40 screens at 2 sizes captured |
| v0.3: UX and HCI pass on screenshots at both sizes | **Not passed yet** | Round 3 ended with blockers; nobody has reviewed the round-4 screens |
| **Figures** | Done | 413 own SVGs for 413 figures, 0 missing, 0 without alt text; SME check 379 passed, 34 fixed, 0 open; no ministry image in the repo or the build |
| **Italian docs** | Done, one file stale | `README.it.md` and 8 files in `docs/it/`. `docs/it/DECISIONS.md` stops before D-40 to D-42 |
| Italian content (`why.it`, `notes.it`, `traps.it`) | Not started (v0.4) | No `content/lang/it/` |

## Results

| Suite | Passed | Failed | Skipped | Time |
|---|---|---|---|---|
| `npm run typecheck` | pass | 0 | | |
| `npm run lint` | pass, 0 warnings | 0 | | |
| `npm run check-i18n` | 449 keys, 0 errors | 0 | | 3 unused-key warnings |
| `npm test` (18 files: model, engine, store, calibration quick set, LiveRegion) | 229 | 0 | 2 | 26 s |
| `tests/ui` (5 files, 2,324 lines) | **0** | **5 files do not load** | | see DEF-11 |
| Calibration, full: `CALIB_N=50 CALIB_BASE=1000000` | 78 of 78 | 0 | | 419 s |
| `vite build` | pass | | | 1.8 s |
| Journey: fresh profile, check (60 answers), result, Today, practice, mock, debrief, Mistakes, Words, Progress, Settings, backup, restore on the same device, restore on a fresh profile, Italian | 0 failures, 0 console errors | 0 | | script kept outside the repo |
| Playwright in the repo | 1 placeholder (`smoke.spec.ts`) | | | journeys 1 to 6 do not exist |
| CI, last run on main (`1f65585`) | success | | | the run before it failed; `1f65585` raised the audit test timeout |

Ported-check count: 71 (44 + 27).

Skipped: the owner `db.json` test (file absent, never committed); one calibration case that only runs in the full set.

## Gates (held-out seeds, base 1,000,000, 200 learners)

| Gate | Value | Limit | Pass? |
|---|---|---|---|
| Mean true E, engine vs ported planner | 5.113 vs 5.523 | lower | Yes |
| Personas where the engine is better | 4 of 4 | 5 of 6 in TEST-PLAN | Yes on 4; 2 personas missing |
| ECE from answer 61 | 0.0425 | ≤ 0.05 | Yes |
| ECE per persona, max | 0.0497 (novice) | ≤ 0.08 | Yes |
| ECE on tracked items | 0.0539 | ≤ 0.08 | Yes |
| Log-loss vs running accuracy | 0.4279 vs 0.4509 | below | Yes |
| Log-loss vs legacy `chapterRates` | not computed | below | **Missing** |
| E vs mean of 20 mocks, MAE | 0.615 | ≤ 1.5 | Yes |
| E vs true E, MAE | 0.489 | ≤ 1.0 | Yes |
| Unreachable dates shown reachable | 0 of 199 | 0 | Yes, but see DEF-07 |
| Unreachable recall / precision | 1.000 / 1.000 | ≥ 0.95 / ≥ 0.7 | Yes, but see DEF-07 |
| Minutes, engine vs ported planner | within 1% per persona | within 10% | Yes |
| Guessing set, stress set | not built | | **Missing** |
| Daily targets 75 to 90% | not built | | **Missing** |
| "Book the exam" ≥ 85% | not built | | **Missing** |

Per persona (true E engine vs port, then ECE):
- novice: 4.773 vs 5.219, 0.0497
- weak reader: 5.943 vs 6.320, 0.0310
- weak on signs: 4.343 vs 4.694, 0.0447
- fast forgetter: 5.393 vs 5.858, 0.0417

Quick set inside `npm test` (8 learners, base 1000): ECE 0.0428, tracked 0.0633, E vs truth 0.546. All pass.

No reliability plot is produced yet. The limits of the simulator are in `docs/test-reports/engine-audit.md`.

## Budgets

| Budget | Measured | Limit | Pass? |
|---|---|---|---|
| Initial JS, gzip | 148 KB | 300 KB | Yes |
| Full offline cache | 3.9 MB (439 entries) | 8 MB | Yes |

Timings not measured (gated at RC).

## Screenshots and layout checks

40 screens at 1280x800 and 1024x640 in English, plus 6 Italian screens. Round-3 blockers re-tested on the working tree:

| Round-3 blocker | Now |
|---|---|
| Practice verdict left in the live region during the mock, Debrief and Progress; "Salvato" on the Italian Today | **Fixed.** No verdict text in the DOM on mock statement 1; the live region is empty on every later screen |
| Why not readable after a wrong answer (verdict cut by "Next") | **Fixed.** The figure is a 112px thumbnail. At 1280x800 the whole panel fits. At 1024x640 the verdict, the English meaning and the Why text show, with a fade over the report link. `practice-why` is no longer the same image as `practice-wrong` |
| "2 questions in the exam" stated as fact | **Softened, not closed.** The app says "About 2 questions in the exam". The audit is still missing (DEF-05) |
| No "Perché" for Italian learners | **Open** (DEF-06) |

UX, PO and SME have not reviewed these screens.

## Defects

| Id | Severity | Title | Status |
|---|---|---|---|
| DEF-05 | Blocker (SME veto) | Quota audit `docs/audits/quota-<date>.md` missing. E, the mock draw and selection rest on this table (D-02, D-42) | Open. Owner: SME, BE. Blocks v0.2.0 |
| DEF-06 | Blocker for any Italian release | No `why.it`. `src/app/api.ts` loads only `lang/en/why.json`; Italian learners get "Nessuna spiegazione per ora" on every statement (US-13, D-14) | Open. Planned for v0.4. DECISIONS should say Italian stays out of releases until then |
| DEF-07 | Blocker for any release that shows a reachable date | The unreachable-date gate is close to empty: 199 of 200 cases are unreachable by a wide margin. On a balanced set the engine missed 3 of 17 (engine audit 5.2) | Open. Owner: Tester (gate set), BE |
| DEF-08 | Blocker for any release that shows E on day one | The Result's E is off by 1.6 to 4.9 errors, depending on "Non lo so" use (engine audit 5.1). No guessing set | Open. Owner: BE, SME |
| DEF-09 | Blocker for v0.3.0 | Round 1 to 3 fixes are not committed (56 files). A tag on `1f65585` would carry the screens the reviewers rejected | Open. Owner: FE, coordinator |
| DEF-10 | Major | Gates are a subset of TEST-PLAN section 5: 4 of 6 personas (returning and irregular missing), no legacy log-loss, no daily-target gate, no "Book the exam" gate, no stress set | Open |
| DEF-11 | Major | `tests/ui` never runs. The Vitest include leaves it out, and when included all 5 files fail to load (jsdom: `require()` of the ES module `@csstools/css-calc`) | Open. Owner: FE |
| DEF-12 | Major | No e2e journey in the repo. The run above uses a script outside it. The release smoke job has nothing real to run | Open. Owner: Tester, FE |
| DEF-13 | Major | Golden parity (D-36) not built | Open. Owner: BE |
| DEF-14 | Major | The engine is no better than the port near the bar, and worse for strong learners (engine audit 5.3) | Open |
| DEF-15 | Minor | `docs/it/DECISIONS.md` lacks D-40 to D-42 | Open |
| DEF-16 | Minor | Three unused i18n keys (`common.done`, `common.saved`, `lock.reload`) | Open |
| DEF-17 | Minor | Reports sit in `docs/reports/`; TEST-PLAN section 6 says `docs/test-reports/<version>.md` | Open. Pick one |

Open blockers: 5. Open majors: 5.

## Not tested, and why
- Italian wrong-answer and debrief screens: there is no Italian Why to show.
- Keyboard-only path, screen reader, reduced motion, text size steps, dark theme: not in this run.
- Offline after first load, PWA install, network log: due at v0.5.
- Windows shell: due at v0.6.
- Backup damage cases and migrations through the UI: covered by the store unit cases only.
- Owner history: file absent.
- Real learners: no test with real learners.

## Risks accepted
None accepted by anyone yet. Known and open:
- The simulator shares the engine's model shape (engine audit 4.2).
- Explanations were written with AI help.
- The exam counts per topic are unconfirmed.

## Conditions for GO

**v0.2.0**
1. The SME writes the quota audit and confirms or changes the table (DEF-05).
2. The PO signs off in DECISIONS, carrying DEF-07, DEF-08 and DEF-10 to v0.9 with owners.

**v0.3.0**
1. Commit the working tree (DEF-09) and get a green CI run on it.
2. Make `tests/ui` run and pass inside `npm test` (DEF-11).
3. Put at least journey 1 in `tests/e2e`, with the assertion "live region empty on mock statement 1" (DEF-12).
4. UX, PO and SME review the round-4 screens and raise no blocker.
5. DECISIONS records that Italian is not released before `why.it` ships (DEF-06).
6. v0.2.0 is tagged first.
