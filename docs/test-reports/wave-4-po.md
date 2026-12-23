# PO report: wave 4 (22/12/2026)

Based on the Tester's report `docs/test-reports/wave-4.md` (commit `2164f6d`), the round 1 to 3 reviews in `docs/reviews/w4-*`, the capture `test-results/w4-r4` and DECISIONS up to D-52.

Read again at 19:14 against the Tester's rerun of `wave-4.md` on `bd6b7b3` (commit `4df9741`). The section "Second pass" below records it. Nothing above it changes.

## Sign-off

| Version | Tester | SME veto | PO | Tag | Release commit | Release run |
|---|---|---|---|---|---|---|
| v0.2.0 | GO | none | **Signed off** | `v0.2.0` | `e707ecd` | 51094940708, success, 26 min |
| v0.3.0 | GO | none | **Signed off** | `v0.3.0` | `f506526` | 51101090624, success, 19 min |
| v0.4.0 | GO | none | **Signed off** | `v0.4.0` | `11490cc` | 51105560956, success, 18 min |
| v0.5.0 | GO (release day) | none | **Signed off** | `v0.5.0` | `3a9ab2c` | 51276892576, success, Pages deployed |

- Each tag is annotated, sits on its own commit "chore: release vX.Y.Z" and was pushed only after the run of the tag before it was green.
- Each release commit sets the version in `package.json`, `package-lock.json` (the two root version fields, kept in step by `npm version`) and `src-tauri/Cargo.toml`.
- v0.2.0 to v0.4.0 publish nothing: in all three runs the Windows and Pages jobs were skipped.
- v0.5.0 is the first release that publishes: its run deployed Pages, and the Windows job was skipped as planned (it starts at v0.6.0). The live URL returns 200 with the app.
- `Main` is green on all three release commits.
- No tag was moved.

## First real runs of the release jobs

These were the first runs of `release.yml` on a tag (DEF-22).

| Tag | Release plan | Engine gates (full run, `--strict`) | Web build + smoke |
|---|---|---|---|
| v0.2.0 | success | success, 22 min | success, 3.5 min |
| v0.3.0 | success | success, 15 min | success, 3 min |
| v0.4.0 | success | success, 14.5 min | success, 2.5 min |

- The gate job exits 0 on a CI runner, three times, on the held-out base. It is far inside its 300-minute limit.
- The tag and `package.json` check passed each time.
- DEF-37 stands: the smoke step builds again without `VL_RELEASE` and the tag version.

## v0.3.0: the PO's look at `w4-r4`

My round 3 note said: "With B1 fixed and shown in a capture, the PO accepts the screens."

Seen by eye in `test-results/w4-r4`:
- `states/en-1024x640/B-goal/09-progress-goal-from-result-tight`
- `states/it-1280x800/B-goal/21-progress-goal-from-result-not-reachable`
- `states/it-1024x640/B-goal/17-progress-goal-from-result-not-reachable-high`

In all three the heading "Your goal" / "Il tuo obiettivo" is wholly below the top bar, with the state card and its options under it. B1 is fixed. The PO accepts the screens.

