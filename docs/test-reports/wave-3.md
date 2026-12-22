# Test report: wave 3 (v0.2.0, v0.3.0, v0.4.0)  (22/12/2026, commit 3db4abf)

Run by the Tester in WSL (`~/via-libera`, node 22.11) on commit `3db4abf`, which is also `origin/main`. CI on that commit is green (1 min 26 s).

This replaces the wave 3 report written on `f36efdc`. Since then five commits landed: the English rules and trap words took the Italian fixes (DEF-26), `docs/it/DECISIONS.md` got D-47 and D-48 (DEF-15), `SOURCES.md` keeps its figures line on a rebuild, BE wrote up DEF-07, and the PO report was added. Nothing under `src/` changed.

The working tree was clean at the start and at the end (`git status` empty). This run changed no file but this report.

## Verdict

| Version | Verdict | Main reason |
|---|---|---|
| **v0.2.0** | **NO-GO** | The same gate fails for the third time: unreachable date, precision 0.610 against 0.7 (DEF-07). No engine change. Version is still `0.0.0`. No PO sign-off. |
| **v0.3.0** | **NO-GO** | v0.2.0 is not tagged. The review blockers are fixed (D-47, D-48), but no review of the fixed screens is recorded. |
| **v0.4.0** | **NO-GO** | v0.3.0 is not tagged. Its own two defects of the last report are fixed (DEF-26 wrong rules, DEF-15). Nothing of its own blocks it now. |

- No tag was made. The repo has no tags, local or on `origin`.
- Tester veto: **1 open S1** (DEF-07). It was 2.
- No PO sign-off exists for any of the three versions. `wave-3-po.md` says no on all three; it was written on `154ddbd`, before the two fixes.
- A tag would still stop in CI: `release.yml` checks the tag against `package.json`, which says `0.0.0` (`src-tauri/Cargo.toml` too), and its `gates` job runs the full set with `--strict`.
- Since the last report: 2 defects closed, 1 narrowed, none new.

## "Conditions for GO" from wave 2

### v0.2.0

| # | Condition | Now | Met? |
|---|---|---|---|
| 1 | Learner's notes out of `content/` and `build-content`, with a guarding test (DEF-18) | Done (D-46). Guard test passes | Yes |
| 2 | Unreachable-date precision ≥ 0.7, recall ≥ 0.95, no miss on clear cases, held-out seeds (DEF-07) | **1.000 / 0.610.** Same as wave 2. `src/model` is unchanged. No DECISIONS entry changes the limit | **No** |
| 3 | PO amends D-02 (DEF-05) and signs off | D-02 amended on 22/12/2026. No PO sign-off | Half |
| 4 | Version 0.2.0 in `package.json` and `src-tauri/Cargo.toml` | Both `0.0.0` | **No** |

### v0.3.0

| # | Condition | Now | Met? |
|---|---|---|---|
| 1 | v0.2.0 tagged | Not tagged | **No** |
| 2 | UX, PO and SME review this round's screens and raise no blocker | Round 1: 1 blocker, fixed (D-47). Round 2: 4 blockers, fixed (D-48). The capture of the fixed build (`test-results/w3-r3`, 848 screens) has **no recorded review**: nothing in DECISIONS, `docs/reviews/` or the PO report | **Not shown** |
| 3 | PO sign-off; version 0.3.0 | Neither | **No** |

### v0.4.0

| # | Condition | Now | Met? |
|---|---|---|---|
| 1 | v0.3.0 tagged | Not tagged | **No** |
| 2 | SME audit files for `why.it`, `notes.it`, `traps.it`, zero Class A; polarity check exists and its flags are reviewed (DEF-19) | Three audits in `docs/audits/`, zero Class A open. Polarity test: 0 flags | Yes |
| 3 | Lint rule for hard-coded strings on as an error (DEF-20) | On for `src/ui`; lint passes; the rule test passes | Yes |
| 4 | English rules ship, or US-22 for English is moved (DEF-21) | They ship: 74 rules. The four wrong ones are fixed (DEF-26, see "Content") | Yes |
| 5 | `docs/it/DECISIONS.md` up to date (DEF-15) | Holds D-47 and D-48 | Yes |
| 6 | PO sign-off; version 0.4.0 | Neither | **No** |

