# Test report: wave 5 (v0.6.0, the Windows app)  (24/12/2026)

Run by the Tester on the tag runs of `release.yml`. The candidate is `v0.6.0-rc.9`, on commit `411da81`, which is `origin/main`.

Inputs: `docs/PLAN.md`, `docs/DECISIONS.md` (D-01 to D-62), `docs/TEST-PLAN.md` section 2, `docs/WINDOWS.md`, `docs/stories/v0.6.md`, `docs/reviews/w5-r3-*`, and the runs of tags `v0.6.0-rc.1` to `v0.6.0-rc.9`.

## Verdict

| Version | Verdict | Main reason |
|---|---|---|
| **v0.6.0** | **GO** | `v0.6.0-rc.9` (run 51556408268) is green in every job: engine gates, web build and `@smoke`, the Windows installer, `windows-smoke` on the installed app, and the update rehearsal on the local endpoint. Its draft Release carried the installer, its `.sig`, `latest.json`, `ViaLibera-setup.exe` and `SHA256SUMS`, and was published as a pre-release. |
| **v0.6.1** | **GO** (added 24/12/2026, after the `v0.6.0` run) | `v0.6.0` run 51565801126 is green in every job and published as `latest`; no defect found on it. `v0.6.1` changes only its release notes and the version (D-63), so the run proves the 0.6.0 updater on an unchanged app. |

- Tester veto: **0 open blockers** for `v0.6.0`.
- The `v0.6.0` release commit may change only the three version fields (`package.json`, `package-lock.json`, `src-tauri/Cargo.toml`, D-61 m2). Anything else needs a new rc.
- This GO is not the update proof. The proof is the job `update-proof` on the first patch after `v0.6.0` is published (`v0.6.1`, D-54, D-59). `v0.6.x` is done only when that job is green.

## The rc runs

| Tag | Run | Stopped at | Cause | Fix (D-62) |
|---|---|---|---|---|
| `v0.6.0-rc.1` | 51397027995 | `web` | content test without `listCheckedOn` under `VL_RELEASE=1`; `@smoke` expected the pre-0.6 installer line | test fixes |
| `v0.6.0-rc.2` | 51410488222 | `windows` build | `generate_context!` needs `serde_json` as a direct dependency (DEF-50) | `Cargo.toml` |
| `v0.6.0-rc.3` | 51508997844 | W2.3 | 7-Zip 26 no longer lists `[NSIS].nsi` | W2.3 also accepts the NSISdl plugin |
| `v0.6.0-rc.4` | 51514766801 | W2.4 | no CDP port on the installed app | launch diagnostics |
| `v0.6.0-rc.5` | 51519959718 | W2.4 | WebView2 158 on the runner does not take the env var for an installed app | WebView2 policy key, runner only |
| `v0.6.0-rc.6` | 51524965764 | W2.5, 5 of 5 | UI Automation does not show the "File name" field; the Open dialog belongs to WebView2 | `Dialog.ps1` types with `WM_CHAR` |
| `v0.6.0-rc.7` | 51541506942 | rehearsal, seed | About read before the first run | seed first |
| `v0.6.0-rc.8` | 51548623557 | rehearsal, negative | the local update server ended with its step | `Ensure-Serve.ps1` per step |
| `v0.6.0-rc.9` | 51556408268 | none | | |

Each failure was in a test or the build, none in the app a learner uses. No tag was moved.

## TEST-PLAN section 2 on `v0.6.0-rc.9`

