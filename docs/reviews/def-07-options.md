# DEF-07: options for the unreachable-date gate

BE, 22/12/2026. Nothing under `src/`, `tests/` or `tools/` was changed. The limit stays 0.7 until the Tester and the SME accept a DECISIONS entry.

## Data
- Goal set as the gate runs it: `node tools/simulate.mjs --sets goal --n 30 --raw …`, 180 learners per seed base, goal read on days 14 and 35.
- Tuning seeds: bases 1000 and 5000 (4,926 cases). Held-out seeds: base 1,000,000 (2,502 cases, 1,515 unreachable, 941 clear). Every constant below was chosen on the tuning seeds only, then read once on the held-out seeds.
- Today's `planGoal` reproduces the gate exactly on all three bases (0 status mismatches). Held-out: precision **0.610**, recall 1.000, 941 of 941 clear cases flagged, **968 of 987 reachable dates flagged**.
- Prototype scripts and raw outputs are outside the repo, in `~/def07-work/` (WSL): `an.mjs` (scoring), `model.mjs` (options A), `three.mjs`, `b3.mjs`, `k.mjs` (options B), `copt.mjs` (options C), `results.txt`.

## Root cause, in plain words
1. **The test dates sit on the boundary by design.** Each learner gets exam dates at 0.3, 0.55, 0.75, 0.9, 0.97, 1.03, 1.1, 1.3, 1.6 and 2.2 times the days to their true ready day. The truth flips at 1.0, and 4 of the 10 dates are within 10% of it.
2. **The forecast is much less exact than that.** At day 14 or 35 the true hours to the ready day divided by the middle estimate runs from about 0.5 to 1.3 (10th to 90th percentile) for novices and weak-on-signs learners, and wider for returning and strong learners. A date at 0.9 and a date at 1.1 of the ready day differ by 20%, well inside that noise. To catch 95% of the 0.9 and 0.97 dates, the 1.03, 1.1 and 1.3 dates are flagged too.
3. **The clear-case rule makes it worse.** It requires 100% of the clear cases to be flagged. 1,140 of the 1,919 clear cases on the tuning seeds come from learners who never reach the bar in 150 days (fast forgetters, irregular learners). At day 14 they look like novices: same E, same hours forecast, same slope. Their far dates look reachable. Only a blanket margin on far dates (`FAR`) catches every one of them, and that margin also flags the reachable far dates of everyone else. Some of these "clear" cases are not clear at all: 84 on tuning and 50 held-out end with a true E of only 1.85 to 2.3 at the exam. They count as clear only because their hours needed are infinite.
4. **Result: with two states the planner flags almost everything.** Flagging every date gives 0.605. Today gives 0.610.

One more point for the Tester. The gate table also has the row "unreachable dates shown reachable: 0". With two states that is recall 1.000, which is stricter than the recall of 0.95 in D-07. It is the right rule for the learner (D-09: "on track" must never be wrong). It also means no two-state option can trade recall for precision.

## Options

Held-out numbers (base 1,000,000). "Shown on track but unreachable" is the S1 of D-09.

| Option | States | Precision | Recall | Shown on track but unreachable | Clear cases not on track | Clear cases shown "unreachable" | Passes? |
|---|---|---|---|---|---|---|---|
| Today | 2 | 0.610 | 1.000 | 0 | 941/941 | 941/941 | No |
| A1 posterior band | 2 | 0.610 to 0.612 | 0.998 to 1.000 | 0 to 3 | 938 to 941 | same | No |
| A2 fitted P(unreachable), clear rule kept | 2 | 0.605 | 0.999 | 2 | 939/941 | same | No |
| A2 fitted, clear rule dropped | 2 | 0.684 | 0.943 | **86** | 881/941 | same | No |
| B0 three states, today's forecast (mid fits = tight) | 3 | 0.635 | 1.000 | 0 | 941/941 | 923/941 | No |
| **B3 three states, k = 1.3 (recommended)** | 3 | **0.747** | **1.000** | **0** | **941/941** | 719/941 | Yes, under the new wording |
| B3 three states, fitted split | 3 | 0.734 | 1.000 | 0 | 941/941 | 834/941 | Yes, under the new wording |
| C2 precision outside 0.8 to 1.25 of the ready day | 2 | 0.678 | 1.000 | 0 | 941/941 | 941/941 | No |
| C3 goal read at day 35 only | 2 | 0.615 | 1.000 | 0 | 447/447 | 447/447 | No |

In the B rows, precision counts the "unreachable" state only. Recall counts unreachable dates that are not shown on track, so it includes "tight".

### A. A better forecast with an uncertainty band (two states)
- **A1, no fit.** The hours needed are read as a log-normal: the median is the middle estimate and the 10th to 90th percentiles are the engine's own `hours.lo` and `hours.hi`. A date is flagged when P(ready by the date) is below a threshold. A grid over bias, width and threshold on the tuning seeds, with and without the far margin, gave a best held-out precision of 0.612.
- **A2, fitted.** A logistic model of P(unreachable) uses the time left against the low, middle and high hours, the posterior width of E, the pace (effective / planned minutes), the recent and overall slope of log(E − floor), the retention gap, the probe day and interactions with the days left. Trained on the tuning seeds:
  - With the clear rule kept, the threshold falls to about 0 and the model flags everything: precision 0.605.
  - With the clear rule dropped from the threshold choice, precision is 0.698 on the tuning seeds and 0.684 held-out, at recall 0.943. 86 unreachable dates are shown on track and 60 clear cases are missed. It fails three rules instead of one.