Not seen by me: the other 29 `progress-goal-from-result-*` shots (the Tester's table gives the heading at 80 or 81 px in all 32), and the focus ring after a keyboard Enter on the Result link.

## v0.5.0: why not

- The Tester's verdict is NO-GO and the Tester has a veto on release blockers. I do not tag against it.
- DEF-34 is still open. Read again today after the v0.4.0 run: the `github-pages` environment has one deployment policy, branch `main`. The Pages job would run from the tag ref and be refused.
- A pushed tag is never moved, so the tag waits for the fix.
- The other three v0.5.0 checks pass on a release build (install, offline, no third-party requests), as the Tester reports.

To turn it, in this order:
1. The repo owner adds a tag policy `v*.*.*` to the `github-pages` environment (BE prepares the command). It is a repository setting, not a file; nobody on the team changed it in this wave.
2. The Tester reads the policy with the same `gh api` call and rules GO.
3. The ministry list check is repeated on the release day (D-17).
4. Release commit, tag `v0.5.0`, release run green, then the live checks below.

## Live results

None. The site is not deployed. After the release, see `v0.5-live.md` (23/12/2026): live, smoke 1 of 5, DEF-43.

| Check | Result |
|---|---|
| `https://abhishekpcnair.github.io/via-libera/` | 404 (22/12/2026, after the v0.4.0 run and again at 19:14) |
| App, manifest and service worker served | Not run |
| `@smoke` e2e set against the live URL | Not run |
| One manual install in Edge or Chrome | Owed |

## Conditions of the Tester, and where they stand

| Condition | State |
|---|---|
| Release commit per tag | Done |
| PO sign-off, in order | Done for v0.2.0 to v0.4.0 |
| PO looks at `w4-r4` before v0.3.0 | Done, above |
| SME confirms the Italian `reason.due` "Errori che tornano oggi." | **Not recorded.** It is wording, not an exam fact, and the SME raised no veto. I tagged v0.3.0 with it open. The SME may still ask for another text; that would be a later fix, not a moved tag |
| Tester's confirmations of D-49 and D-51 copied into DECISIONS | **Owed.** `docs/DECISIONS.md` was not in this task's files. The confirmations are on record in `wave-4.md` |
| Release run green before the next tag | Done, three times |

## PO decisions in this report

- v0.2.0, v0.3.0 and v0.4.0 are signed off and tagged.
- v0.5.0 is not signed off. DEF-34 blocks it.
- No gate limit was changed.
- Figures licence: no notice added. The owner has not decided.
- No learner data was added to the repo.

## Second pass, on the Tester's rerun (`bd6b7b3`)

The Tester ran everything again on `bd6b7b3` and the verdicts are the same: v0.2.0, v0.3.0 and v0.4.0 GO, v0.5.0 NO-GO. No SME veto is recorded.

| Check, read by me at 19:14 | Result |
|---|---|
| Tags on `origin` | `v0.2.0` on `e707ecd`, `v0.3.0` on `f506526`, `v0.4.0` on `11490cc`, all annotated. No `v0.5.0` |
| Versions in `package.json` and `src-tauri/Cargo.toml` | 0.4.0 |
| `github-pages` deployment policies (`gh api …/deployment-branch-policies`) | `total_count` 1: branch `main`. No tag policy. DEF-34 open |
| `https://abhishekpcnair.github.io/via-libera/` | 404 |
| Working tree | clean; `main` equals `origin/main` |

- Nothing was tagged in this pass. v0.2.0 to v0.4.0 were already tagged and no pushed tag is moved. v0.5.0 stays untagged: the Tester's NO-GO stands and I do not tag against it.
- I did not change the `github-pages` environment. It is a repository setting and belongs to the repo owner.
- No release commit for v0.5.0 was made, so the versions stay at 0.4.0.
- New minor defects from the rerun, neither blocking a tagged version: DEF-40 (the made-up worst case of `fit.spec.ts` fails with figure 292, about 1 run in 6; 0 misfits on the 3,921 real figure statements) and DEF-41 (one timeout in 30 repeats, not reproduced). I accept the Tester's ruling of minor for both.
- The Tester adds one condition for v0.5.0: a full local e2e run green on the release commit, or DEF-40 fixed first, because the `@full` set runs in no workflow. I take it as a condition of my sign-off.

Order to turn v0.5.0, as it now stands:
1. Repo owner: add the tag policy `v*.*.*` to the `github-pages` environment (DEF-34).
2. Tester: read the policy with the same `gh api` call and rule GO.
3. Ministry list check repeated on the release day (D-17).
4. FE fixes DEF-40, or a full local e2e run is green on the release commit.
5. Release commit, tag `v0.5.0`, release run green, live URL serves the app, manifest and service worker, `@smoke` set against the live URL, one manual install in Edge or Chrome.

## Open, carried to the next wave

| Item | Owner | Ref |
|---|---|---|
| Tag policy on the `github-pages` environment | Repo owner, BE | DEF-34 |
| D-49 and D-51 confirmations into DECISIONS | PO, in a task that names the file | |
| SME word on the Italian `reason.due` | SME | D-52 |
| Reachable dates still warned; needs a measured target and a new held-out base | BE, SME | DEF-31 |
| "Not reachable" precision for the strong and returning personas; overnight state flips | BE | DEF-32, DEF-33 |
| TEST-PLAN section 5 still has the pre-D-49 row | Tester | DEF-35 |
| `simulate.mjs --sets goal --strict` exits 1 | BE | DEF-36 |
| Smoke step does not test the release build | BE | DEF-37 |
| Portal PDF of 21/09/2026 not compared with the 2021 source | SME | DEF-38 |
| Answer-key questions and small content leftovers | SME | DEF-39 |
| Count on the 61 mocks | SME | DEF-05 |
| PRD US-15 edit (installer and update check move to v0.6) | PO | |
| Mock fit with a full-height figure and a scrolling statement; flaky test | FE | DEF-40 |
| One timeout of `fit.spec.ts` in 30 repeats | Tester | DEF-41 |
| The `@full` journeys run in no automatic workflow | BE | |
| Capture gaps: goal "ready" state, day 9 after "Keep my plan", goal card at Large and Larger text, an Italian date on the 1st, crossing scene at Larger text | Tester | |

## Risks, known and not accepted

As listed by the Tester. The ones I weigh most:
- Every gate number comes from simulated learners that share the engine's model shape. No real learner has used the app.
- "Not reachable" is wrong about 1 time in 4, and only 19 of 987 reachable dates are shown on track (DEF-31).
- Explanations in both languages were written and audited with machine help at build time; a second pass still found Class A errors. No driving instructor outside the team has read them.
- The figures have no licence yet.

```json
{"tagged":["v0.2.0","v0.3.0","v0.4.0"],"not_tagged":["v0.5.0"],"blocking":["DEF-34: github-pages environment allows deployments from branch main only"],"live":"not deployed (404)"}
```

## v0.5.1 (23/12/2026)

- DEF-43 is fixed (`0782e96`). A late language pack no longer takes the first run back to Setup or Today. Welcome now navigates only while the learner is still on Welcome.
- A new `@smoke` e2e case holds the language pack until the learner has moved on. `PW_BASE_URL` lets the smoke set run from the repo against the live URL (`1b6bb9f`).
- `docs/reviews/parent-model-reuse.md` is committed (`c813adf`).
- Release commit `fd1c275`, annotated tag `v0.5.1`, release run 51294424734 green. Pages serves 0.5.1.
- `@smoke` against the live URL: 5 of 5 runs, 35 of 35 tests. The Tester's blocker for the live sign-off is closed. Details: `v0.5-live.md`.
- Still owed: one manual install in Edge or Chrome by a person, DEF-44 measured on a phone, and the README status line.

```json
{"tagged":["v0.5.1"],"commit":"fd1c275","live":"0.5.1","live_smoke":"5/5","blocking":[],"owed":["manual install in Edge or Chrome","DEF-44 on a phone","README status line"]}
```
