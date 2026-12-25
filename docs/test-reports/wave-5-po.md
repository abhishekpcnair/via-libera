# PO report: wave 5, v0.6 (24/12/2026; v0.6.3 and the release procedure added 25/12/2026)

Based on the Tester's report `docs/test-reports/wave-5.md`, `docs/stories/v0.6.md` (W4b), and DECISIONS up to D-64.
The v0.6.3 section and the release procedure were added in w9 (triage `v0.9-rc-triage.md` M-12 and m-32, D-84).

## Sign-off

| Version | Tester | SME veto | PO | Tag | Release commit | Release run |
|---|---|---|---|---|---|---|
| v0.6.0 | GO (on rc.9) | none | **Signed off** | `v0.6.0` | `5fff850` | 51565801126, success; proof not due (D-59) |
| v0.6.1 | GO (D-63) | none | **Signed off, proof missed** | `v0.6.1` | `9326bd7` | 51579248580, success, but `update-proof` skipped (DEF-55, D-64) |
| v0.6.2 | GO | none | **Signed off: v0.6 milestone done** | `v0.6.2` | `14e51be` (fix `d8463d8`) | 51584697226: every job green, `update-proof` green; Pages on attempt 3 (DEF-56) |
| v0.6.3 | Release jobs green; no written GO at the time | none | **Released (D-65); recorded after the fact** | `v0.6.3` | `c108f70` (fix `7733564`, PR #1) | 51651047920: every job green; `update-proof` and `update-rehearsal` skipped, not due (D-59) |

- Each tag is annotated and sits on its own "chore: release vX.Y.Z" commit, pushed only after `Main` was green on it. No tag was moved.
- Each release commit changes only `package.json`, `package-lock.json` and `src-tauri/Cargo.toml`.

## Releases and installer

| Release | URL | Installer asset | Size | SHA-256 |
|---|---|---|---|---|
| v0.6.0 | https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.0 | `Via.Libera_0.6.0_x64-setup.exe` | 3,540,271 | `662fa003…968523` |
| v0.6.1 | https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.1 | `Via.Libera_0.6.1_x64-setup.exe` | | `450df4fb…181399b` |
| v0.6.2 | https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.2 | `Via.Libera_0.6.2_x64-setup.exe` | 3,540,434 | `e533788f…5635804` |
| v0.6.3 (latest) | https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.3 | `Via.Libera_0.6.3_x64-setup.exe` | 3,533,844 | `17eab61f…16dbbdf` |

Each Release carries the installer, its `.sig`, `latest.json`, the stable copy `ViaLibera-setup.exe` and `SHA256SUMS`. After v0.6.2 the stable link `releases/latest/download/ViaLibera-setup.exe` answered 200 with 3,540,434 bytes, and `releases/latest/download/latest.json` said `0.6.2`; after v0.6.3 `latest.json` says `0.6.3` and `SHA256SUMS` lists the same hash for both installer names.

On the runner the installer is `asInvoker` and installs per user (HKCU `DisplayVersion`, `%LOCALAPPDATA%\Via Libera`, nothing in HKLM or Program Files): no admin prompt. `windows-smoke` passed on all three tags.

## Update proof (W4b)

Run 51584697226, job `update-proof` 159455150579, artifact `update-proof`. From the published `0.6.1` to `0.6.2` on the real endpoint:

- downloaded installer SHA-256 equals the `v0.6.1` Release's `SHA256SUMS`;
- `latest.json` 0.6.2 verifies against the `v0.6.1` pubkey (same key as `v0.6.0`); a flipped byte is refused;
- seed 50 answers; launch check: "Version 0.6.2 is ready.";
- "Update", the app relaunched by itself; About 0.6.2, HKCU `DisplayVersion` and ProductVersion 0.6.2, 50 events, Progress text identical, still per user.

Why from 0.6.1 and not 0.6.0: the `v0.6.1` run published but skipped the job (no `always()` in its `if`, D-64). The plan proves again only with `VL_UPDATE_PROOF=true` once two 0.6 releases are out; the PO set it for the `v0.6.2` run and removed it after. `0.6.1` is `0.6.0` with only the version changed (D-63), so the shipped updater is the one proven.

## Pages and live smoke

- Live URL 200; bundle `0.6.2`.
- `@smoke` against the live URL: after `v0.6.0`, 6/7, 7/7, 7/7 (DEF-54); after `v0.6.2`, 3/7 right after the deploy, then 7/7, 7/7.
- The `v0.6.2` Pages job needed attempt 3: the PO deleted the run's two stale `github-pages` artifacts (DEF-56).

## v0.6.3 (24/12/2026)

A patch on top of v0.6.2 with one fix, D-65 ("Begin" never waits for the offline cache, with a real progress bar),
from a learner's report. Release notes: `docs/RELEASE-NOTES.md` "v0.6.3" (EN and IT).

- Fix `7733564` (PR #1), `Main` green on it (run 51649915273). Release commit `c108f70` "chore: release v0.6.3"
  changes only `package.json`, `package-lock.json` and `src-tauri/Cargo.toml`; `Main` green on it (run 51650388191)
  before the annotated tag `v0.6.3` was pushed. No tag was moved.
- Release run 51651047920, every job green: release plan, engine gates (full run), web build and `@smoke`, Windows
  installer (draft Release), `windows-smoke` on the installed app, publish, Pages. `update-rehearsal` and
  `update-proof` were skipped: neither is due on a patch once the minor is published and proven (D-59; the 0.6.1 to
  0.6.2 proof above covers the shipped updater, and v0.6.3 does not touch it).
- Release published 24/12/2026 19:49 UTC with the installer (3,533,844 bytes), its `.sig`, `latest.json` (`0.6.3`),
  `ViaLibera-setup.exe` and `SHA256SUMS`. The stable `releases/latest/download/latest.json` says `0.6.3`.
- Pages: the live URL answers 200 and its bundle carries `0.6.3`.
- Live `@smoke`: main's specs (at `0aa7cda`, with the w8 work) failed 4 of 10 against the live site, all on wording
  that is not released yet (E M1 in the v0.9 RC e2e report). Run again with the tag's specs from a worktree at
  `v0.6.3` (`c108f70`): 9 of 9 passed (25/12/2026). This is why the procedure below now uses the tag's specs.
- No Tester or PO report was written for v0.6.3 at the time; this section is the record (m-32).

## Release procedure: the live smoke after a deploy (M-12)

Releases are made as v0.6.x was: the fix lands on `main` through a PR, `Main` is green, a "chore: release vX.Y.Z"
commit changes only the three version files, `Main` is green on it, then the annotated tag is pushed and
`release.yml` builds, smokes, publishes and deploys Pages. A pushed tag is never moved; a problem is fixed in the
next patch or rc.

After Pages is deployed, the `@smoke` run against the live site uses **the released tag's specs**, never main's.
Main moves ahead of the site between releases, so its specs test wording and screens that are not live yet (4 of 10
failed after v0.6.3 for that reason alone). Steps, in WSL:

```sh
git -C ~/via-libera fetch --tags origin
git -C ~/via-libera worktree add --detach ~/vl-wt/live-vX.Y.Z vX.Y.Z
cd ~/vl-wt/live-vX.Y.Z && npm ci
# wait for the new bundle (DEF-54): the live JS carries the tag's version
until curl -s https://abhishekpcnair.github.io/via-libera/ | grep -o 'assets/index-[^"]*\.js' | head -1 \
  | xargs -I{} curl -s https://abhishekpcnair.github.io/via-libera/{} | grep -q '"X.Y.Z"'; do sleep 30; done
PW_LOCAL=1 PW_BASE_URL=https://abhishekpcnair.github.io/via-libera/ npx playwright test --grep @smoke
cd ~ && git -C ~/via-libera worktree remove ~/vl-wt/live-vX.Y.Z
```

- Record the pass count in the release's PO report. A failure is rerun alone once; a failure that repeats is a
  defect against the tag, fixed forward.
- The CI `web` job already runs the tag's own specs (every e2e but `@full`) on the release build before the deploy;
  this step is only for the run against the live URL.
- Do not run it while the calibration gates run on the same machine.

## Still owed

- DEF-56: make `pages` robust to the `deploy-pages` artifact lookup.
- DEF-54: live `@smoke` right after a deploy can fail its first-load steps; wait for the new bundle before the run
  (the wait is now a step of the procedure above).
- DEF-50: no `cargo check` in PR CI.
- The Italian SmartScreen title on an Italian Windows (SME round 2 M1).
- SME and UX confirmations of D-61.
- One manual install of the Windows app by a person on a real PC; README status line for v0.6.
- D-65 "Later (BE)": the precache is filled one request at a time; a few parallel requests would cut the first-visit
  fill several times. One retry in the same visit after a failed install. Both post-v1 unless a release needs them.

```json
{"tagged":["v0.6.0","v0.6.1","v0.6.2","v0.6.3"],"runs":{"v0.6.0":51565801126,"v0.6.1":51579248580,"v0.6.2":51584697226,"v0.6.3":51651047920},"release":"https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.3","installer":"Via.Libera_0.6.3_x64-setup.exe","update_proof":{"from":"0.6.1","to":"0.6.2","job":159455150579,"events":50,"progress_same":true,"result":"pass"},"live":"0.6.3","live_smoke":{"v0.6.3":{"specs":"tag c108f70","passed":9,"of":9}},"blocking":[],"owed":["DEF-56","DEF-54","DEF-50","Italian SmartScreen title","SME/UX D-61 confirmations","manual install on a real PC","D-65 Later (BE): parallel precache, one retry"]}
```