- **Why A cannot pass alone.** At day 14 to 35 the data does not separate a learner who will plateau above the bar from one who will not. A better point forecast does not change that.
- **Learner effect:** none (same two messages).
- **Risk:** A2 is fitted to the simulator, which shares the engine's model shape. Held-out seeds of the same simulator overstate how well it would do on real learners.

### B. Three states: on track / tight / not reachable (recommended)
**B3 rule.** The "on track" test stays exactly as today: the top of the hours range, with the far margin, fits the time left. It keeps today's safety: 0 unreachable dates shown on track and every clear case not on track. A date that fails that test is split in two:
- **Not reachable**: the middle estimate needs more than 1.3 × the time left (`hours.mid × 60 > 1.3 × daysLeft × effectiveMinutes`, no far margin).
- **Tight**: everything else that is not on track.

This is one constant, chosen on the tuning seeds and stable across all three bases:

| k | Precision, base 1000 / 5000 / held-out | Recall of "unreachable", held-out | "Tight" share, held-out |
|---|---|---|---|
| 1.2 | 0.748 / 0.729 / 0.731 | 0.766 | 36% |
| 1.25 | 0.757 / 0.736 / 0.740 | 0.750 | 38% |
| **1.3** | **0.764 / 0.744 / 0.747** | **0.733** | **40%** |
| 1.5 | 0.788 / 0.771 / 0.779 | 0.651 | 49% |

Held-out with k = 1.3: day 14 precision 0.775, day 35 precision 0.718. Per persona, reported only: novice 0.78, weak on signs 0.72, returning 0.64, strong 0.42 (few cases, learners near the bar with very small hours), irregular 0.95, fast forgetter 1.00.

The states by exam date (held-out, k ≈ 1.28):

| Exam date vs. true ready day | On track | Tight | Not reachable |
|---|---|---|---|
| under 0.7 | 0 | 7 | 405 |
| 0.7 to 1 | 0 | 177 | 400 |
| 1 to 1.4 | 0 | 316 | 293 |
| 1.4 and over | 19 | 264 | 91 |
| never ready | 0 | 210 | 320 |

The fitted split (A2 score, threshold for 0.75 on the tuning seeds) gives 0.734 held-out with more recall (0.889) and fewer "tight" dates (26%). It carries the simulator-fit risk of A2, so it is a later step, not the first.

**Gate wording that would need a DECISIONS entry (Tester and SME):**
- Safety, unchanged: 0 unreachable dates shown on track; 100% of clear cases not shown on track; recall of "not on track" ≥ 0.95. Today and B3 both give 1.000.
- Precision ≥ 0.7, measured on the "not reachable" state.
- A floor, so the gate cannot be passed by calling everything "tight": recall of the "not reachable" state ≥ 0.7. B3 gives 0.733.
- Reported, per persona and per probe day: the "tight" share, the share of clear cases shown "not reachable" (76% for B3), precision and recall.

**What the screen says.** The SME owns the exam-date wording and UX owns the layout. This is a draft only:
- On track: unchanged ("Your date, {date}, looks reachable.").
- Not reachable: unchanged (`review.goal.behind`, with one or two options and "Keep my plan", D-09).
- Tight, new: "Your date, {date}, is tight. At {minutes} minutes a day you may just make it, or not." It gets the same one or two options, worked out from the top of the hours range: "Study N minutes a day" (only if N ≤ 120), and "Ask to move your exam to about {date}". "Tight" is never shown as on track.
- On the balanced goal set about 40% of reads become "tight" instead of "you will not be ready". Those are the learners for whom "not ready" was wrong more than half the time (41% of the "tight" dates are truly unreachable).

**Risk:**
- "Tight" could be read as "fine". The options stay on the card, so the learner still gets an action.
- The change alters what the gate measures, not the number. It must be argued as that, not as a lower bar.
- The strong persona's "not reachable" precision is low (0.42). It is reported only, as D-07 says, but the SME should see it.
- Size of the change: `GoalStatus` gets a `tight` kind in `goals.ts` (about 10 lines in `planGoal`), en and it strings, Today, Progress and Result, the unit cases, `summarizeGoals` and `formatReport`, `LIMITS`, `gates.test.ts`, and TEST-PLAN section 5. About a day of BE and FE work after the decision. Other gates are not touched: "on track" is decided exactly as today.

### C. Other options measured
- **C1, restate the clear case.** A learner who never reaches the bar counts as clear only if their true E at the exam is above 1.8 + 0.5 (or + 1.0). Precision does not move (0.605 to 0.610). Even at E above 2.8, fast forgetters' far dates look reachable at day 14. The restatement is still fairer, and it can go into the same DECISIONS entry.
- **C2, BE option 2 of wave 3.** Precision is measured only outside 0.8 to 1.25 of the ready day: 0.678 with today's planner and 0.670 fitted. It does not pass and is dropped.
- **C3, read the goal only from day 35** (show "too early to tell" before). Day-35 precision is 0.615. It does not pass and is dropped.

## Recommendation
- B3 with k = 1.3: three states, the "on track" test unchanged, "not reachable" only when the middle estimate needs more than 1.3 × the time left.
- With the gate wording above, the held-out result is: precision 0.747, recall 1.000, 0 shown on track, every clear case not on track, "not reachable" recall 0.733.
- Optionally add C1 to the same entry.
- Keep A2, the fitted forecast, as a later model task, judged on held-out seeds and, once they exist, on real learners.
- No two-state option reaches 0.7 under today's rules. That includes a forecast fitted to the simulator itself.
