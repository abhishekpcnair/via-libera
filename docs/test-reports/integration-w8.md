# w8 integration onto main (24/12/2026)

Owner: Tester, with the PO. Waves 6 and 7 landed on main after `v0.6.3`. No release tag was made; the next tag is a later step and cannot get GO while DEF-07 is open.

## What merged
- PR #2 "feat: w8 integration of waves 6 and 7 onto main", merge commit `7f17624` (branch head `d6ac71c`).
- `w8/integrate` = `origin/main` at `v0.6.2` + `w6/engine`, `w6/calib`, `w6/fix-1` to `w6/fix-5`, `w7/design`, `w7/back`, `w7/stats` (D-77), the review fixes `23ae651` and `2b93954` (D-78), then main at `v0.6.3` merged in (`17d122d`, D-79).
- Content: v0.9 engine backlog and RC fixes (booking additions, mocks per day, DEF-07 re-tune, compact mock timer, V/F/N on the statement, one held goal state), the Stats sub-tab and Back from Setup and the Check intro, and the w8 review fixes (held stops and rule rows, same-rule card under D-45, SME copy in EN and IT).

## Renumbering map
Main's D-62 to D-65 keep their numbers. Two steps were applied to the branch decisions:

| Wave branch | After D-77 (v0.6.2) | After D-79 (v0.6.3), now on main |
|---|---|---|
| D-62 | D-65 | D-66 Booking additions and mocks per day |
| D-63 | D-66 | D-67 v0.9 engine backlog |
| D-64 | D-67 | D-68 DEF-07 re-tune for the RC |
| D-65 | D-68 | D-69 Compact mock timer |
| D-66 | D-69 | D-70 V, F and N on the statement |
| D-67 | D-70 | D-71 One goal state held for the day |
| D-68 | D-71 | D-72 Stats page as a Progress sub-tab |
| D-69 | D-72 | D-73 Back from Setup and the Check intro |
| D-70 | D-73 | D-74 Stats build notes |
| D-71 | D-74 | D-75 Stats review round 1 fixes |
| D-72 | D-75 | D-76 Stats review round 2 fixes |
| (new) | D-76 | D-77 w8 integration of waves 6 and 7 |
| (new) | D-77 | D-78 w8 integration review fixes |
| (new) | | D-79 Landing w8 after v0.6.3 |

D-65 on main is the released "Begin never waits for the offline cache" (v0.6.3). The renumbering covered EN and IT decisions, UI-SPEC, stories, reviews, test reports, tests and code comments; D-77 keeps its own first map as a record.

## Merge with v0.6.3 (D-79)
- Check intro: main's D-65 replaces the held "Begin"; the single Back link to Setup (D-73) stays. UI-SPEC 5.3 carries both, EN and IT.
- Windows-app e2e stub: the branch's "build version plus one patch" offer is kept over main's fixed 9.0.0. The Italian offline line keeps the SME wording.
- No change to `LIMITS`, the gates or the engine.

## Checks
| Check | Where | Result |
|---|---|---|
| `tsc -b`, `eslint .` | local, `d6ac71c` | 0 errors, clean |
| `check-i18n --strict` | local | 800 keys, 0 errors, 0 warnings |
| `npm test` | local | 55 files, 864 passed, 8 skipped |
| Full e2e, `VL_RELEASE=1` build on an own `vite preview` (127.0.0.1:4467) | local | 56 passed, 2 skipped |
| Release gates `simulate --n 50 --seed-base 1000000 --strict` | local | exit 0, every row passes; 20000 answers: replay 256 ms (< 500) |
| PR checks (pr.yml) | run 51661228710 | changes, check, gate: success |
| Main (main.yml) on `7f17624` | run 51661643545 | build: success |
| Pages | https://abhishekpcnair.github.io/via-libera/ | 200, still the `v0.6.3` site (Pages deploys only from a release tag) |

The merge commit's tree is the same as `d6ac71c`, where the local checks ran.

## Sign-offs
- Recorded in D-78 from the w8 review: the SME and Tester sign-offs listed there.
- Provisional: D-68 (DEF-07), D-72 and D-74 (quiet timing run), D-77 (Tester and UX), D-78 (SME, UX, Tester), D-79 (Tester, UX).

## Still owed
- **DEF-07** (S1, release blocker): goal set on held-out base 11,000,000 is 3 of 1519 against 0. Per D-68 nothing changes on this base; the next re-tune names a new held-out base. No release tag gets GO while it is open.
- Acceptance of D-77, D-78 and D-79; D-72/D-74 need a formal quiet reference-machine timing run (the row passed at 188 ms and 256 ms under load).
- Practice, first statement of a block: focus lands on the sr-only h1, so V and F work only from statement 2 (UX).
- `settings.help.windows` shares its text with `windowsWeb`, so the installed app shows an install heading (UX to confirm).
- Today first-run hint 1 takes 8 Tabs to reach "Got it"; Stats contents are buttons styled as links (optional UX).
- Today goal card at 390x844 in IT: Start ends below the window (acceptable per D-51; could join the e2e fit check as information).
- 28 fix-2 contract keys in `tools/check-i18n.contract.json` not used by any screen yet.
- `docs/it/DECISIONS.md` still lacks the D-50 to D-52 sections (PO).
- Not re-reviewed by UX: Mock screen and legend, Mistakes/Words, the largest text size, and the merged Check intro (offline bar with the Back link).