## Conditions of the last wave 3 report

| Version | Condition | Now | Met? |
|---|---|---|---|
| v0.2.0 | DEF-07 inside the limits | 0.610 | **No** |
| v0.2.0 | Version 0.2.0; PO sign-off | Neither | **No** |
| v0.3.0 | v0.2.0 tagged | No | **No** |
| v0.3.0 | Recorded review of `w3-r3` or a newer capture, no blocker | None recorded | **No** |
| v0.3.0 | PO sign-off; version 0.3.0 | Neither | **No** |
| v0.4.0 | v0.3.0 tagged | No | **No** |
| v0.4.0 | `notes.en` carries the Italian fixes | Yes, all 9 rules and the trap text; read by me; a test guards it | Yes |
| v0.4.0 | SME audit file for `notes.en` and `traps.en`, zero Class A | **No such file.** See the note below | **No** |
| v0.4.0 | `docs/it/DECISIONS.md` holds D-47 and D-48 | Yes | Yes |
| v0.4.0 | PO sign-off; version 0.4.0 | Neither | **No** |

Note on the missing English audit file. I set that condition in the last report. No DECISIONS entry asks for it: PLAN and D-13 name the Italian files and the Why of figure statements. The known Class A are gone, and a test now ties the English rules to the audited Italian ones. So I no longer hold it against v0.4.0. It moves into DEF-28 as Major and is due before v0.5.0, the first tag that deploys. This changes a condition of mine, not a gate limit. The SME may overrule it.

## "Done when" from PLAN (as changed by DECISIONS)

### v0.2.0 Learning engine

| Criterion | Evidence | Pass? |
|---|---|---|
| The engine beats the ported planner: lower true E after the same minutes | 4.881 vs 5.260; better in 6 of 6 gate personas and in 12 of 12 persona runs | Yes |
| Calibration error ≤ 0.05 | ECE 0.0156 | Yes |
| The goal planner flags dates that cannot be reached | 0 of 1,515 unreachable dates shown as reachable. 968 of 987 reachable dates are flagged too: precision 0.610, limit 0.7 | **No** (DEF-07) |
| Quota audit (D-02 as amended) | Table accepted on two documents. The count on the 61 mocks stays owed | Yes |
| Golden parity on 20 synthetic histories (D-36) | `golden.test.ts` passes | Yes |
| PO sign-off | None | No |

### v0.3.0 Redesign and first run

| Criterion | Evidence | Pass? |
|---|---|---|
| Screens at 1280x800 and 1024x640 pass UX and HCI review | Two rounds, 5 blockers, all fixed. No recorded review of the fixed screens | Not shown |
| At most 4 actions to the first check statement; a plan after any exit from the check (D-03) | `first-run.spec.ts` passes | Yes |
| Personal content cut | Tree, build and history are clean (D-46) | Yes |
| Three inline hints (D-30) | In the `w3-r3` captures, both languages and sizes | Yes |

### v0.4.0 Two languages

| Criterion | Evidence | Pass? |
|---|---|---|
| All strings extracted | `check-i18n`: 470 keys in both files, 0 errors, 0 warnings | Yes |
| No hard-coded strings (lint rule) | On as an error; passes | Yes |
| `why.it`, `notes.it`, `traps.it` | `why.it` 6,984 of 6,984; 74 rules; trap classes present | Yes |
| SME audit, zero answer-contradicting errors (D-13) | Italian: done, zero Class A open. English Why of figure statements: no audit file (DEF-28, due before v0.5.0) | Italian yes; English open |
| Language switch | `language.spec.ts` passes | Yes |
| Rules for a topic in both languages (US-22) | Both ship; the English ones now state the fixed rules | Yes |

## Results

