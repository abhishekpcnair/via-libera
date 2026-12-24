# PO report: wave 5, v0.6 (24/12/2026)

Based on the Tester's report `docs/test-reports/wave-5.md`, `docs/stories/v0.6.md` (W4b), and DECISIONS up to D-64.

## Sign-off

| Version | Tester | SME veto | PO | Tag | Release commit | Release run |
|---|---|---|---|---|---|---|
| v0.6.0 | GO (on rc.9) | none | **Signed off** | `v0.6.0` | `5fff850` | 51565801126, success; proof not due (D-59) |
| v0.6.1 | GO (D-63) | none | **Signed off, proof missed** | `v0.6.1` | `9326bd7` | 51579248580, success, but `update-proof` skipped (DEF-55, D-64) |
| v0.6.2 | GO | none | **Signed off: v0.6 milestone done** | `v0.6.2` | `14e51be` (fix `d8463d8`) | 51584697226: every job green, `update-proof` green; Pages on attempt 3 (DEF-56) |

- Each tag is annotated and sits on its own "chore: release vX.Y.Z" commit, pushed only after `Main` was green on it. No tag was moved.
- Each release commit changes only `package.json`, `package-lock.json` and `src-tauri/Cargo.toml`.

## Releases and installer

| Release | URL | Installer asset | Size | SHA-256 |
|---|---|---|---|---|
| v0.6.0 | https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.0 | `Via.Libera_0.6.0_x64-setup.exe` | 3,540,271 | `662fa003…968523` |
| v0.6.1 | https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.1 | `Via.Libera_0.6.1_x64-setup.exe` | | `450df4fb…181399b` |
| v0.6.2 (latest) | https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.2 | `Via.Libera_0.6.2_x64-setup.exe` | 3,540,434 | `e533788f…5635804` |

Each Release carries the installer, its `.sig`, `latest.json`, the stable copy `ViaLibera-setup.exe` and `SHA256SUMS`. The stable link `releases/latest/download/ViaLibera-setup.exe` answers 200 with 3,540,434 bytes, and `releases/latest/download/latest.json` says `0.6.2`.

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

## Still owed

- DEF-56: make `pages` robust to the `deploy-pages` artifact lookup.
- DEF-54: live `@smoke` right after a deploy can fail its first-load steps; wait for the new bundle before the run.
- DEF-50: no `cargo check` in PR CI.
- The Italian SmartScreen title on an Italian Windows (SME round 2 M1).
- SME and UX confirmations of D-61.
- One manual install of the Windows app by a person on a real PC; README status line for v0.6.

```json
{"tagged":["v0.6.0","v0.6.1","v0.6.2"],"runs":{"v0.6.0":51565801126,"v0.6.1":51579248580,"v0.6.2":51584697226},"release":"https://github.com/abhishekpcnair/via-libera/releases/tag/v0.6.2","installer":"Via.Libera_0.6.2_x64-setup.exe","update_proof":{"from":"0.6.1","to":"0.6.2","job":159455150579,"events":50,"progress_same":true,"result":"pass"},"live":"0.6.2","blocking":[],"owed":["DEF-56","DEF-54","DEF-50","Italian SmartScreen title","SME/UX D-61 confirmations","manual install on a real PC"]}
```
