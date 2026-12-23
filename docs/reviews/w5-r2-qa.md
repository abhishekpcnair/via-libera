# w5-r2 review: Tester (v0.6 round 2: coverage, flakiness, gates, release readiness of v0.6.0)

Read at `f5a4c68` (main): the round-1 fixes `9a6486b..f5a4c68` (D-59, `docs/test-reports/v0.6-r1-fixes.md`), against
`docs/reviews/w5-r1-qa.md`, D-08, D-26, D-53, D-54, D-58, D-59, `docs/test-reports/wave-4.md`, `wave-4-po.md` and
`docs/reviews/parent-model-reuse.md`.

Run by me in WSL (node 22), working tree clean before and after:
- `npm run typecheck`, `npm run lint`, `tsc -p tests/windows`: clean.
- `npx vitest run`, 5 plain runs in a row: 46 files, 681 passed, 8 skipped, exit 0 each time. No "Errors 1 error" this
  round (M6 is still not explained). Stress replay read 1,307 ms in a plain run against the 1,500 ms limit (M5).
- `PW_LOCAL=1 npx playwright test tests/e2e/windows-app.spec.ts`, 33 runs of the W5 Help test and 3 of every other test
  in the file: 4 failures, all in the W5 Help test, all `ERR_CONNECTION_REFUSED` console errors (see the minors).
- I did not re-run the gates. Nothing in the engine changed since round 1 (`git diff 6fc217b..f5a4c68 -- src/model tools`
  is empty), so my base 1,000,000 run from round 1 still holds.
- I read `release.yml`, `release-plan.mjs`, `updater.ts`, `UpdatePanel.tsx`, `tests/windows/*` and stepped through each
  update job, phase by phase, against the updater's state rules. Nothing ran on Windows (D-26).

## Verdict

**`v0.6.0-rc.1`: NO-GO. `v0.6.0`: NO-GO.**

- Round 1 B1 to B5: **closed** (table below).
- New blockers: 2. B1 stops the rehearsal on the rc tag. B2 stops the proof on v0.6.1, and its fix has to be in v0.6.0's
  code, because the published 0.6.0 is the "from" side of the proof and of every user's first update.
- Majors: M1 to M4 from round 1 are still open and still gate the tag. Without them a W2 step passes without testing
  anything, and that would waste the rc. Two new majors (M11, M12) and the round-1 M5 to M10, which still need owners.

The rc is worth tagging only once B1 and M1 to M4 are fixed. B2 and M11 can land in the same PR, so 0.6.0 is not tagged
twice.

## Round 1 blockers

| R1 | Status | Evidence |
|---|---|---|
| B1 S0 not on main | Closed | `src/platform/windows.ts`, the `api.ts` seam, `Today.tsx` slot, `main.tsx` `startUpdateChecks`, 13 `update.*` / updates keys in `en.json` and `it.json`. The strings match `tests/windows/app.ts:223-231` exactly. UX and SME confirm the strings in their round 2. |
| B2 W3 not built | Closed | `updater.ts`, `UpdatePanel.tsx`, `updater.test.ts` (13), `UpdateNotice.test.tsx` (14), `windows-app.spec.ts` (6). The updater plugins load only behind `isWindowsApp()`. |
| B3 W5 | Closed | `INSTALLER_URL` is the stable `ViaLibera-setup.exe` link. The W5 e2e test checks the href, the 3 numbered steps, the Updates line and that the link is in view at 1024×640. |
| B4 no frozen-origin test | Closed | `tauri-conf.test.ts` (7 tests) runs on PR CI (`pr.yml:60-61`) and in `npm test`. I did not re-run the four red runs; the fixes report lists them. |
| B5 release plan gap | Closed | `release-plan.mjs` and 11 cases in `release-plan.test.ts`. I traced "0.6.0 failed, then 0.6.1" (rehearsal, no proof) and "0.6.0 published, then 0.6.1" (proof from 0.6.0) by hand. Both are right. See M12 for the case it does not cover. |

## Blockers

### B1 The rehearsal's positive phase cannot pass after the negative control

- **Where**: `tests/windows/update.spec.ts:41-44`, `tests/windows/app.ts:234-236`, `src/platform/UpdatePanel.tsx:39-47`,
  `src/platform/updater.ts:119-142`, `release.yml:316-337`.
