# Test report: wave 2 (v0.2.0, v0.3.0, v0.4.0)  (21/12/2026, commit ef1e24d)

Run by the Tester in WSL (`~/via-libera`, node 22.11) on commit `ef1e24d`, which is also `origin/main`. CI on that commit is green.

The working tree was not clean at the start: `package.json` and `package-lock.json` carried an uncommitted dev dependency, `@axe-core/playwright` (used by the accessibility scan). It is committed with this report. No file under `src/`, `content/` or `tests/` was uncommitted, so every result below holds for `ef1e24d`.

## Verdict

| Version | Verdict | Main reason |
|---|---|---|
| **v0.2.0** | **NO-GO** | One gate fails (unreachable date, precision 0.610 against 0.7). One S1 open (DEF-18). |
| **v0.3.0** | **NO-GO** | Blocked by v0.2.0 and DEF-18. The screens themselves pass: all round-3 review blockers are fixed. No reviewer has seen the fixed screens yet. |
| **v0.4.0** | **NO-GO** | No audit file for the Italian help. No lint rule for hard-coded strings. English has no rules (US-22). Blocked by v0.2.0 and DEF-18. |

- No tag was made.
- Tester veto: **2 open S1** (DEF-07, DEF-18).
- No PO sign-off exists for any of the three versions.
- A tag would also fail in CI today: `release.yml` stops when the tag does not match `package.json`, and the version there is still `0.0.0`.

## "Done when" from PLAN (as changed by DECISIONS)

### v0.2.0 Learning engine

| Criterion | Evidence | Pass? |
|---|---|---|
| The engine beats the ported planner: lower true E after the same minutes | 4.881 vs 5.260; better in 6 of 6 gate personas and in all 12 persona runs | Yes |
| Calibration error ≤ 0.05 | ECE 0.0156 | Yes |
| The goal planner flags dates that cannot be reached | 0 of 1,515 unreachable dates shown as reachable. But 968 of 987 reachable dates are flagged too: precision 0.610, limit 0.7 | **No** (DEF-07) |
| Quota audit before v0.2 (D-02) | `docs/audits/quota-2026-12-21.md`: the SME finds the table correct from two documents. The count on the 61 mocks that D-02 asks for was not done, and D-02 is not amended | Partly (DEF-05) |
| Golden parity on 20 synthetic histories (D-36) | `tests/model/golden/` holds 20 histories; `golden.test.ts` passes | Yes |
| PO sign-off | None | No |

### v0.3.0 Redesign and first run

| Criterion | Evidence | Pass? |
|---|---|---|
| Screens at 1280x800 and 1024x640 pass UX and HCI review | Review round 3 ended with blockers. All of them are fixed (table below). No review of the fixed screens yet | Not yet |
| At most 4 actions to the first check statement; a plan after any exit from the check (D-03) | `first-run.spec.ts` passes; stopping after 27 answers lands on Today with a plan | Yes |
| Personal content cut | The interface shows none. But the repo and the build still carry one learner's own notes | **No** (DEF-18) |
| Three inline hints (D-30) | Captured in both languages and sizes; reached by keyboard | Yes |

### v0.4.0 Two languages

| Criterion | Evidence | Pass? |
|---|---|---|
| All strings extracted | `check-i18n`: 466 keys in both files, 0 errors, 0 warnings. A search of `src/` for literal text in JSX and in `aria-label`, `title`, `alt`, `placeholder` found none | Yes |
| No hard-coded strings (lint rule; an error from v0.4) | `eslint.config.js` has no such rule | **No** (DEF-20) |
| `why.it`, `notes.it`, `traps.it` | `why.it` covers 6,984 of 6,984 statements and no other id; 74 rules cover all 25 chapters; trap classes present. Loaded by interface language; "Perché" shows after a wrong answer | Yes |
| SME audit: about 300 per file, ≤ 2% after fixes; every Why of a figure statement checked; zero answer-contradicting errors (D-13) | **No audit file in the repo.** See "Content" | **No** (DEF-19) |
| Language switch | `language.spec.ts` passes; progress and plan kept; statements stay Italian | Yes |
| Rules for a topic in both languages (US-22) | Italian: 25 topics with rules. English: 0 | **No** for English (DEF-21) |