| Suite | Passed | Failed | Skipped | Time |
|---|---|---|---|---|
| `npm run typecheck` | pass | 0 | | 34 s |
| `npm run lint` | pass, 0 warnings | 0 | | 53 s |
| `npm run check-i18n` | 470 keys | 0 | | |
| `npm test` (31 files) | 509 | 0 | 7 | 74 s |
| Gate run, full: `node tools/simulate.mjs --n 50 --seed-base 1000000 --workers 22 --strict` (870 learners) | 25 rows | **1** (goal precision); exit 1 | | 539 s |
| `npm run build` | pass | | | |
| `VL_RELEASE=1 vite build` | stops, as D-48 wants: no `listCheckedOn` | | | |
| Playwright in the repo (14 files, 27 tests) | 27 | 0 | 0 | 3.1 min |
| CI on `3db4abf` | success | | | 1 min 26 s |

- `npm test` has 3 more cases than last time: the DEF-26 guards in `content.test.ts`.
- Skipped in `npm test`: 6 gate cases that run only in the full set (run above); the owner `db.json` case (file absent, never committed).
- Typecheck and lint ran while the gate run used all cores, so their times are longer than last time.
- The last report said 15 Playwright files. The repo has 14; the test count is the same.
- Logs of this run: `test-results/w3-final/` (git-ignored).

## Gates (fresh run, held-out seeds, base 1,000,000; 50 learners per persona)

| Gate | Value | Limit | Pass? |
|---|---|---|---|
| Mean true E, engine vs ported planner | 4.881 vs 5.260 | lower | Yes |
| Gate personas where the engine is better | 6 of 6 | at least 5 of 6 | Yes |
| Engine vs port near the bar (strong learner) | −0.05 (−0.07 to −0.04) | ≤ 0 | Yes |
| Engine vs port, every persona run | 12 of 12 ≤ 0 | all ≤ 0 | Yes |
| ECE from answer 61 | 0.0156 | ≤ 0.05 | Yes |
| ECE per persona, max | 0.0246 | ≤ 0.08 | Yes |
| ECE on tracked items | 0.0356 | ≤ 0.08 | Yes |
| Log-loss vs running accuracy | 0.3908 vs 0.4176 | below | Yes |
| Log-loss vs legacy `chapterRates` | 0.3908 vs 0.4350 | below | Yes |
| E vs mean of 20 mocks, MAE (days 10–30) | 0.648 | ≤ 1.5 | Yes |
| E vs true E, MAE (days 10–30) | 0.526 | ≤ 1.0 | Yes |
| E vs true E, MAE (days 1, 2, 5) | 0.966 | reported | |
| Result E after the check vs true E, MAE | 1.091 (bias −0.54) | ≤ 1.5 | Yes |
| Daily targets met, per persona | 76% to 84% | 75–90% | Yes |
| Cohort goal cases: unreachable shown reachable | 0 of 283 | 0 | Yes |
| Guessing set: ECE max | 0.0206 | ≤ 0.08 | Yes |
| Guessing set: E vs mocks / vs truth, MAE | 0.628 / 0.517 | ≤ 1.5 / ≤ 1.0 | Yes |
| Guessing set: Result E vs true E, MAE | 1.313 (guesser bias −1.50) | ≤ 1.5 | Yes |
| Stress set: ECE max | 0.0228 | ≤ 0.10, reported | Yes |
| Unreachable dates shown reachable | 0 of 1,515 | 0 | Yes |
| Clear cases (need over 1.5 × the hours) flagged | 941 of 941 | all | Yes |
| **Unreachable date: recall / precision** | **1.000 / 0.610** | ≥ 0.95 / ≥ 0.7 | **No** |
| "Book the exam": true pass chance when shown | 0.966 (shown to 41 of 90) | ≥ 0.85 | Yes |
| 20,000 answers, ms per call | replay 179, answer 15, E 124, plan 56, goal 131 | < 500 | Yes |