- **What**: the negative step ends with the app still running, in state `failed`. The positive step attaches to that same
  app (`startApp` does nothing while CDP answers). It then calls `checkForUpdates`, which clicks "Check for updates".
  In state `failed` (and in `ready`) About shows only "Update" (`UpdatePanel.tsx:39`), so the click waits until the test
  times out. A reload does not help either. `updateCheckedOn` is today and `updateFound` is B, so `autoCheck`
  (`updater.ts:81-85`) restores `ready`, and About again shows "Update" and no "Check for updates".
- **Second defect, in the app**: the `catch` in `installUpdate` (`updater.ts:139-141`) keeps `pending`. A press of "Update"
  after a failure downloads again with the same update handle, so with the signature of the first manifest. Even if the test
  pressed "Update", the positive phase would still fail on the old signature. A learner who sees "Try again later" gets no
  new check until the app restarts.
- **Why it blocks**: `update-rehearsal` fails on every run, so `publish` never runs and the rc stays a draft. The whole
  point of R1 (D-59) is lost, and so is the rc number.
- **Done when**:
  - `installUpdate` clears `pending` on failure, so "Update" after "The update did not finish" asks the endpoint again.
    A unit test covers it: a first manifest with a bad signature, a second one with a good signature, and "Update" twice
    in one session installs the second.
  - The test helper reads the state About is in. If "Update" shows with "Version X is ready.", the helper uses that line
    and does not click "Check for updates". Or the positive phase restarts the app first and expects "Version B is ready."
  - `windows-app.spec.ts` gets the negative-then-positive sequence over the stand-in bridge, so it runs on Linux before
    the rc.

### B2 The update proof cannot pass either, and its fix belongs in 0.6.0

- **Where**: `update.spec.ts:16-24` and `:43`, `updater.ts:81-87`, `release.yml:531-538`.
- **What**: `update-proof` runs after `publish`, so at the seed step `releases/latest` is already VL_TO. The fresh 0.6.0
  install's launch check finds VL_TO and goes to `ready`. The positive phase then looks for "Check for updates", which
  About does not show in `ready`. It fails as in B1.
- **Why it blocks v0.6.0**: the test fix alone makes the proof pass. But the "from" app in the proof, and in every learner's
  first update, is the published 0.6.0 build, and its updater cannot be changed after it ships. Any updater fix (B1's
  `pending`, M13) has to be in the v0.6.0 tag.
- **Done when**: B1's helper handles a check that has already found the update. The seed phase records the state the launch
  check reached in `state.json`. The proof summary prints that state, so a failure points either at the launch check or
  at "Update".

## Majors

### Still open from round 1, and still gating the tag (no change since round 1)

| R1 | Where now | Note for round 2 |
|---|---|---|
| M1 W2.6 offline check proves nothing | `smoke.spec.ts:70-87` | Now confirmed from the code: `autoCheck` returns at `updater.ts:81` because W2.4 already checked that day. The W2.6 relaunch makes no request, so nothing gets blocked. Clear `updateCheckedOn` before the relaunch. Then assert that it is set again, and that the state is `offline` (About line "Could not check. Are you online?"). Only after that assert that no notice and no alert show. |
| M2 request log misses every boot | `app.ts:98` | Unchanged. `docs/WINDOWS.md:55` still claims "the whole smoke run". |
| M3 W2.5 fallback rule not measurable | `release.yml:229-230` | Unchanged: no `--repeat-each 5`. |
| M4 WINDOWS.md claims | `docs/WINDOWS.md` | Partly fixed (the Updates lines now name their tests). Still open: `:36` (1100 by 680; the test checks only ≥ 1024 × 640 at `smoke.spec.ts:29-30`), `:37` (front window not tested), `:50` ("Nothing is sent anywhere" contradicts `:67`), `:55` (M2), `:84` (M1). The IT section has to change with each one. |

### New

**M11 W3.3 cannot fail for a broken updater on the rc or on v0.6.0** (`smoke.spec.ts:107-112`, `updater.ts:63-65`)
- Every check failure is `offline` (D-59). On `v0.6.0-rc.1` and `v0.6.0` no non-prerelease release exists, so the real
  endpoint returns 404, and W3.3 accepts "Could not check" as a pass. A bad pubkey, a TLS error or a broken redirect
  would read the same. The HTTPS path through GitHub's redirect is first used by `update-proof`, after 0.6.1 is public.
- Fix (owner BE): the step curls the endpoint first. On 200 it requires "You have the latest version."; on 404 it accepts
  `offline` and writes "real endpoint not testable before the first release" to the summary. `WINDOWS.md` "Known risks"
  names the gap. The rehearsal already covers signature checking and install over a local HTTP endpoint.

