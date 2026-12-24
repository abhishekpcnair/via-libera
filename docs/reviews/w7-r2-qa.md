# w7-r2 review: Tester (Back in first run `w7/back`, Stats page `w7/stats`)

Read at `afcbc04` (`w7/back`, unchanged since round 1) and `0cdd151` (`w7/stats`: `339894a` fix, `6f99649` test,
`0cdd151` docs), against `w7-r1-qa.md`, `w7-r1-sme.md`, D-72, D-74, D-75 and `docs/stories/stats-and-back.md`. The
question is the same as in round 1: do the tests cover the numbers and the states, and is there any regression in first
run.

Run by me in WSL (node 22, `PW_LOCAL=1`, `vite preview` on my own port 4481), in a worktree of my own:
- `w7/stats` at `0cdd151`: `npm ci`, `tsc -b` clean, `check-i18n --strict` 708 keys, 0 errors, 0 warnings, full
  `vitest run` 51 files, 769 passed, 8 skipped, in one run with no failure and no worker timeout. `statsScreen`, `stats`
  (model) and `stats` (ui) on their own: 45 of 45.
- Trial merge of `w7/back` into `w7/stats` (not committed, aborted after): no conflicts. On the merged tree: `tsc -b`
  clean, `check-i18n --strict` 710 keys, 0 errors, 0 warnings, build clean, and e2e `first-run`, `first-run-back` (2),
  `language-pack` (2), `language`, `exam-date`, `stats` (3) and `backup`: 11 of 11.
- The builder's run 1 failure and run 3 worker RPC timeout did not come back here. I treat them as machine load, not as
  a flaky test, until they show again.

## Verdict

**`w7/back`: GO to merge** (as in round 1). No blockers.

**`w7/stats`: GO to merge.** No Tester blockers. Both round 1 blockers are closed. One merge condition and one SME
sign-off stay, and neither belongs to the Tester (see below).

First run: **no regression found.** `first-run`, `language-pack` (DEF-43, both tests), `language` and `first-run-back`
pass on the two branches merged.

## Round 1 blockers

**B1 (screen states untested): closed.** `tests/ui/statsScreen.test.tsx` stubs `getStats()` with one view per state
and checks the visible text. Each item from round 1 has a test:

| Round 1 item | Test |
| --- | --- |
| First estimate, "It rests on {n} answers" | exam card, `first estimate` |
| "The range is shown from {date}" and the band key | exam card, `range is shown from` |
| Gate under 300 answers and its progress bar | `under 300 answers` (EN), IT test (bar by its accessible name) |
| No group has 30 answers | `past 300 but no group has 30 answers` |
| Verdicts match, too hopeful, too careful on the page | `the three verdicts`, plus `hopeful verdict in Italian` |
| No mocks (card and plan line), no open mistakes, no study days in 28 | sparse states block, and the IT test |
| Error card and Try again recovering | `error: ... Try again recovers` (two calls, alert gone) |
| Skeleton | `loading`: empty before 300 ms, four rows after, under fake timers |
| "Not sure yet" and "Too few answers yet" in list and table | sparse states block, and the IT test (table) |
| Not-ready card under 25 check answers | `under 25 check answers` |

Two tests are in Italian, as asked. The second, sparse e2e seed is still missing: it was a "would also" in round 1, not
part of the blocker, and it stays as a minor (n1).

**B2 (held-day line false on this branch): closed on this branch, open as a merge condition.** `stats.exam.held` is
removed from both string files and from the page, and the exam card test checks in EN and IT that no "first visit" or
"changes tomorrow" line is shown. That is the round 1 fallback ("if `w7/stats` has to merge first, drop the line until
then"). D-75 records what has to come back at the `w6/fix-1` (D-71) merge.

## Numbers checked this round

- `passOf10` keeps n, lo and hi within 1 to 9 (`PASS_MIN`, `PASS_MAX`). Unit tests cover the ends (0.97, 1, 0.92 with
  0.99, 0.02, 0 with 0.3, 0.5 with 0 to 1), plus a sweep from 0 to 1 that keeps `1 <= lo <= n <= hi <= 9`. Rounding at
  0.95 gives 10 and is clamped to 9, and that case is covered by 0.97.
- `passLine()` in `Stats.tsx`: the top text is shown only when n = hi = 9, the bottom only when n = lo = 1, otherwise
  "about n (between lo and hi)". The component tests check all four new strings exactly (`9 or more`, `9 or more (at
  least 7)`, `1 or fewer`, `1 or fewer (at most 3)`), and IT `9 o più (almeno 7)`.
- The e2e pass regex now accepts the three phrasings in each language, so a seed that lands at an end will not fail on
  wording.
- Guess verdicts: the strings are the SME's, word for word, in EN and IT. A test checks that no verdict says "corrects
  itself". No `stats.exam.held` and no "corrects itself" / "si corregge" is left in `src` or `tests`.
- `check-i18n --strict` is clean, so no removed key is still used.

## Merge conditions (not Tester blockers, tracked here so they are not lost)

- **At the `w6/fix-1` (D-71) merge:** switch `statsSource().E` to `goalVerdict().E`, keep `pwLo/pwHi/passLo/passHi` in
  `GoalHold.E`, bring `stats.exam.held` back in EN and IT, and add the test that answers after the first visit leave the
  exam card and topic ranges the same that day and change them the next day. Until then the line stays out. The Tester
  re-runs `stats.spec.ts`, `statsScreen` and the first-run e2e on the merged build and confirms.
- **SME sign-off** on the bracket parts of the new pass lines ("(at least {lo})", "(at most {hi})", "(almeno {lo})",
  "(al massimo {hi})"). The SME gave "9 or more" and "1 or fewer", not the brackets. Content veto is the SME's.
- **D-75 numbering:** free on every branch I checked (highest elsewhere: D-73 on `w7/design`, D-71 on `w6/fix-1`).
  Note that `w6/fix-1` and `w6/fix-3` both reach D-71, so the merge owner should check that pair for a clash too.

## Still open from round 1 (unchanged, not blockers)

- M1 (`w7/stats`): a daily snapshot can still be written before the check reaches 25 answers. Needed before the release
  that ships Stats.
- M2 (`w7/back`): no e2e for "the first practice Why is in the newly picked language".
- M3 (`w7/back`): a Setup draft can stay in settings for good.
- M4 (both): conflicts expected with `w6/fix-3` on the Check-intro link; re-run `first-run-back` and both
  `language-pack` tests after that merge.
- m2 to m5 as in round 1 (IT "statistiche" in the privacy text, the 100 ms budget on the reference machine, the snapshot
  write race, the `passChance` timing line).

## New minors

- n1 (`w7/stats`): the e2e still has one seed only. A short, uneven history would check the sparse cards on a narrow
  screen. The component tests do not cover layout.
- n2 (`w7/stats`): when n is 8 and the true hi is 10, the line reads "about 8 (between 6 and 9)". The 9 is a clamp, not
  the top of the range. It is honest enough for an estimate. If the SME wants it shown, "between 6 and 9 or more" would
  need a fifth string.
- n3 (`w7/stats`): the component tests stub the whole view, so no test checks that `src/app/stats.ts` passes the clamped
  values through from `E.passLo/E.passHi`. `tests/model/stats.test.ts` covers `passOf10` and the e2e covers the seeded
  page, so the risk is small. A one-line check in `tests/ui/stats.test.ts` would close it.