Per persona (true E engine vs port, ECE, daily targets met):
- novice: 4.815 vs 5.219, 0.0185, 82%
- returning: 2.678 vs 2.921, 0.0246, 79%
- weak reader: 5.968 vs 6.320, 0.0107, 76%
- weak on signs: 4.358 vs 4.694, 0.0206, 78%
- fast forgetter: 5.390 vs 5.858, 0.0105, 79%
- irregular: 6.076 vs 6.550, 0.0171, 84%

Every gate number equals wave 2 and the last report. That is expected: the engine, the simulator and the seeds did not change. Only the timings differ.

The failing gate (goal set: 180 learners, 2,502 dates, 1,515 unreachable, 987 reachable):
- 968 of 987 reachable dates are flagged (98%). Near the boundary: 412 false alarms in 782 cases.
- Day 14: 530 of 530 reachable flagged, precision 0.606. Day 35: 438 of 457, precision 0.615.
- False alarms by persona: returning 288, weak on signs 264, novice 262, strong 122, irregular 32, fast forgetter 0.
- Flagging every date would give 1,515 of 2,502 = 0.606. The planner is at 0.610, so on this set it decides almost nothing.
- For the learner: a date they would reach is shown as out of reach, and the app asks for more minutes or a later date.

Other notes:
- The quick set inside `npm test` still prints "Daily targets 74% to 82%, FAIL" without asserting it. The full set passes. Reported only.
- The Result's range holds the true E in 71% of gate learners. Reported, not gated.
- Reliability (this run): the engine is slightly too cautious at the top. Bin 0.8–0.9: predicted 85.3%, right 87.0%. Bin 0.9–1.0: predicted 92.6%, right 95.1%. No answers below 0.5.
- The `gates` job in `release.yml` has never run, as no tag exists.

### DEF-07: where it stands

BE's note (`docs/reviews/be.md`, "Wave 3 follow-up", tuning seeds only, no code change):
- A sweep of 6,825 threshold settings reaches 0.611 at best with the clear-case rule kept.
- A refitted hours forecast reaches 0.64 to 0.69 and misses 11 to 26 clear cases.
- BE proposes either (1) keep 0.7 and build a better forecast, or (2) keep 0.7 but measure precision only on dates outside 0.8 to 1.25 of the true ready day, with a third "tight" status for the dates inside.

Tester position:
- I did not repeat BE's sweep. The numbers above are BE's.
- The limit is 0.7 until DECISIONS says otherwise. No entry exists. The gate fails.
- I will not accept a refit that misses clear cases. A miss there is S1 (D-07).
- Option 2 is one I can test and would consider, on three conditions: the learner in the band sees "tight" and never "out of reach" or "on track"; "unreachable shown reachable" stays at 0 over all dates, band included; the false alarms inside the band are still reported. It needs the SME on the wording and a DECISIONS entry that both of us accept. Until then it is a proposal only.

## Budgets

| Budget | Measured | Limit | Pass? |
|---|---|---|---|
| Initial JS, gzip | 159 KB | 300 KB | Yes |
| Full offline cache | 4.8 MB (443 entries) | 8 MB | Yes |

Timings not measured (gated at RC).

## Screens

Not captured again, and not read by eye by me. No UI file changed since `f36efdc`, so the `w3-r3` capture (848 screens: 2 sizes, IT and EN, light, dark, Larger text, reduced motion, keyboard only) still shows the app as it is. One exception: the English rule cards for rules 6, 13, 22, 24, 39, 45, 54, 59 and 62 and the English trap-word text changed after it.

From the `w3-r3` summary:
- axe: 0 findings.
- Before an answer, statement, figure and answers fit on every measured statement.
- Keyboard walks complete; no focus finding.
- Lettered figures in Dark were captured in the mock (D-48 fix).

Review blockers of wave 3, by the record in DECISIONS:

| Blocker | Fix | Test in the repo |
|---|---|---|
| Round 1: figure text ran out of its panel in other fonts (166 figures) | D-47 | `figure-text.spec.ts` passes |
| Round 2: figures unreadable in Dark | D-48 | `dark-figures.spec.ts`, `tokens.test.ts` pass |
| Round 2: About claimed the 2024 list "not yet in use" with no date | D-48 | Wording changed; `VL_RELEASE=1` build stops without the check file |
| Round 2: About claimed figures "checked against every statement" | D-48 | Wording changed |
| Round 2: Italian Words list lacked the "written for this app" line | D-48 | `layers.spec.ts` passes |

