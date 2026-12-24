# Test report: wave 5 (v0.6.0, the Windows app)  (24/12/2026)

Run by the Tester on the tag runs of `release.yml`. The candidate is `v0.6.0-rc.9`, on commit `411da81`, which is `origin/main`.

Inputs: `docs/PLAN.md`, `docs/DECISIONS.md` (D-01 to D-62), `docs/TEST-PLAN.md` section 2, `docs/WINDOWS.md`, `docs/stories/v0.6.md`, `docs/reviews/w5-r3-*`, and the runs of tags `v0.6.0-rc.1` to `v0.6.0-rc.9`.

## Verdict

| Version | Verdict | Main reason |
|---|---|---|
| **v0.6.0** | **GO** | `v0.6.0-rc.9` (run 51556408268) is green in every job: engine gates, web build and `@smoke`, the Windows installer, `windows-smoke` on the installed app, and the update rehearsal on the local endpoint. Its draft Release carried the installer, its `.sig`, `latest.json`, `ViaLibera-setup.exe` and `SHA256SUMS`, and was published as a pre-release. |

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

## Still owed (not blockers)

- The Italian SmartScreen title («Windows ha protetto il PC») is not seen on an Italian Windows: the runner is English. SME round 2 M1 stays open.
- The reviewers' confirmations of D-61 are still owed:
  - SME: the pairing check re-run, the D-56 heading and the Italian "changed answers" line;
  - UX: N1, N2, M1 and M4.
  Their checks pass locally and on the rc runs.
- The update proof on the real endpoint (`v0.6.1`).
