# Test report: wave 4 (v0.2.0, v0.3.0, v0.4.0, v0.5.0)  (22/12/2026, rerun on commit bd6b7b3)

Run by the Tester in WSL (`~/via-libera`, node 22.11, 22 cores) on commit `bd6b7b3`, which is also `origin/main`. This replaces the report on `2164f6d`.

Inputs: `docs/PLAN.md`, `docs/DECISIONS.md` (D-01 to D-52), `docs/test-reports/wave-3.md`, `wave-3-po.md`, `v0.5.md`, `v0.5-po.md`, `wave-4-po.md`, `docs/reviews/def-07-options.md`, `docs/reviews/w4-r1-*` to `w4-r3-*`, `docs/audits/`.

- The working tree was clean at the start and at the end (`git status` empty). The v0.5 work of DEF-30 is committed and pushed. This run changed no file but this report.
- Since `2164f6d` the repo changed in five files only: the version (`package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, now `0.4.0`) and the two wave 4 reports. No source, test or content file changed.
- Logs: `test-results/w4-rerun/` (git-ignored). The capture `test-results/w4-r4/` was made on `2164f6d` and was not repeated.

## Verdict

| Version | Verdict | Main reason |
|---|---|---|
| **v0.2.0** | **GO** | Every gate passes on a fresh full run, exit 0 with `--strict`. DEF-07 is closed under D-49: all eight goal rows pass on seed bases 1000, 5000 and 1,000,000. Tagged; its release run is green. |
| **v0.3.0** | **GO** | Three recorded review rounds. The one blocker of round 3 is fixed (D-52), passes the check its reviewers wrote, and the PO has looked at the capture. One new minor defect (DEF-40). Tagged; release run green. |
| **v0.4.0** | **GO** | Both Why files audited in full; notes, trap words and figures audited. Zero Class A open. All 279 Why fixes are in the shipped files, word for word. Tagged; release run green. |
| **v0.5.0** | **NO-GO** | The app passes all four checks on a release build. The deploy would still be refused: the `github-pages` environment accepts deployments from branch `main` only, and the release workflow deploys from the tag (DEF-34). Read again today; unchanged. |

- Tester veto: **1 open blocker** (DEF-34, v0.5.0 only).
- Tags `v0.2.0`, `v0.3.0`, `v0.4.0` exist locally and on `origin`, annotated, each on its own release commit (`e707ecd`, `f506526`, `11490cc`). No `v0.5.0` tag. No tag was made or moved by me.
- New in this rerun: one failing e2e test, looked into and ruled minor (DEF-40). Nothing else differs from the report on `2164f6d`.

## Tester's confirmations asked for in DECISIONS

- **D-49**: confirmed, including the three rows beyond my own ruling: the 0.75 floor for clear cases shown "not reachable" (I had ruled 0.70), the finite-hours row at 0.95, and the tight cap at 0.45. The condition "every blocking row passes on all three bases, from the repo, at exactly k = 1.3" is met again on this run.
- **D-51** (amends D-49: the Result carries the sentence, "We will check again" and the link, not the option buttons): confirmed. The SME confirmed it in `w4-r3-sme.md`.
- **SME side of D-49**: her acceptance depended on the rows on bases 1000 and 5000 in a Tester report (`w4-r2-sme.md`, section 6). This report carries them. No separate SME line on the 0.75 floor is recorded; I read her "every D-49 row" as accepting it. The SME may overrule.
- No gate limit was changed by me. D-49 changed what the precision row counts; the number is still 0.7.
- **Still owed**: DECISIONS itself does not carry these confirmations. D-52 still reads "DEF-07 stays an open S1 under D-49's hold" and "D-51 stays provisional". The PO copies them in a task that names the file.

## "Done when" from PLAN (as changed by DECISIONS)

### v0.2.0 Learning engine

| Criterion | Evidence | Pass? |
|---|---|---|
| The engine beats the ported planner: lower true E after the same minutes | 4.881 vs 5.260; better in 6 of 6 gate personas, 12 of 12 persona runs | Yes |
| Calibration error ≤ 0.05 | ECE 0.0156 | Yes |
| The goal planner flags dates that cannot be reached (D-07, D-49) | 0 of 1,515 unreachable dates on track; "not reachable" precision 0.747, recall 0.733; all 8 rows pass on 3 seed bases | Yes |
| Hand-built unit cases of D-49 (each S1 if it fails) | `goals.test.ts` passes | Yes |
| Quota audit (D-02 as amended) | Accepted on two documents. The count on the 61 mocks stays owed (DEF-05) | Yes |
| Golden parity on 20 synthetic histories (D-36) | `golden.test.ts` passes | Yes |

### v0.3.0 Redesign and first run

| Criterion | Evidence | Pass? |
|---|---|---|
| Screens at 1280x800 and 1024x640 pass UX and HCI review | Rounds 1 to 3 recorded by UX, HCI, PO and SME. Round 3: UX and SME no blocker; HCI and PO one blocker, the same one. Fixed in D-52, passes the reviewers' own check, shown in `w4-r4`; the PO recorded a look at three shots (`wave-4-po.md`) | Yes, see "Screens" |
| At most 4 actions to the first check statement; a plan after any exit from the check (D-03) | `first-run.spec.ts` passes | Yes |
| Personal content cut | Guard test passes (D-46); no learner file is tracked | Yes |
| Three inline hints (D-30) | In the `w4-r4` captures, both languages and sizes | Yes |
| Fit rule in the mock (UI-SPEC 4, D-11, D-44) | Every real figure statement fits (3,921 pairs, 3 text sizes, 2 windows, 0 misfits). The test's made-up worst case fails for one figure (DEF-40) | Yes, with DEF-40 |

### v0.4.0 Two languages

| Criterion | Evidence | Pass? |
|---|---|---|
| All strings extracted | `check-i18n`: 524 keys in both files, 0 errors, 0 warnings | Yes |
| No hard-coded strings (lint rule) | On as an error; lint passes | Yes |
| `why.it`, `notes.it`, `traps.it` | 6,984 of 6,984; 74 rules; trap classes present | Yes |
| SME audit, at most 2% errors after fixes, zero Class A (D-13) | Both Why files read in full, 6,993 rows each. Class A open: 0. Known errors left after fixes: 0 | Yes, see "Content" |
| Every Why of a figure statement checked in both languages with the figure open (D-13) | 3,921 figure rows in each audit; each part report says how the figure was seen | Yes |
| Language switch | `language.spec.ts` passes | Yes |
| Rules for a topic in both languages (US-22) | Both ship; English audited, 0 Class A | Yes |

### v0.5.0 Web

| Criterion | Evidence | Pass? |
|---|---|---|
| Installable from Edge/Chrome | `install.spec.ts` on a release build under `/via-libera/`: manifest valid, `start_url`, `scope` and `id` are `/via-libera/`, icons 192, 512 and maskable 512, a service worker controls the page, Chromium reports no installability error. Headless only | Yes (one manual install owed) |
| Works offline after first load | `offline.spec.ts` on the same build: load, offline, reload, practise | Yes |
| No third-party requests (network log) | `network.spec.ts` on the same build: full journey, every request to the app's own origin | Yes, 0 third-party hosts |
| Release build | `VL_RELEASE=1 VITE_BASE=/via-libera/ VITE_APP_VERSION=0.5.0 npm run build`: exit 0. `content/list-check.json` is dated 22/12/2026 | Yes |
| PWA on GitHub Pages | Not deployed: `https://abhishekpcnair.github.io/via-libera/` returns 404 (read today). Deploys only from the tag (D-26), and that deploy would be refused (DEF-34) | **No** |
| About, licences, privacy, SmartScreen help page | In the build; the network journey opens each one. No licence or copyright notice on the figures | Yes |

## Results

| Suite | Passed | Failed | Skipped | Time |
|---|---|---|---|---|
| `npm run typecheck` | pass | 0 | | 14 s |
| `npm run lint` | pass, 0 warnings | 0 | | 10 s |
| `npm run check-i18n` | 524 keys | 0 | | |
| `npm test` (32 files) | 553 | 0 | 8 | 56 s |
| Full gate run: `node tools/simulate.mjs --n 50 --seed-base 1000000 --workers 22 --out-dir … --strict` (870 learners) | 31 rows | 0; **exit 0** | | 544 s |
| Goal set, base 1000 and base 5000: `--sets goal --n 30` (180 learners each) | 8 goal rows each | 0 | | 203 s, 189 s |
| `npm run build` | pass | | | 8 s |
| Playwright in the repo (17 files, 33 tests) | 32 | **1** (DEF-40) | 0 | 3.0 min |
| `fit.spec.ts` at 1280x800, 30 repeats | 24 | 6 (5 DEF-40, 1 DEF-41) | | 6.7 min |
| Release build, base `/` | pass | | | 14 s |
| Smoke set (`--grep-invert @full`) on that release build | 10 | 0 | | 1.1 min |
| Release build, base `/via-libera/` | pass | | | 9 s |
| `@smoke` journeys on that release build | 5 | 0 | | 1.1 min |
| Real figure statements in the mock layout (my script, not in the repo): 3,921 pairs x 3 text sizes x 2 windows | 23,526 checks | 0 | | 7.5 min |
| CI `Main` on `11490cc` (last run; `bd6b7b3` changed reports only) | success | | | 1 min 40 s |
| CI `Release` on tags `v0.2.0`, `v0.3.0`, `v0.4.0` | success x 3 | | | 26, 19, 18 min |

- Skipped in `npm test`: 7 gate cases that run only in the full set (run above), and the owner `db.json` case (file absent, never committed).
- The quick set inside `npm test` still prints "Daily targets 74% to 82%, FAIL" without asserting it. The full set passes (76% to 84%). Reported only.
- The two goal-set runs exit 1 under `--strict`. The cause is the tool, not a gate: rows of the sets that were not run print "0.000 vs 0.000, FAIL" (DEF-36). All goal rows pass.
- In the three release runs the jobs "Release plan", "Engine gates (full run)" and "Web build + smoke" succeeded; "Windows installer" and "Deploy GitHub Pages" were skipped, as they should be before v0.5.0. Read by me with `gh run view`.
- No CI workflow runs the `@full` journeys on push or on a tag (only `e2e-manual.yml`). That is why DEF-40 was green everywhere until now.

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
| "Book the exam": true pass chance when shown | 0.966 (shown to 41 of 90) | ≥ 0.85 | Yes |
| 20,000 answers, ms per call | replay 199, answer 16, E 138, plan 57, goal 123 | < 500 | Yes |

Every number equals the run on `2164f6d`, as it must: the simulator is seeded and no code changed. Only the timings differ. The same command also exits 0 on a CI runner, three times (the release runs above).

### Goal rows of D-49, on the three seed bases

| Row | Limit | Base 1,000,000 (held-out, judged) | Base 1000 | Base 5000 |
|---|---|---|---|---|
| Unreachable dates shown on track | 0 | 0 of 1,515 | 0 of 1,508 | 0 of 1,486 |
| Clear cases not shown on track | all | 941 of 941 | 962 of 962 | 957 of 957 |
| Recall of "not on track" | ≥ 0.95 | 1.000 | 1.000 | 1.000 |
| Precision of "not reachable" | ≥ 0.7 | 0.747 (1,110 of 1,486) | 0.764 (1,097 of 1,435) | 0.744 (1,083 of 1,456) |
| Recall of "not reachable" | ≥ 0.7 | 0.733 | 0.727 | 0.729 |
| Clear cases shown "not reachable" | ≥ 0.75 | 719 of 941 = 0.764 | 745 of 962 = 0.774 | 735 of 957 = 0.768 |
| Clear cases with finite hours shown "not reachable" | ≥ 0.95 | 403 of 411 = 0.981 | 378 of 392 = 0.964 | 381 of 387 = 0.984 |
| "Tight" share of all goal reads | ≤ 0.45 | 0.398 | 0.407 | 0.403 |

- All 24 cells pass. The thinnest margins: clear cases on the held-out base (0.764 against 0.75) and finite hours on base 1000 (0.964 against 0.95).
- The held-out figures equal those written in D-49.

Reported with every gate run, as D-49 asks (held-out base):
- By probe day. Day 14: precision 0.776, recall 0.665, tight 48% of reads, 42% of tight truly unreachable. Day 35: 0.721, 0.812, 30%, 38%.
- Per persona, "not reachable" precision / recall, tight share: novice 0.784 / 0.797, 46%; returning 0.641 / 0.824, 39%; strong 0.429 / 1.000, 16%; irregular 0.954 / 0.632, 40%; weak on signs 0.723 / 0.821, 41%; fast forgetter 1.000 / 0.543, 46%.
- Tight dates that are truly unreachable: 41%. Clear cases shown tight: 222 of 941. Never-ready learners' dates shown tight: 214 of 530.
- Reachable dates: on track 19, tight 592, not reachable 376, of 987. At 1.4 × the ready day or later: 19, 270 and 85, of 374.
- The same date read the next day: 100 of 2,438 change state (4.1%). All 100 are between tight and not reachable. None crosses the on-track line.

What this means for the learner. It is a pass, not a clean result, as D-49 says:
- No date that cannot be reached is shown as fine.
- "Not reachable" is wrong about 1 time in 4.
- Only 19 of 987 reachable dates are shown on track. A learner with a comfortable date is still warned, now mostly with "tight" (DEF-31).

The held-out base has been read on every run since wave 2. D-49 rules that any later change to k, the margin, the split or the forecast is judged on a new base named before the run.

Other notes:
- The Result's range holds the true E in 71% of gate learners. Reported, not gated.
- Reliability: slightly too cautious at the top, as before.

## Budgets

| Budget | Measured | Limit | Pass? |
|---|---|---|---|
| Initial JS, gzip | 161 KB | 300 KB | Yes |
| Full offline cache | 4.9 MB (459 entries) | 8 MB | Yes |

`dist` of the release build is 5,252,301 bytes. Timings are not measured (gated at RC).

## Screens

### Recorded reviews (`docs/reviews/w4-*`)

| Round | Capture, commit | UX | HCI | PO | SME | Fixed in |
|---|---|---|---|---|---|---|
| 1 | `w4-r1`, `32145ef` | 3 blockers | 2 | 2 | 2 | D-50 |
| 2 | `w4-r2`, `09dc80b` | 2 blockers | 0 | 1 | 1 | D-51 |
| 3 | `w4-r3`, `1ba28a4` | 0 | 1 | 1 | 0 | D-52 |

- The blockers of rounds 1 and 2 are recorded as fixed on screen by the reviewers who raised them.
- Round 3 has one blocker, raised by HCI and the PO: after the Result link "See your options on Progress", the focused "Your goal" heading sat under the top bar.
- Both wrote the acceptance for it: the heading wholly below the bar at both sizes and in both languages, and a Tester check on it. The PO wrote: "With B1 fixed and shown in a capture, the PO accepts the screens."

### After round 3

- **Round 3 blocker: fixed.** `goal-fit.spec.ts` asserts the heading's top against the bar's real bottom at both sizes and in both languages. It passed in the full run today, and its 1280x800 case in 30 of 30 repeats. In the `w4-r4` capture (on `2164f6d`) the heading is at 80 or 81 px under a bar of about 60 px in all 32 cases.
- **The PO looked at `w4-r4`** and accepts the screens (`wave-4-po.md`, three shots by eye). HCI has not recorded a look.
- `w4-r4`, unchanged from the last report: axe 0 violations on 1,124 screens; 12,286 tab stops, only the skip link ever covered; 1,472 statement checks before an answer, 0 not fitting, 0 figures under 180 px; no running animation under reduced motion.
- The capture was not repeated on `bd6b7b3`. The only thing a learner would see differently is the version line in About ("0.4.0" in place of "Development build").

### New: the mock fit test fails now and then (DEF-40)

- `fit.spec.ts`, "largest text 1280x800", failed in the full run and in 5 of 30 repeats, always the same way: "the page scrolls 15px".
- Cause, seen in the screenshots and reproduced: the test puts the longest figure statement of the bank (217 characters) beside the figure of whichever statement the mock drew. With figure 292 (a tall post, 120 by 320) the figure fills the full height allowed, the "statement continues" line is added under it, and the page grows 15 px. The last row of the number grid touches the window edge. The mock draws at random, so the test fails only when figure 292 comes up.
- It is a made-up pair. Figure 292 has 10 statements; the longest has 120 characters and fits.
- Measured by me on every real pair: all 3,921 checked figure statements, each with its own figure, in the mock at Standard, Large and Larger text, at 1280x800 and 1024x640. **0 misfits** (no page scroll, nothing under the answers, no cut line, no figure under 180 px). The same script with the 217-character text beside each of the 408 figures finds figure 292 and only it, so the script does see the fault.
- Ruling: **minor, not a blocker.** No statement a learner can meet breaks the fit rule. The layout has a real weak spot (the cue line is not counted when the figure sets the height) and the test is red about 1 run in 6. The 1024x640 test passed 9 of 9.
- The code is the same as on `2164f6d` and on all three tags. The earlier runs passed by the luck of the draw.
- Also seen once in 30 repeats: the test timed out on "Next" ("element is not stable", then detached). Not reproduced. DEF-41.

### Still open on the screens, none blocking

- The focus ring on "Your goal" after a keyboard Enter on the Result link: the capture clicks with the mouse. Not checked.
- D-52 items no reviewer has seen on screen: the failed-mock line (the SME's own text), the 182 px statement area in the short mock layout, ink back links, and the Italian `reason.due` "Errori che tornano oggi.". The last is marked "SME to confirm" in D-52; no confirmation is recorded. It is wording, not an exam fact.
- Capture gaps listed by the reviewers: the goal "ready" state; Today on day 9 after "Keep my plan"; the goal card at Large and Larger text; an Italian date on the 1st; a crossing scene and a lettered panel at Larger text.
- `largest/it-1024x640/33-debrief-all-open`: "Practise these 18" off screen with every Why open at Larger text. Minor, reported before.

## Content

### Why, Italian (`docs/audits/why-it-2026-12-22.md`)

```json
{"checked":6993,"A":18,"B":32,"wrong":4,"miss":7}
```

- Every checked row read, no sample. 3,921 figure rows. 18 Class A and 32 Class B, all fixed. No polarity error among them.
- Checked by me today: 24 fix files hold 50 entries for 50 ids; all 50 are in `content/lang/it/why.json` word for word; the file has 6,984 ids, as the bank (D-01). The polarity test passes.

### Why, English (`docs/audits/why-en-2026-12-22.md`)

The figure handed to me matches the audit file:

```json
{"checked":6993,"A":53,"B":176,"fixed":229,"wrong":8,"miss":3}
```

- Every checked row read against statement, answer and figure. 3,921 figure rows. 53 Class A and 176 Class B, all fixed. A second SME rewrote 8 fixes and found 3 Class A the first had missed.
- Checked by me today: 24 fix files hold 229 entries for 229 ids; all 229 are in `content/lang/en/why.json` word for word.
- Before the fixes the English file had 53 Class A in 6,993 (0.8%) and 229 errors of both classes (3.3%). After the fixes no known error of either class is open. PLAN and D-13 judge the state after fixes.
- `content/lang/en/why.json` holds 7,130 ids; the bank has 6,984. The extra 146 are the unverified statements, which the app never shows (D-01). Reported only.

### Notes, trap words, figures

| Audit | Checked | Class A | Class B | Open |
|---|---|---|---|---|
| `notes.it`, `traps.it` (`notes-traps-it-2026-12-22.md`) | 175 items | 4 | 8 | 0 |
| `notes.en`, `traps.en` (`figures-2026-12-22.md`, part 2) | 74 rules, 61 words, 5 classes, 34 trap words | 0 | 2 | 0 |
| The 166 figures changed in D-47 (`figures-2026-12-22.md`, part 1) | 166 figures, 1,309 statements, rendered in two fonts | 0 | 3 | 0 |
| All 413 figures against their statements (`content/SOURCES.md`) | 413 | | | 378 passed as drawn, 35 fixed, 0 open |

- Ministry list check: `content/list-check.json`, dated 22/12/2026. The release build passes with it and `release.yml` sets `VL_RELEASE=1`.
- Figures licence: none named in About, Licences or `content/SOURCES.md` ("original drawings made for this app"). No notice was added. The owner has not decided.
- Personal data: no `db.json`, `deck.psv` or `progress.json` is tracked; the guard test passes.
- About still says the texts were "checked on samples". Both Why files have since been read in full. The sentence errs on the careful side; the SME may update it. Reported only.
- The four audit tables above are taken from the audit files as in the last report; I did not re-read the notes, trap and figure audits today.

### Limits of the audits, as I read them

- In the Italian audit a second reader found 7 of the 18 Class A; in the English one 3 of 53. A second pass still finds wrong rules, so some are likely left. Nobody has measured how many. The gate counts found errors after fixes and is met. A blind re-read of a fresh sample of 300 per file belongs to the content re-audit at v0.9.
- Most figures were "seen" as SVG source, not as a rendered picture (19 of 24 parts in Italian; each English part says which).
- All texts and both audits were made with AI help at build time. No driving instructor outside the team has read them.
- The portal PDF of the 2021 list was replaced on 21/09/2026 and has not been compared with the source (DEF-38).
- Answer-key questions raised by the audits are not settled (DEF-39).
- I checked that the fixes are applied, not that they are right.

## Defects

### Open

| Id | Severity | Title | Owner, due |
|---|---|---|---|
| DEF-34 | **Blocker for v0.5.0** | The `github-pages` environment has one deployment policy: branch `main`. The `pages` job of `release.yml` deploys from the tag ref, which matches no policy, so GitHub would refuse the deployment and the release run of `v0.5.0` would fail. Read again today with `gh api repos/…/environments/github-pages/deployment-branch-policies`: `total_count` 1, `name` "main", `type` "branch". Fix: add a tag policy `v*.*.*` to that environment. A pushed tag is never moved, so fix it before tagging. It is a repository setting; I did not change it | Repo owner, with BE; before the v0.5.0 tag |
| DEF-31 | Major, reported only (D-49 follow-up 1) | Reachable dates are still warned: 19 of 987 on track, 376 "not reachable"; at 1.4 × the ready day or later 19 and 85 of 374. The no-date window at the default profile is about eight months wide (D-51). Needs a measured target and a better far-date forecast, judged on a new held-out base | BE, SME informed; target before v1.0 |
| DEF-32 | Minor, reported only (D-49 follow-up 2) | "Not reachable" precision is 0.429 for the strong persona and 0.641 for returning | BE; before v1.0 |
| DEF-33 | Minor, reported only (D-49 follow-up 3) | Status flips: 4.1% of dates change state overnight, all between tight and not reachable, none across the on-track line. I ask for no hold rule. Stays in every gate report | BE, SME |
| DEF-35 | Minor | TEST-PLAN section 5 still has the single pre-D-49 row for the unreachable date (line 126). `LIMITS` and `gates.test.ts` already follow D-49 | Tester, in a task that names the file |
| DEF-36 | Minor | `simulate.mjs --sets goal --strict` exits 1: rows of the sets that were not run are printed as FAIL | BE |
| DEF-37 | Minor | In `release.yml` the smoke step builds again without `VL_RELEASE` and without the tag version (Playwright runs `vite build` unless `PW_NO_BUILD=1`), so the smoke set does not test the release build. The workflow is unchanged, so the three release runs had it too. Run by me on the release build: 10 of 10 pass | BE |
| DEF-38 | Minor | The portal PDF changed on 21/09/2026 and was not compared with `official-ab-2021.json`. Some studied statements may no longer be asked. Their answers stay correct | SME; before v1.0 |
| DEF-39 | Minor | SME leftovers from the audits: answer-key questions on rows 6288, 2401, 2411 and 2602; the Italian alt text of figure 53; "dosso" and "abbaglianti" translated differently in `gloss.json` and the notes; the English word sheet for "solo" repeats its gloss | SME |
| DEF-40 | Minor, **new** | Mock, Larger text, 1280x800: with a figure that fills the full figure height (figure 292) and a statement long enough to scroll, the "statement continues" line makes the page 15 px too tall. No real statement does this (3,921 pairs measured, 0 misfits). `fit.spec.ts` builds the pair itself and fails when the mock draws figure 292: about 1 run in 6. Fix the layout (count the cue line when the figure sets the height), then make the test try every figure, not the drawn ones | FE; before v0.9, where the full e2e set is a gate |
| DEF-41 | Minor, **new** | `fit.spec.ts` timed out once in 30 repeats waiting for "Next" to be stable. Not reproduced. Watch; no action until it shows again | Tester |
| DEF-05 | Minor | The count on the 61 mocks is owed (D-02 as amended) | SME, when the data arrives |

Process, not defects, still owed:
- The Tester's confirmations of D-49 and D-51 are not in DECISIONS (PO).
- The SME's word on the Italian `reason.due` (D-52).
- The `@full` journeys run in no automatic workflow. I ask BE for a nightly or per-push run of the full set; until then a full local run before each tag is the only check.

### Closed since the wave 3 and v0.5 reports

| Id | Title | Evidence |
|---|---|---|
| DEF-07 | Unreachable date: precision 0.610 against 0.7 | D-49 (three goal states, k = 1.3). Fresh full run exits 0, locally today and on CI three times; all 8 goal rows pass on bases 1000, 5000 and 1,000,000; the hand-built unit cases pass; the three states are on screen with icon, word and options (rounds 1 to 3, `w4-r4`). Its three follow-ups are DEF-31 to DEF-33 |
| DEF-22 | The `gates` and smoke jobs had never run on a tag | Three release runs, all green (`wave-4-po.md`; job results read by me today) |
| DEF-27 | No dated ministry list check; release build failed | `content/list-check.json` of 22/12/2026; `release.yml` sets `VL_RELEASE=1`; the release build exits 0 |
| DEF-28 | Content audits owed | English Why audited in full, 229 fixes applied; 166 figures re-checked; `notes.en` and `traps.en` audited |
| DEF-29 | `SOURCES.md` named MIT for the figures | The licence cell of the figure rows is empty; About names none |
| DEF-30 | v0.5 work not committed | Committed and pushed (`2363036`, `4f19beb`, `7b30ad9`); `Main` green; working tree clean |

Open blockers: **1** (v0.5.0 only). Open majors: 1. Open minors: 10.

## Not tested, and why

- The live site: not deployed (404). The `@smoke` set against the live URL waits for the deploy.
- Install prompt in a real Edge or Chrome window: headless only. Owed once the site is live.
- The Pages job on a real tag: it has never run. DEF-34 says how it would end.
- A new capture on `bd6b7b3`: not made; `w4-r4` on `2164f6d` stands (same code, other version number).
- The focus ring on "Your goal" after pressing Enter on the Result link.
- A by-eye read of `w4-r4` beyond the shots named in the two wave 4 reports.
- The mock fit for statements without a figure: only the test's five longest, at Larger text (they pass).
- 1366x625, 390x844, 200% zoom, screen reader, timings: as in wave 3.
- Windows shell and updater: due at v0.6.
- The owner history: file absent, never committed.
- Real learners: none. Every gate number comes from simulated learners that share the engine's model shape.

## Risks accepted

None accepted by anyone yet. Known and open:
- The simulator shares the engine's model shape.
- "Not reachable" is wrong about 1 time in 4, and most reachable dates are still warned (DEF-31).
- Explanations in both languages were written and audited with AI help; a second pass still found Class A errors.
- The exam counts per topic rest on two documents, not on counted exam sheets.
- The 2021 list on the portal changed in September 2026 and was not compared (DEF-38).
- The figures have no licence yet; the owner has not decided.
- The full e2e set runs only by hand, so a red `@full` test can sit unseen (DEF-40 did).

## Conditions

**v0.2.0, v0.3.0, v0.4.0 (GO, tagged):** nothing blocks them. Left to do, none of it moves a tag:
1. The PO records the Tester's confirmations of D-49 and D-51 in DECISIONS.
2. The SME confirms the Italian `reason.due` text.
3. FE fixes DEF-40 as normal work.

**v0.5.0 (NO-GO), to turn it, in this order:**
1. DEF-34: a tag policy `v*.*.*` on the `github-pages` environment, set by the repo owner and shown by the same `gh api` call.
2. The ministry list check repeated on the day of the release (D-17). Today's is dated 22/12/2026.
3. A full local e2e run green on the release commit, or DEF-40 fixed first (the `@full` set is not in the release workflow).
4. Then: release commit, PO sign-off, tag, release run green, the live URL serves the app, the `@smoke` set passes against it, one manual install in Edge or Chrome.

```json
{"v0.2.0":"GO","v0.3.0":"GO","v0.4.0":"GO","v0.5.0":"NO-GO","blocking":["DEF-34: github-pages environment allows deployments from branch main only; the Pages deploy from tag v0.5.0 would be refused"]}
```

## Release day (23/12/2026, v0.5.0)

Run by the Tester and BE in WSL (`~/via-libera`, node 22.11) on commit `79e62c1`, which is also `origin/main`. Logs: `test-results/release-day/` (git-ignored). Tags were not made or moved.

### Verdict

| Version | Verdict | Main reason |
|---|---|---|
| **v0.5.0** | **GO** | DEF-34 is closed: the `github-pages` environment now also accepts tags `v*.*.*`. The ministry list check was repeated today and passes. DEF-40 is fixed, and a new defect found today (DEF-42) is fixed. Two full local e2e runs on a release build pass, 33 of 33. `Main` is green on `79e62c1` |

- Tester veto: **0 open blockers.**
- Still to do, in this order, none of it before the tag: release commit (version 0.5.0 in `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`), PO sign-off, tag `v0.5.0`, release run green, the live URL serves the app, manifest and service worker, the `@smoke` set against the live URL, one manual install in Edge or Chrome. If the tag's release run fails, it is fixed and released as v0.5.1. The tag is not moved.

### 1. Deployment policy (DEF-34)

`gh api repos/abhishekpcnair/via-libera/environments/github-pages/deployment-branch-policies`, read today:

```json
{"total_count":2,"branch_policies":[{"id":71855842,"name":"main","type":"branch"},{"id":72252333,"name":"v*.*.*","type":"tag"}]}
```

- The environment has one protection rule, the branch policy (`custom_branch_policies: true`), and no required reviewer or wait timer. Pages is set to build from a workflow (`build_type: workflow`).
- `release.yml` triggers on tags `v*.*.*`, the same pattern, and the `pages` job runs from the tag ref. The deployment will be accepted. **DEF-34 closed.** The repo owner made the change; I only read it.
- The Windows job runs only from v0.6.0 (`meta` step), so the v0.5.0 run is plan, gates, web build and smoke, and Pages.

### 2. Ministry list check (D-17)

Repeated today the same way as on 22/12 (the sources and checks recorded in `content/list-check.json`):

| Check, 23/12/2026 | Result |
|---|---|
| Portal list page (`listati-quiz-patenti`) | HTTP 200, marked "aggiornamento: 30-10-2026", as yesterday. No mention of 2024, circolare 19281 or a new AB list |
| AB links on that page | The "Patenti AB" heading links to `210926_Conseguimento A-B italiano.pdf` (the 2021 list); "Patenti AB (italiano)" links to `Conseguimento A-B Italiano.pdf` in another folder. The check of 22/12 named only the first |
| The two AB PDFs, downloaded | Both 25,185,962 bytes; Last-Modified 21/09/2026 and 30/10/2026. They differ in 80 bytes, all in the PDF info dictionary (creation and change dates 17/09 and 29/10/2026) and the trailer ID; no page object differs. The second file is the same list, re-issued |
| MIT page of circolare 19281 of 05/07/2024 | HTTP 200; published 17/07/2024, last changed 18/07/2024; no date from which the 2024 list is used at exams |
| Web search | No ministry act putting the 2024 list into use. Secondary sources still say it is not in use |

- The check passes: the list published for the AB exam is still the 2021 list. I set `checkedOn` to 2026-12-23 and recorded the second link and the PDF comparison in `checks`. `npm run content` rebuilt `content/manifest.json` (`listCheckedOn` 2026-12-23) and the date line in `content/SOURCES.md`. Commit `3363564`.
- Not checked, as before: the text of the portal PDF against `official-ab-2021.json` (DEF-38 stays open), and the circular's PDF attachment.
- This is a content check owned by the SME (D-17). I repeated it as written; the SME may re-read it.

### 3. DEF-40 fixed (commit `e3f6e25`)

- Cause, as in the rerun: when the statement scrolls, the cue line "The statement continues" and its gap are added above the answers, but a figure beside the text could still take the full `--fig-max`. With figure 292 (a tall post) at Larger text the page grew 15 px.
- Fix: while the statement scrolls, the mock lowers `--fig-max` by the cue's height and gap (`.cued` in `Mock.module.css`). Only a figure taller than the new limit changes; the 180 px floor stays. No gate limit or spec text changed.
- Test: `fit.spec.ts` now puts the longest figure statement beside **every figure of the bank** in turn (408), not only the figures the mock draws, and fails if the mock drew no figure statement.
- Proof the test sees the fault: on the code before the fix, the new test fails at once at 1280x800 with "figure 292: the page scrolls 15px", every run. With the fix: 10 of 10 passes (`--repeat-each 5`, both sizes).
- **DEF-40 closed.** DEF-41 (one timeout in 30) was not seen again in 14 runs of `fit.spec.ts` today (10 repeats and 4 in the two full runs); it stays open to watch.

### 4. New today: DEF-42, found and fixed (commit `79e62c1`)

- Found in the first full e2e run today: `backup.spec.ts` (`@smoke`) failed, "This copy holds 10 answers" where it expects at least 60. Repeated: 5 of 10 failed, and 5 of 8 on the clean `6ffabab`, so the fault was already there.
- Cause: the saved copy held all 70 answers, but one check answer had a negative time (−910 to −976 ms). The import refuses a session with an event under 0 ms, so the whole first check was dropped from the restore. The screens timed each answer with `Date.now()`, the wall clock. The WSL clock steps back about every 31 s today (`systemd-resolved: Clock change detected`), and a step between showing a statement and answering it gives a negative time. A clock that NTP or the learner sets back does the same on a real device.
- What it means for the learner: a backup made after such an answer silently loses that whole session on restore (the copy holds it, the restore skips it with a problem line). Severity: **major**, data loss on restore, no wrong exam fact.
- Fix: the check, practice and mock screens time answers with `performance.now()` (monotonic); `api.answer` never stores a time below 0; reading a backup turns a negative time into 0, so a copy made before the fix restores in full. New unit case in `tests/store/backup.test.ts`.
- After the fix: `backup.spec.ts` 10 of 10 passes while the clock stepped 9 times in 5 minutes.
- Backward compatibility: existing copies restore as before, plus the sessions that were dropped. No format change. **DEF-42 closed.**

### 5. Results on `79e62c1`

| Suite | Passed | Failed | Skipped | Time |
|---|---|---|---|---|
| `npm run typecheck` | pass | 0 | | |
| `npm run lint` | pass, 0 warnings | 0 | | 9 s |
| `npm run check-i18n` | 524 keys, 0 errors, 0 warnings | 0 | | |
| `npm test` (32 files) | 554 | 0 | 8 | 38 s |
| `VL_RELEASE=1 VITE_BASE=/via-libera/ VITE_APP_VERSION=0.5.0 npm run build` | exit 0 | | | 9 s |
| `VL_RELEASE=1 VITE_BASE=/ VITE_APP_VERSION=0.5.0 npm run build`; `dist/content/manifest.json` has `listCheckedOn` 2026-12-23 | exit 0 | | | 9 s |
| Full local e2e (17 files, 33 tests, `@full` included) on that release build, `PW_NO_BUILD=1`, run 1 | 33 | 0 | 0 | 3.7 min |
| The same, run 2 | 33 | 0 | 0 | 3.7 min |
| `fit.spec.ts`, 5 repeats each size | 10 | 0 | | 3.7 min |
| `backup.spec.ts`, 10 repeats | 10 | 0 | | 2.2 min |
| CI `Main` on `79e62c1` (run 51275651164) | success | | | 1 min 49 s |

- The full e2e set includes `install.spec.ts`, `offline.spec.ts` and `network.spec.ts`, the three v0.5.0 checks, on a release build: all pass.
- The full gate run was not repeated: no engine, model or content-bank file changed since `bd6b7b3` (the fixes touch screens, the answer timing and backup reading). The tag's release run repeats it on CI.
- `release.yml` is unchanged, so DEF-37 stands: its smoke step builds again without `VL_RELEASE`. The full set above ran on a release build.
- The live site still returns 404, as it must before the tag.

### v0.5.0 conditions

| Condition (rerun "Conditions", PO "Second pass") | State |
|---|---|
| DEF-34: tag policy `v*.*.*` on `github-pages`, shown by the `gh api` call | **Met** (section 1) |
| Tester reads the policy and rules | **Met**: GO |
| Ministry list check repeated on the release day (D-17) | **Met**: 23/12/2026 (section 2) |
| A full local e2e run green on the release commit, or DEF-40 fixed first | **Met**: DEF-40 fixed, and the full set green twice on `79e62c1`. The release commit changes only the three version fields; if it changes anything else, run the full set again before the tag |
| Install, offline, no third-party requests on a release build | **Met** |
| No open blocker | **Met**: DEF-34, DEF-40, DEF-42 closed |
| Release commit, PO sign-off, tag, release run, live checks, manual install | Owed, after this report |

### Defects changed today

| Id | Severity | State |
|---|---|---|
| DEF-34 | Blocker for v0.5.0 | **Closed**: tag policy `v*.*.*` added by the repo owner |
| DEF-40 | Minor | **Closed**: `e3f6e25`; the test tries every figure |
| DEF-42 | Major, **new** | **Closed**: `79e62c1`. A clock that steps back gave a negative answer time, and the restore dropped that whole session |
| DEF-41 | Minor | Open, watch: not seen in 14 runs today |

Other open defects are as in the rerun above (DEF-05, DEF-31 to DEF-33, DEF-35 to DEF-39). None blocks v0.5.0.

- No gate limit was changed, so no DECISIONS entry was needed. The new import rule (a negative time reads as 0) is a bug fix with no change to scope or content. The PO may record it.
- No personal data, key or learner file was added; no licence or copyright notice was added to the figures.

```json
{"v0.5.0":"GO","commit":"79e62c1","blocking":[],"owed_after_tag":["release commit 0.5.0","PO sign-off","tag v0.5.0","release run green","live URL serves the app","@smoke against the live URL","one manual install in Edge or Chrome"]}
```