Still needed: UX, PO and SME look at the `w3-r3` screens and record "no blocker", or their findings. The five longer English rule cards (13, 22, 39, 54, 59) need a look at 1024x640.

## Windows
Not due (v0.6).

## Content

### The why.it audit figure handed to me

The figure passed to me for this report is again:

```json
{"checked":0,"A":0,"B":0,"wrong":0,"miss":0}
```

It says nothing was checked. It does not match the repo, so I do not use it as the result. The PO report rejects it too. `docs/audits/why-it-2026-12-22.md` states:

```json
{"checked":6993,"A":18,"B":32,"wrong":4,"miss":7}
```

Checked again on `3db4abf`:
- 24 part reports and 24 fix files in `docs/audits/why-it/`.
- The fix files hold 50 entries for 50 distinct ids. All 50 are in `content/lang/it/why.json` word for word. The file has 6,984 ids, as the bank (D-01).
- The polarity test runs in `npm test` and passes with 0 flags.
- I did not re-read explanations myself.

Limits of that audit, as it states them:
- In 19 of 24 parts the figure was "seen" by reading the SVG source, not a rendered picture. The SME owns whether that is enough.
- It was written before commit `8b68ceb`, which changed 166 figures. The SME re-check of those is open (D-47).
- Open questions it raises: the answer key of row 6288 (`7d75e546ef`), and the Italian alt text of figure 53.

### English rules and trap words (DEF-26)

Fixed in `c770ea7`. Read by me against the Italian file and the SME audit:

| Rule | English now says | Matches the fixed Italian? |
|---|---|---|
| 13 | No line: one shared path. Vertical line: cycle track beside the pavement, each stays in their own part | Yes |
| 22 | Arm raised: counts as a steady yellow; stop before the junction if you can without danger; those inside clear it | Yes |
| 59 | A forgotten document takes no points; some forbidden parking does (disabled spaces, bus stops, reserved lanes) | Yes |
| 62 | In snow or on ice: gentle movements; downhill you use low gears | Yes |

- The five Class B rule fixes are in English too: 6 (crest, on the way up), 24 (service signs), 39 (at least two lanes), 45 (tram, no refuge island), 54 (other red lights).
- Trap words: "salvo" ends with "Still check the rule and the numbers."; the "non" advice is the fixed one; "almeno" has the recounted numbers.
- New tests in `content.test.ts`: same rule count, topics and structure in both languages; the four fixed rules by their key words; same trap words, counts and "often false" line.
- Not done: no SME audit file covers `notes.en` or `traps.en`. I read the 9 changed rules, not the other 65. Moved into DEF-28.

### Other
- **`notes.it`, `traps.it`**: 175 items read in full by the SME; 4 Class A and 8 Class B, all fixed.
- **English Why of figure statements**: no audit file (DEF-28).
- **Quota**: accepted on two documents (D-02 amended). The count on the 61 mocks is owed.
- **Ministry list check**: `content/list-check.json` does not exist. About shows the neutral sentence of D-48. `release.yml` does not set `VL_RELEASE=1` (DEF-27).
- **Figures licence**: About names none, as the owner has not decided. `content/SOURCES.md` still lists `fig/*.svg` and `fig/index.json` under "Project licence (MIT)" (DEF-29). Commit `8854953` keeps the D-48 origin line on a rebuild; it does not touch the licence column. Not changed by me; no notice added.
- **Personal data**: no file in `content/` holds the source learner's notes; the guard test passes.
- MIT list page: not re-checked in this run.

## Defects

### Open