**M12 A failed update proof leaves the next patch without a proof** (`release-plan.mjs:56-63`, D-59 Decision, Release plan)
- `update-proof` always runs after `publish`, so a proof can only fail on a release that is already public. Say the v0.6.1
  proof fails. Then 0.6.0 and 0.6.1 are both published, the 0.6.2 plan sees two releases, and the proof is skipped with
  only a `::notice::`. D-59's "the next patch proves again" holds only for a tag that failed before `publish`, and on such
  a tag the proof never ran.
- Fix (owner BE, PO records it): the plan runs the proof while no `update-proof` job of this minor has succeeded. It can
  read that with `gh api …/actions/runs` and the jobs filtered on name. Or D-59 says plainly that after a red proof the PO
  sets `VL_UPDATE_PROOF=true` before the next tag. Either way, a red `update-proof` opens an S1 defect the same day.

### Round 1, can ship with an owner, still not recorded

M5 to M9 were given defect numbers DEF-45 to DEF-49 in round 1. None of them is in any doc yet
(`grep DEF-4[5-9] docs` finds only my round-1 file), and none has an owner on record.

- **M5 stress timing (DEF-46)**: worse margin this round, 1,307 ms against 1,500 ms in a plain run (round 1: 1,027 ms). The
  tag's `web` job runs it on a 4-core runner.
- **M6 unhandled error (DEF-47)**: 0 of 5 this round, 1 of 7 in round 1. Not explained.
- **M7 re-ask out of the gates (DEF-45)**: TEST-PLAN section 5 still does not say that the gate learners do not take the
  re-ask.
- **M8 proof hash lookup (DEF-48)**: `release.yml:505` still uses `gh run list --status success`. A red `pages` job on
  v0.6.0 (as DEF-34 on v0.5.0) breaks the v0.6.1 proof. `SHA256SUMS` is still not a Release asset.
- **M9 exact Progress compare in the proof (DEF-49)**: `update.spec.ts:58`. Unchanged.
- **M10 PO docs**: still missing.
  - No TEST-PLAN rows for the `release.yml` step names. `TEST-PLAN.md:15` and `:92` still describe the D-08 pipeline.
  - `README.md:16` still says "coming with v0.6" and links the Releases page, not the stable installer.
  - No RELEASE-NOTES line about the Windows app.
  - The confirmations of D-49, D-51, D-52 and D-55 to D-59 are still open.

  I need the TEST-PLAN rows before the rc, so that I can read the rc run against the acceptances.

## Minors

- **M13** `updater.ts:84` offers any stored `updateFound` that differs from `APP_VERSION`, including an older one. A
  learner installs a newer version by hand on the same day, and Today and About then say an older "Version X is ready."
  until "Update" finds nothing. Compare with "newer than" (one line). This goes in v0.6.0 for the same reason as B2.
- **Flaky e2e, `windows-app.spec.ts:273` (W5 Help)**: 4 failures in 33 runs, each from `noErrors()` with
  `ERR_CONNECTION_REFUSED` console errors.
  - 3 of them came from one batch, run right after the previous run finished. With `reuseExistingServer: !CI`
    (`playwright.config.ts:59`), that batch most likely attached to the closing preview server. That is a local artefact.
  - 1 failure (1 of 18, first batch) is not explained. I did not get a trace of it.
  - The test is `@full`, so the tag smoke does not run it. Owner Tester: log the URL of each refused request in
    `watchErrors`, so the next failure says what it was.
- The round-1 minors (`eventCount` on a missing store, a Progress compare across UTC midnight, the 7-Zip version in the
  log, the "FAIL" label in the small gate report) are unchanged.

## Backward compatibility and template impact

- Backward compatibility: no web learner sees a change (the updater is behind `isWindowsApp()`, and the web e2e checks there
  is no update card). No gate row, `LIMITS` value or stored format changed. The new kv keys `updateCheckedOn`,
  `updateFound` and `updateNotNow` are additive. The frozen origin is now guarded on PR CI.
- No other template or repo depends on these files: there is nothing to change outside this repo.

## What I need for GO on the rc

1. B1 fixed, with the Linux test of the negative-then-positive sequence.
2. M1 to M4 fixed. M4's WINDOWS.md lines are changed in EN and IT.
3. The M10 TEST-PLAN rows.
4. B2, M11 and M13 in the same PR if possible, so the rc runs the code that 0.6.0 will ship.