| Step | Result |
|---|---|
| W2.2 / W2.3 installer: per user, `asInvoker`, WebView2 download bootstrapper | Pass (3,540,690 bytes) |
| W2.1 install per user, twice (HKCU `DisplayVersion`, exe ProductVersion, nothing in HKLM or Program Files) | Pass |
| W2.4 journey 1 short | Pass |
| W2.6 offline block: the launch check fails silently | Pass |
| W3.3 About, Check for updates (real endpoint) | Pass ("Could not check": no 0.6 release published yet, as WINDOWS.md says) |
| W2.8 window title and single instance | Pass |
| W2.9 frozen origin | Pass |
| W2.5 journey 3 with the native Save and Open dialogs | Pass, 5 of 5 |
| D-08 reinstall: record, silent uninstall keeps the data, install again, same answers and plan | Pass |
| W2.7 allowed hosts over the whole run | Pass |
| Update rehearsal `0.6.0-rc.9` to `0.6.1-rc.9`: seed 50, negative control (another file's signature), update | Pass. The negative control ends in "The update did not finish" with the same 50 answers and Progress; the update installs per user and keeps both. |
| Publish: `SHA256SUMS` on the Release, checked back | Pass |

The local checks on this commit are typecheck, lint, `tsc -p tests/windows`, `check-i18n` (546 keys) and vitest (703 passed, 8 skipped). Vitest also passes with `VL_RELEASE=1 VL_TIMING_SCALE=3`. Main CI is green on every release commit.

## Defects

| Id | Severity | State | Note |
|---|---|---|---|
| DEF-45 | minor | open, documented | Re-ask after a mock is off in the gate runs (TEST-PLAN section 5). |
| DEF-46 to DEF-49 | minor | closed by D-61 | Tag timings, proof hashes, W2.5 rule. |
| DEF-50 | minor | open | Rust is compiled for the first time on a tag. PR CI has no `cargo check`, and it cost rc.2. |
| DEF-51 | minor | closed by D-62 | The test could not reach the installed app over CDP on the runner (WebView2 158). The fix is runner only, so the shipped app is unchanged. |
| DEF-52 | minor | closed by D-62 | `Dialog.ps1` could not drive the current common dialogs. |
| DEF-53 | minor | closed by D-62 | The rehearsal's local server did not outlive its step. |
| DEF-55 | major | closed by D-64 in `v0.6.2` | `update-proof` could never run: no `always()` in its `if`. |
| DEF-56 | minor | open | `deploy-pages` did not find the run's `github-pages` artifact on the first try; a rerun then finds two. Fix: retry inside the job, or upload under a per-attempt name. |
| DEF-54 | minor | open | `install.spec.ts` against the live URL failed once in 3 runs and passed on retry. A network-timing flake, not a fault of the site: the manifest, icons and service worker were served in the other runs. |

## The `v0.6.0` tag run (51565801126)

| Job or check | Result |
|---|---|
| Release plan | rehearsal true (`0.6.0` to `0.6.1`), proof false: no published 0.6 release before it (D-59) |
| Engine gates (full run, `--strict`), web build and `@smoke` (700 passed, 11 skipped; smoke 12 of 12) | Pass |
| Windows installer (draft Release) | Pass: `Via.Libera_0.6.0_x64-setup.exe`, 3,540,271 bytes, `asInvoker` |
| `windows-smoke`: W2.1 to W2.9, W2.5 5 of 5, D-08 reinstall | Pass (HKCU `DisplayVersion` and ProductVersion `0.6.0`, per user) |
| Update rehearsal `0.6.0` to `0.6.1` (local endpoint) | Pass |
| Publish: assets, `SHA256SUMS` checked back, undraft as `latest`, stable link | Pass. `releases/latest/download/ViaLibera-setup.exe` answers 200 with 3,540,271 bytes (checked again by hand) |
| Pages deploy | Pass |
| Update proof | Skipped, as planned: it runs on `v0.6.1` |

Release assets: `Via.Libera_0.6.0_x64-setup.exe`, its `.sig`, `latest.json` (version `0.6.0`), `ViaLibera-setup.exe` (same SHA-256 `662fa003…968523`) and `SHA256SUMS`.

### Live web after `v0.6.0`

- `https://abhishekpcnair.github.io/via-libera/` answers 200, and its bundle carries `0.6.0`.
- `@smoke` against the live URL (`PW_BASE_URL`, WSL, `PW_LOCAL=1`), three runs: 6 of 7, 7 of 7, 7 of 7. The failure was `install.spec.ts` (manifest, icons, service worker) in the first run, at 2.6 minutes; it passed alone at once and in both later runs (DEF-54).

## The `v0.6.1` tag run (51579248580)

Every job green or skipped as planned except one: **`update-proof` was skipped although the plan said `proof=true` from `0.6.0`** (D-64). Its `if` had no `always()`, so the implied `success()` saw the skipped `update-rehearsal` behind `publish`. `v0.6.1` is published as `latest` with the installer, `.sig`, `latest.json` (0.6.1) and `SHA256SUMS`; the update is not proven on it. Tester ruling: the milestone stays open, the fix goes forward as `v0.6.2` with `VL_UPDATE_PROOF=true`, and the proof runs from `0.6.1` (D-54). A pass there covers the 0.6.0 updater, as `0.6.1` changed only its version (D-63).

## The `v0.6.2` tag run (51584697226): the update proof

Plan: rehearsal false, proof true from `0.6.1` (`VL_UPDATE_PROOF=true` for this run only, D-64; the variable was removed after).

| Job | Result |
|---|---|
| Engine gates, web build and `@smoke`, Windows installer, `windows-smoke` | Pass |
| Publish (assets, `SHA256SUMS` checked back, undraft as `latest`, stable link) | Pass |
| **`update-proof`** (job 159455150579) | **Pass** |
| Pages deploy | Failed on attempt 1 ("No artifacts named github-pages", a lookup race in `deploy-pages`), and on attempt 2 because both attempts' artifacts were then found. Passed on attempt 3 after the PO removed the two stale `github-pages` artifacts of the run (job 159459652926). The run shows "cancelled" because the PO cancelled attempt 3's first start while clearing them. DEF-56. |

`update-proof` steps, all green:
1. The published `Via.Libera_0.6.1_x64-setup.exe` was downloaded from its Release. Its SHA-256 `450df4fb…181399b` equals `SHA256SUMS` on the `v0.6.1` Release.
2. The `v0.6.2` `latest.json` (version `0.6.2`, URL of the `v0.6.2` installer) verifies against the pubkey in `v0.6.1`'s `tauri.conf.json`, the same key as `v0.6.0`. The installer with one flipped byte was refused ("signature (ED) does not verify the file").
3. `0.6.1` installed per user: HKCU `DisplayVersion` 0.6.1, ProductVersion 0.6.1, in `%LOCALAPPDATA%\Via Libera`.
4. Seed: 50 answers. The launch check on the real endpoint answered "Version 0.6.2 is ready."
5. About showed `update.readyVersion` 0.6.2; "Update"; the app relaunched by itself with the CDP port (no restart by the test). About showed 0.6.2, the `events` count was still 50, and the Progress text was identical.
6. HKCU `DisplayVersion` 0.6.2, ProductVersion 0.6.2, still per user; nothing in HKLM or Program Files.

Artifact `update-proof` (90 days) holds `state.json`, `boots.txt` and `requests.txt`.

### Live web after `v0.6.2`

- The live URL answers 200, and its bundle carries `0.6.2`.
- `@smoke` against the live URL, three runs started at once after the deploy: 3 of 7, 7 of 7, 7 of 7. The first run's four failures were the first load (Welcome heading not seen in 10 s, no service worker yet) while the new deploy was still reaching the CDN; the next two runs, minutes later, passed in full. Same kind as DEF-54.

### Tester verdict on v0.6.x

**Done.** `0.6.x` is released with the per-user NSIS installer (`asInvoker`, no admin prompt), `latest.json` and signatures, and the update from a published release to the next is proven on the real endpoint, with the data kept. The 0.6.1 build is the 0.6.0 code with only its version changed (D-63), so the proof covers the 0.6.0 updater. 0 open blockers.

## Still owed (not blockers)

- The Italian SmartScreen title («Windows ha protetto il PC») is not seen on an Italian Windows: the runner is English. SME round 2 M1 stays open.
- The reviewers' confirmations of D-61 are still owed:
  - SME: the pairing check re-run, the D-56 heading and the Italian "changed answers" line;
  - UX: N1, N2, M1 and M4.
  Their checks pass locally and on the rc runs.
- ~~The update proof on the real endpoint~~: done on `v0.6.2` (from `0.6.1`, D-64).