| Id | Severity | Title | Status |
|---|---|---|---|
| DEF-07 | **S1 Blocker** (gate fails) | Unreachable date: precision 0.610 against 0.7; 98% of reachable dates flagged | Open, numbers unchanged. BE shows tuning cannot fix it and proposes two ways on. Needs a decision by Tester and SME, then BE work. Blocks v0.2.0 |
| DEF-27 | Major | `release.yml` does not set `VL_RELEASE=1`, so the "no release without a dated list check" guard of D-48 is off on a tag. `content/list-check.json` is missing | Open. Owner: BE (workflow), SME (the check). Due before v0.5.0 |
| DEF-28 | Major | Content audits still owed: English Why of the 3,919 figure statements with the figure open (D-13); SME re-check of the 166 figures changed in D-47; an SME audit of `notes.en` and `traps.en` (from DEF-26) | Open, wider. Owner: SME. Due before v0.5.0 |
| DEF-29 | Minor | `content/SOURCES.md` names the MIT licence for the figures, while About names none because the owner has not decided | Open. Owner: PO with the repo owner |
| DEF-05 | Minor | The count on the 61 mocks is owed (D-02 as amended); listed open at every sign-off | Open. Owner: SME, when the data arrives |

### Closed since the last report

| Id | Title | Evidence |
|---|---|---|
| DEF-26 | `notes.en` stated 4 wrong rules | `c770ea7`: all 9 Italian rule fixes and the trap-word fixes are in English; read by me; 3 guarding tests pass. The missing English audit moved to DEF-28 |
| DEF-15 | `docs/it/DECISIONS.md` lacked D-47 and D-48 | `b6cbe2a`: both are there |

### Closed earlier in this wave
DEF-18, DEF-19, DEF-20, DEF-21, DEF-22, DEF-23, DEF-24, DEF-25. Evidence as in the report on `f36efdc` (commit `154ddbd`). All their tests pass again in this run.

Open blockers: **1**. Open majors: 2. Open minors: 2. Closed in wave 3: 10.

## Not tested, and why
- The capture run and a by-eye read of the screens: not repeated; `w3-r3` used.
- 1366x625, 390x844, 200% zoom: not in the capture run.
- Screen reader: not possible in this setup.
- PWA install, one manual check: due at v0.5.
- Windows shell and updater: due at v0.6.
- The `gates` job and the smoke job on a real tag: no tag exists.
- English packs: only the 9 changed rules and the changed trap text were read.
- BE's threshold sweep for DEF-07: not repeated.
- Owner history: file absent.
- Timings against the PRD budgets: gated at RC.
- Real learners: no test with real learners.

## Risks accepted
None accepted by anyone yet. Known and open:
- The simulator shares the engine's model shape. All gate numbers are on simulated learners only.
- Explanations in both languages were written with AI help. The Italian audit was also done by the team's SME role, mostly from SVG source. The English rules are checked only against the Italian ones.
- The exam counts per topic rest on two documents, not on counted exam sheets.
- No dated check of the ministry list page.
- No test with real learners.

## Conditions for GO

**v0.2.0**
1. Unreachable-date precision at least 0.7 with recall at least 0.95 and no miss on clear cases, on the held-out seeds (DEF-07). A change of the limit, or of what the gate measures, needs a DECISIONS entry that the Tester and the SME both accept.
2. Version 0.2.0 in `package.json` and `src-tauri/Cargo.toml` in the commit to be tagged.
3. PO sign-off.

**v0.3.0**
1. v0.2.0 tagged.
2. UX, PO and SME review the `w3-r3` screens (or a newer capture) and record no blocker.
3. PO sign-off; version 0.3.0.

**v0.4.0**
1. v0.3.0 tagged.
2. PO sign-off; version 0.4.0.

**Before v0.5.0**: DEF-27, DEF-28, DEF-29, and the items listed as not tested.

```json
{"v0.2.0":"NO-GO","v0.3.0":"NO-GO","v0.4.0":"NO-GO","blocking":["DEF-07 unreachable-date precision 0.610 < 0.7 (blocks v0.2.0, so all three)","v0.3.0: no recorded review of the fixed screens","package.json and Cargo.toml version 0.0.0","no PO sign-off"]}
```