## Results

| Suite | Passed | Failed | Skipped | Time |
|---|---|---|---|---|
| `npm run typecheck` | pass | 0 | | |
| `npm run lint` | pass, 0 warnings | 0 | | |
| `npm run check-i18n` | 466 keys | 0 | | |
| `npm test` (28 files: model, engine, store, calibration quick set, UI, tokens) | 482 | 0 | 7 | 72 s |
| Gate run, full: `node tools/simulate.mjs --n 50 --seed-base 1000000` (870 learners) | 26 rows | **1** (goal precision) | | 964 s |
| Speed, 20,000 answers, run alone (`STRESS_STRICT=1`) | replay 197 ms, answer 17, E 189, plan 129, goal 185 | 0 | | 4 s |
| `vite build` | pass | | | |
| Playwright in the repo (10 files, 15 tests) | 15 | 0 | 0 | 2.6 min |
| Capture run (Tester's scripts, outside the repo): 31 walks, 905 screens, 2 sizes, IT and EN, light, dark, Larger text, reduced motion, keyboard only | 30 at once | 1 once (DEF-23); 2 of 2 when re-run alone | | 15.5 min |
| axe scan, 234 screens | 0 serious or critical | 0 | | |
| CI on `ef1e24d` | success | | | 1 min 28 s |

- Ported-check count: 71 (44 model + 27 guide), all green.
- Skipped: 6 gate cases that run only in the full set (run above with the simulator); the owner `db.json` case (file absent, never committed).
- The gate table of the full run printed "20000 answers: replay 516 ms, FAIL". That run shared the machine with the capture run (load average 38). Alone the same check gives 197 ms. Not a defect.

## Gates (held-out seeds, base 1,000,000; 50 learners per persona)

| Gate | Value | Limit | Pass? |
|---|---|---|---|
| Mean true E, engine vs ported planner | 4.881 vs 5.260 | lower | Yes |
| Gate personas where the engine is better | 6 of 6 | at least 5 of 6 | Yes |
| Engine vs port near the bar (strong learner) | −0.05 (−0.07 to −0.04) | ≤ 0 | Yes |
| ECE from answer 61 | 0.0156 | ≤ 0.05 | Yes |
| ECE per persona, max | 0.0246 | ≤ 0.08 | Yes |
| ECE on tracked items | 0.0356 | ≤ 0.08 | Yes |
| Log-loss vs running accuracy | 0.3908 vs 0.4176 | below | Yes |
| Log-loss vs legacy `chapterRates` | 0.3908 vs 0.4350 | below | Yes |
| E vs mean of 20 mocks, MAE | 0.648 | ≤ 1.5 | Yes |
| E vs true E, MAE | 0.526 | ≤ 1.0 | Yes |
| Result E after the check vs true E, MAE | 1.091 (bias −0.54) | ≤ 1.5 | Yes |
| Daily targets met, per persona | 76% to 84% | 75–90% | Yes |
| Guessing set: ECE max | 0.0206 | ≤ 0.08 | Yes |
| Guessing set: E vs mocks / vs truth, MAE | 0.628 / 0.517 | ≤ 1.5 / ≤ 1.0 | Yes |
| Guessing set: Result E vs true E, MAE | 1.313 (guesser bias −1.50) | ≤ 1.5 | Yes |
| Stress set: ECE max | 0.0228 | ≤ 0.10, reported | Yes |
| Unreachable dates shown reachable | 0 of 1,515 | 0 | Yes |
| Clear cases (need over 1.5 × the hours) flagged | 941 of 941 | all | Yes |
| **Unreachable date: recall / precision** | **1.000 / 0.610** | ≥ 0.95 / ≥ 0.7 | **No** |
| "Book the exam": true pass chance when shown | 0.966 | ≥ 0.85 | Yes |

Per persona (true E engine vs port, ECE, daily targets met):
- novice: 4.815 vs 5.219, 0.0185, 82%
- returning: 2.678 vs 2.921, 0.0246, 79%
- weak reader: 5.968 vs 6.320, 0.0107, 76%
- weak on signs: 4.358 vs 4.694, 0.0206, 78%
- fast forgetter: 5.390 vs 5.858, 0.0105, 79%
- irregular: 6.076 vs 6.550, 0.0171, 84%

The failing gate in detail (goal set: 180 learners, 2,502 dates, 987 of them reachable):
- The planner flags 2,483 of the 2,502 dates. It never misses an unreachable one, because it calls almost every date unreachable.
- 968 of 987 reachable dates are flagged (98%). Near the boundary: 412 false alarms in 782 cases.
- By persona, false alarms: novice 262, returning 288, weak on signs 264, strong 122, irregular 32, fast forgetter 0.
- The tuning seeds give the same picture (precision 0.620), so this is not bad luck with the seeds.
- For the learner: a date they would in fact reach is shown as "you cannot make it" and the app asks for more minutes or a later date.

Other notes:
- The quick set inside `npm test` (2 learners per persona) prints "Daily targets 74% to 82%, FAIL" but does not assert it. On the full set the gate passes. Reported only.
- The Result's range holds the true E in 71% of gate learners. Reported, not gated.
- No reliability plot is produced. The simulator output holds no bin data (DEF-22).
- `release.yml` runs `npm test`, which is the quick set. The full gate run is not in the tag workflow, and the job summary has no gate table (DEF-22).

## Budgets

| Budget | Measured | Limit | Pass? |
|---|---|---|---|
| Initial JS, gzip | 151 KB | 300 KB | Yes |
| Full offline cache | 4.7 MB (442 entries) | 8 MB | Yes |

Timings not measured (gated at RC).

## Screenshots and layout checks

905 screens at 1280x800 and 1024x640, Italian and English, in light, dark, Larger text and reduced motion, plus a keyboard-only walk in both languages and sizes. Saved to `test-results/w2-r4/` (git-ignored).

Review round 3 blockers, re-tested:

| Round-3 blocker | Now |
|---|---|
| Practice, wrong answer, keyboard: focus on "This explanation looks wrong" sat under the pinned "Next" and its fade | **Fixed.** 0 covered or off-screen focus findings in the 4 keyboard walks (233 to 237 Tab presses each). The link and its ring are clear of "Next" at both sizes. `verdict-focus.spec.ts` checks it at 2 sizes and 3 text sizes and passes |
| Practice, wrong answer with a figure at 1024x640: the Why text hidden behind the fade (6 of 6 at Larger, 1 in dark) | **Fixed.** 76 wrong answers measured: the Why is open on all, and its last line ends above the fade on all (0 under "Next"). At Larger, 1024x640, with a figure: Why first, fully readable; the English meaning follows and the page scrolls to it |
| Empty gap under "English meaning"; "Explanation written for this app" shown twice | **Fixed.** A plain label; the line shows once, at the end of the panel |

Automatic checks on all screens:
- No horizontal overflow. One filled button per screen. Answer buttons at least 56px, always on screen.
- Before an answer, statement, figure and both answers fit on all 316 measured statements.
- The statement box never scrolls without its cue.
- Esc closes only the top layer (figure, report sheet, word sheet, pause).
- The live region is empty on mock statement 1 (17 runs).
- The plan on Today is the same after a restore on a fresh profile (3 runs).
- Reduced motion: no animation longer than 0.01 ms.
- Italian screens show no English text. (The two English lines on Welcome are shown before a language is chosen, by design.)

Small findings:
- Mistakes: a figure thumbnail has no reserved height before its image loads, so its button measures 88x2 px until then and the rows shift (DEF-24).

By eye: Practice (wrong answer, with and without figure, light and Larger), Mistakes (light and dark). No clipped or overlapping text seen. UX, PO and SME have not reviewed this round's screens.

## Windows
Not due (v0.6).

## Content

- **Quota**: `docs/audits/quota-2026-12-21.md` (SME). Table confirmed from two documents; the mock count is still owed.
- **Italian help**: no audit file exists in `docs/audits/` or anywhere else in the repo, for `why.it`, `notes.it` or `traps.it`. The figures passed to me for this report, **"102 / 6,513" for the `why.it` audit, cannot be checked**: I found no file, script or log that produces them. They do not match the pack either (6,984 statements; 3,919 with a figure). They are not used in this verdict.
- The automatic polarity check that D-13 asks for does not exist in `tools/`.
- **Tester's own checks on `why.it`** (not an SME audit):
  - Coverage 6,984 of 6,984; no extra id; none empty; no markup; none without end punctuation; no English words.
  - 3 texts open with a word that could contradict the key. Read: all 3 agree with the key.
  - 4 texts are shared by a true and a false statement of the same rule. Read: all 4 fit both.
  - Seeded sample of 80 (40 with a figure, 40 without), read against the statement and the answer key: **0 contradict the key**. 2 lean on the trap word alone ("La parola 'tutte' rende falsa la frase"), which D-14 warns against; thin, not wrong.
  - Limit: I read text only. The 40 figure items were **not** checked with the figure open, which D-13 requires.
- MIT list page: not re-checked in this run (needed for every deployed release).

## Defects

### Open

| Id | Severity | Title | Status |
|---|---|---|---|
| DEF-18 | **S1 Blocker** | One learner's own study notes are in the public repo and in the build. `content/lang/en/notes.json` is byte for byte `bank/notes.json` from the source app, with lines such as "you missed this 3× in D14 alone" and references to that learner's own mocks (D6, D14, D15, E5, E11, E12). `tools/build-content.mjs` reads and writes it (lines 84 and 194), against D-18. The interface does not show it, but the service worker precaches it and English users download it. In the repo since `a8b3aee`; missed in wave 1 | New. Owner: BE (stop reading it, drop the file and its manifest row), SME (`notes.en` from `notes.it`). The owner of the repo decides about the git history. Blocks every tag |
| DEF-07 | **S1 Blocker** (gate fails) | Unreachable date: the miss side is fixed (0 of 1,515 on a balanced set), but precision is 0.610 against 0.7. 98% of reachable dates are flagged | Open, changed. Owner: BE. Blocks v0.2.0 |
| DEF-05 | Major | Quota audit written and the table confirmed by the SME, so the SME veto no longer stands on the table. The 61-mock count of D-02 was not done and D-02 still demands it | Open, lowered from Blocker. Owner: PO (amend D-02 as the audit proposes, section 7), SME (mock count when the data is there) |
| DEF-19 | Major (S1 if an audit finds a Class A error) | No SME audit file for `why.it`, `notes.it`, `traps.it`; no polarity check; figure statements not checked with the figure open (D-13) | New. Owner: SME, BE. Blocks v0.4.0 |
| DEF-20 | Major | No lint rule for hard-coded strings (PLAN v0.4; TEST-PLAN: an error from v0.4) | New. Owner: FE. Blocks v0.4.0 |
| DEF-21 | Major | English has no "Rules for this topic" (US-22), because `notes.en` is not rebuilt | New. Owner: SME. Blocks v0.4.0, or the PO moves it with a milestone |
| DEF-22 | Major | The full gate run is not in `release.yml`; no gate table in the job summary; no reliability plot (TEST-PLAN section 5) | New. Owner: BE |
| DEF-25 | Major | The journeys in the repo are short forms: no mock time-out with `page.clock`, no reopen before and after the deadline, no network-log check, no check of the prefilled issue. Journey 5 (offline) is absent and the smoke set is first run, practice and mock, not journeys 1, 3 and 5 | New, from DEF-12. Owner: Tester, FE. Due v0.5 |
| DEF-15 | Minor | `docs/it/DECISIONS.md` stops at D-42; D-43 to D-45 are missing | Open |
| DEF-23 | Minor | Settings: one click on "Dark" did not take, once, under heavy machine load. Not reproduced in 2 runs alone | New. Watch; a second sighting makes it a flaky-test Major |
| DEF-24 | Minor | Mistakes: figure thumbnails have no reserved height; rows shift as images load | New |

### Closed in this wave

| Id | Title | Evidence |
|---|---|---|
| DEF-06 | No `why.it` | 6,984 of 6,984; loaded by language; shown in the Italian captures. The audit gap moved to DEF-19 |
| DEF-08 | Result's E off by 1.6 to 4.9 | Now gated: MAE 1.091; guessing set 1.313; limit 1.5 |
| DEF-09 | Review fixes not committed | Tree clean on `ef1e24d` |
| DEF-10 | Gates were a subset | 6 gate personas, guessing, stress, legacy log-loss, daily targets, "Book the exam" all run |
| DEF-11 | `tests/ui` never ran | 7 UI files run inside `npm test` and pass |
| DEF-12 | No e2e journey in the repo | 10 spec files, 15 tests. What is still missing is DEF-25 |
| DEF-13 | Golden parity not built | 20 histories, test passes |
| DEF-14 | Engine no better than the port near the bar | Strong learner −0.05 (−0.07 to −0.04); all 12 persona runs ≤ 0 |
| DEF-16 | Unused i18n keys | 0 warnings |
| DEF-17 | Report location | `docs/test-reports/` |

Open blockers: **2**. Open majors: **6**. Open minors: 3. Closed in this wave: 10.

## Not tested, and why
- 1366x625 and 390x844, and 200% zoom: the capture run covers two sizes only.
- Screen reader: not possible in this setup. The accessibility tree checks (live region, focus on "Next", letter keys) ran.
- Offline, PWA install, network log: due at v0.5.
- Windows shell and updater: due at v0.6.
- Mock time-out, and reopening a mock before and after the deadline: no automated case (DEF-25); not walked by hand in this run.
- Backup damage cases and migrations through the UI: store unit cases only.
- Figure statements of `why.it` with the figure open: SME task (DEF-19).
- Owner history: file absent.
- Timings against the PRD budgets: gated at RC.
- Real learners: no test with real learners.

## Risks accepted
None accepted by anyone yet. Known and open:
- The simulator shares the engine's model shape (engine audit 4.2). All gate numbers are on simulated learners only.
- Explanations in both languages were written with AI help; the Italian ones have no recorded audit.
- The exam counts per topic rest on two documents, not on counted exam sheets.
- No test with real learners.

## Conditions for GO

**v0.2.0**
1. Remove the learner's notes from `content/` and from `build-content`, with a test that fails if `lang/en/notes.json` equals the bank file or holds "you missed" (DEF-18).
2. Bring unreachable-date precision to at least 0.7 with recall still at least 0.95 and no miss on clear cases, on the held-out seeds (DEF-07). If the team would rather change the limit, it is a DECISIONS entry that the Tester and the SME both accept, not a quiet edit of `LIMITS`.
3. PO amends D-02 from the quota audit (DEF-05) and signs off.
4. Set the version to 0.2.0 in `package.json` and `src-tauri/Cargo.toml` in the commit to be tagged.

**v0.3.0**
1. v0.2.0 tagged.
2. UX, PO and SME review this round's screens and raise no blocker.
3. PO sign-off; version 0.3.0.

**v0.4.0**
1. v0.3.0 tagged.
2. SME audit files for `why.it`, `notes.it` and `traps.it` in `docs/audits/`, with the sample, the error counts by class, how the figure was seen, and zero Class A (DEF-19). The polarity check exists and its flags are reviewed.
3. The lint rule for hard-coded strings is on as an error and passes (DEF-20).
4. English rules ship, or the PO moves US-22 for English to a named milestone in DECISIONS (DEF-21).
5. `docs/it/DECISIONS.md` up to date (DEF-15).
6. PO sign-off; version 0.4.0.
