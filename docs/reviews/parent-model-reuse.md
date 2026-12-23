# Via Libera: what to borrow from the parent learning model (PO ruling)

## 1. Summary

The parent app (A) has one learner but real data. Its strongest findings are about where errors come from, not about its constants. Most mock errors come from questions never missed before. Weakness sits in rules (subtopics) and single items, not in chapters. An old miss stays a strong signal for months. Hand-made difficulty sources were mostly noise. Via Libera (B) is model-first and built for many users with no history, so we keep its engine and drop A's personal constants and SIDA logic. We borrow four things:

- **Mock hygiene.** Record real timing and first-versus-final answers, draw unseen items first, store freshness and missed subtopics per mock, and count only fresh mocks toward booking.
- **Error review.** After an error, serve sibling questions on the same rule instead of re-asking the same sentence.
- **Rule-level signals.** Use subtopics missed in 2 of the last 5 mocks in the plan, in revision, in the debrief and in booking.
- **Measurement that can fail.** Add AUC and calibration slope, first-seen calibration, simulator fidelity checks and stress personas shaped like A's data, negative controls, a logged prediction per answer, and an on-device real-data fit check.

Two items are correctness fixes and come first:
- Mock answers are saved with ms 0 and changed 0, which skews pace, minutes and M1.
- The app's M5 is a copy of the gated `bookTheExam`, and the two already differ.

Several items change frozen DEF-07 or D-05 numbers. Each of those needs a DECISIONS entry and a fresh held-out base before it ships.

### Rulings on disagreements

| Topic | Positions | Ruling |
|---|---|---|
| Mock draw window | BE/SME: 14-day unseen-first, fresh if 70% or more unseen. Tester: skill updates use only first answers, so warm mocks do not inflate g. The real harm is in raw-error booking rules, and 14 days is stricter than the exam. | Draw: items answered in the last 3 days go last, then least recently seen. The 14-day window is a sim variant only. Store the 14-day unseen share on each mock and count a mock toward booking only if the share is 0.7 or more (SME, D-05 owner). Old rows count as fresh. |
| Mistake closing | BE: loosen (2 days at least 3 apart, drop s >= 21). SME: keep, and run-of-4 would close own misses too early. | SME veto on pedagogy: no rule change now. Tester adds closing unit tests and a sim false-close measure. The backlog problem goes to the reviewShare ramp. Revisit with false-close data. |
| Booking bar | PO: keep D-05, rule check as advice only. SME: add fresh mocks, none of the last 5 above 5 errors, and later "no subtopic missed in 2 of the last 5". | D-05 is an SME rule, so the SME wins. Fresh and "none above 5" go in now. The repeated-rule condition goes in only after the sim shows the 85% gate still holds. Until then it is shown as advice on M5 (PO). |
| Mock gap | SME: gap 1 from M4, at most 2 counted mocks a day. PO: stage gaps (3 in sharpen, 1 in final). BE: daily mocks only if 40 or more minutes. | Final 7 days: gap 1 when minutes >= 40. Sharpen: gap min(current, 2). From M4: gap 1 only when minutes >= 40, else keep D-20's 2. At most 2 counted mocks a day, an hour apart. sim.ts must call the app's mockGap. Needs SME sign-off because it amends D-20. |
| READY_BEFORE buffer in the on-track test | BE/SME: use fits(left - 3). PO: leave planGoal alone, it worsens DEF-07. | PO: not in planGoal now. Use it only for the stage schedule and as a report-only sensitivity row (Tester). Take PO's calendar floor (minDays) instead: it can only remove on-track reads. |
| Sibling answer mode | BE: 'w'. SME: 's' or 'w', but state it. | 'w': updates the subtopic, not LEVEL_MODES. Selection depends only on observed answers, so the update stays valid. Tester veto: ships only if the sim ablation (TUNE.errSiblings) lowers true E beyond seed noise. |
| Behaviour after a miss | Tester: pCorrect should stay below its pre-answer value from +1 day. BE: short-term recall in B already matches A (13 of 17 re-asks right). | Allow higher pCorrect for the first few days (recall). Require it below the pre-answer value at +30 and +120 days. Expect that test to fail today: log it as a defect and fix it with the delta work. |
| Mock-only readiness | BE: show it and book on the more pessimistic number. PO: use it only to downgrade "not reachable" to "tight". Tester: report it only, never show it. | First report-only in the sim and realcheck. PO's downgrade guard becomes a DEF-07 candidate. BE's pessimistic-booking idea waits for the measured gap. |
| Stop line | PO: 120 minutes. SME: 150 minutes. | SME veto on pedagogy: 150 (MAX_MINUTES + 30). Advise, never lock. |
| Reviews before a mock after a break | BE: mark that mock not cold, or drop the reorder. SME: keep the reorder (w4-r1, D-50). | Keep the reorder. Tag that mock `warm` and leave it out of mockReadiness. Freshness still covers booking. |
| First-guess goal notice on Today | PO: hide it. Tester: that would hide a warning. | Compromise: during the first-guess phase, show a one-line goal state on Today instead of the full card. Needs a D-29/D-49/D-50 amendment and Tester and SME sign-off. |
| Interleaving | BE: shuffle inside blocks. SME: a daily Mixed block. | Shuffle inside a block in v0.6 (free). The Mixed block waits until v0.9 and needs a D-32 entry plus a sim gate. |

## 2. Borrow

| # | Idea | From A | Change in Via Libera | Effort | Milestone |
|---|---|---|---|---|---|
| 1 | Test the shipped booking function | tools/modeltest.js:5-12; tools/fitcheck.py:457-480 | api.ts M5 calls `goals.bookTheExam` or shares one helper with it (fixes the n >= 30 and abandoned-mock mismatch). Parity test over random mock lists. Test that LegacyRates matches chapterRates to 1e-9. | S | v0.6 (blocker) |
| 2 | Real mock timing and first-versus-final answer | js/session.js:11-17, 316-318; js/model.js:367-374 | Keep {first, last, ms, ts} per mock index. Write them at hand-in with changed = 1 (right to wrong) or 2 (other change). Add mock minutes to the day total. Skip ms = 0 in the pace window, also on replay. M1's change count starts from the first mock that has the field. Debrief line: "Changed answers: N, M from right to wrong" (IT/EN). | S | v0.6 |
| 3 | Unseen-first mock draw, freshness, missed subtopics | js/model.js:506-516; js/session.js:331-338 | drawExam(lastSeen, now): items answered in the last 3 days go last, then least recently seen, quota and figure rules kept. Pass it from the free mock and from currentPlan. TestRow gets `fresh` (14-day unseen share >= 0.7) and `missedSubs` (wrong plus unanswered qids). Bump ENGINE_VERSION. Port both modeltest draw checks. | S | v0.6 |
| 4 | Error review with sibling questions | js/model.js:525-532, 601-609; js/session.js:74-101, 535-554 | Replace startMockReview's same-sentence re-ask. Per wrong subtopic: rule note (or the Why lines), then 3 siblings from eb.bySub (checked, not answered in the last 3 days, unseen first, at least one with the opposite answer). Fall back to the chapter when a subtopic has fewer than 4 items. At most 5 subtopics or about 12 minutes; subtopics missed in 2 of the last 5 mocks first. Same step after practice with errors. Mode 'w'. Exempt from dedupeTopics/mergeBlocks. Ships only if the TUNE.errSiblings sim ablation shows a gain. | M | v0.6 |
| 5 | No same-day re-ask of a missed item | js/session.js:62, 100 | Leave today's missed qids out of chapterDraw top-ups and reviews. Backstop: `lastWrongDay` on ItemState, and no rightDays credit on that day. Unit test. | S | v0.6 |
| 6 | True statement on the same rule after a wrong answer | js/session.js:134, 144 | answer() returns `sameRule`: a checked VERO sibling, preferring unseen. Show it under the Why (IT/EN) and leave it out of that day's plan. | S | v0.6 |
| 7 | Rules missed in 2 of the last 5 mocks drive revision | js/model.js:586-587, 643-648 | From missedSubs: a 'rules' step after the mock (finishes D-33; Today already routes it), then a 10-item block limited to those subtopics. Skip for 3 days after a revision of that chapter. val x1.5 in buildPlan for those subtopics. Exempt from dedupeTopics. | M | v0.6 |
| 8 | Name the rule, not the chapter | docs/EVALUATION-MODEL.md:120-123; js/session.js:332 | Add `sub` to StatementView. weakRules in the mock debrief. Show the subtopic on wrong rows and on Mistakes rows. Chapter name as fallback. SME clean-up of IT subtopic labels, then EN translations. | S (+ SME content) | v0.6 |
| 9 | Booking additions | js/model.js:394-406 | M5 / bookTheExam: last 3 mocks fresh, and none of the last 5 above 5 errors. "No subtopic missed in 2 of the last 5" stays advice on M5 until the sim keeps the 85% gate, then becomes a condition. The sim must produce fresh and missedSubs. Power-curve unit test, and a false-ready rate for both rules. Align the D-05 wording with the real metric. | S | v0.6 (condition c: v0.9) |
| 10 | Count at most 2 mocks a day | js/model.js:649-651 | A third mock that day is scored and debriefed but not counted toward M4/M5. The UI says why (IT/EN). | S | v0.6 |
| 11 | Discrimination and calibration gates | tools/fitcheck.py:66-85, 158-163 | sim summarize: within-learner AUC (>= 0.65), calibration slope 0.8-1.2, top decile at least 1.5x the base rate, eceFirst <= 0.06, E-range coverage 0.70-0.90, signed E bias within 0.5 at days 10/20/30, pass-chance Brier and reliability. Limits set on seeds 1000/5000 and judged on a named held-out base. | S | v0.6 |
| 12 | Gates that can fail, plus invariants | tools/fitcheck.py:497-515; tools/modeltest.js:116-180 | controls.test.ts: running accuracy fails AUC, a frozen E fails the day-30 check, a random planner loses. buildPlan invariants (mock gap, no mock under 20 minutes or before the check, no qid answered today, plan fills its minutes). closing.test.ts for D-06. pCorrect-after-miss property test (+30 and +120 days). Fix the stale test name (0.2 to NEW_LEARNER_PWRONG 0.3) and the comment at ability.ts:220. | S | v0.6 |
| 13 | Simulator fidelity and A-shaped stress personas | docs/EVALUATION-MODEL.md:103-126, 153 | fidelity.test.ts (report-only, bands in DECISIONS): missed-before odds 1.5-4, right-before about equal to never-seen, share of mock errors on never-missed items 0.6-0.9, chapter split-half near 0. Personas: ruleWeak (ch sd 0.1, sub 0.5-0.8, item sd about 1.1), itemHeavy, stressPriors (b0 independent of truth) plus a b0 = 0 ablation. ECE <= 0.10 on them. | M | v0.6 |
| 14 | Parent risk model as a comparator | js/model.js:277-287 | ParentRisk in sim.ts: faded +1.2/-1.3 at a 21-day half-life, no +1.0 SIDA term, chapter term from 40 answers. theta prior fixed in DECISIONS before the run. Report-only gate: engine log-loss <= parent, AUC >= parent - 0.01. | M | v0.9 |
| 15 | Variance structure and persistent misses | js/model.js:266-287; docs/EVALUATION-MODEL.md:104-126 | One combined re-tune on the tuning seeds: PRIOR.ch 0.1-0.15, PRIOR.sub 0.3-0.35, PRIOR.delta 0.8-1.0 (or a learned per-lapse kappa), FSRS join unchanged. Rank weakInCheck by subtopic posterior, or raise CHECK_WEAK_MIN to 5. No loss on weak-on-signs. Re-run DEF-07. | M | v0.9 |
| 16 | Mocks are measurement | docs/EVALUATION-MODEL.md:126-129 | Remove 'x' from learns, or apply learnStep x0.5. Sim ablation. | S | v0.9 (same re-tune as #15) |
| 17 | Fading old level evidence | js/model.js:248-253 | Raise DRIFT.g/ch toward a 14-21 day evidence half-life. Tune with an "improving fast" persona against the signed-bias gate. | M | v0.9 (same re-tune) |
| 18 | Pass chance includes ability uncertainty | js/model.js:241, 255 | pass = mean over the 200 draws of passChance(pw_draw). The error band comes from the mixture. Unit test: pass(sampled) < pass(mean) when the variance is large and E < 3. SME reviews copy if numbers drop. | S | v0.9 |
| 19 | Log the prediction with each answer, plus an on-device fit check | js/session.js:16; tools/fitcheck.py:56-181 | Optional `p` and `ev` on EventRow; D-23 entry for tuple positions 10-11, old backups import unchanged. tools/realcheck.mjs and real.test.ts behind VL_REAL, prequential replay, report only, nothing written to the repo or sent anywhere. | M | v0.9 |
| 20 | Mock-only readiness cross-check | js/model.js:245-256 | Beta prior centred on E/30, worth 2-3 mocks and fading, 14-day half-life, fresh and non-warm mocks only. Report-only in the sim and realcheck, with the E-minus-mock gap as a drift alarm. Not shown to users. | S | v0.9 |
| 21 | Course stages to an exam date | js/model.js:472-491, 621-624 | `stage` in PlanCtx from the exam date. Sharpen starts at 60% of the span from the stored first study day (A's version is effectively dead code). Final = last 7 days: mock gap 1, reviewShare high, new items only on focusSubs (repeated mock misses plus today's errors). Three dated bars on Progress. With no date, the plan is byte-identical to today. The sim passes the stage too. | M | v0.9 |
| 22 | Extra block after the plan | js/model.js:630-654 | One offer at a time: "More: today's error rules" (about 10 new items on today's wrong subtopics). In the final stage, a mock if none was taken today. Update coachNext's 'rules' guard. | M | v0.9 |
| 23 | Break and stop nudges | js/model.js:231; js/session.js:564-575 | Inline line every 45 active minutes, between sessions, never in a mock. Past 150 minutes: "Stop for today" on the done card, with Practice still available. Not a notice slot (D-29). IT/EN, SME wording. | S | v0.9 |
| 24 | Milestone checks with own numbers and progress bar | js/model.js:394-437 | milestones() returns `checks[]` {key, have, need, ok}. Progress shows them on the current stop, with a bar and aria value. Mark road.ts as legacy. | M | v0.6 |
| 25 | Suggested dates on weekdays | js/model.js:441, 460-467 | nextWeekday on UTC ISO days for moveTo and noDate lo/hi. Unit case. SME confirms Saturday sessions. | S | v0.6 |
| 26 | Calendar floor on "on track" | js/model.js:447-450 (re-cast) | `minDays` (distinct passing-mock days still needed for M5) in GoalInput. fits(L) also needs L >= minDays. DECISIONS entry and a new held-out base. | S | v0.9 (DEF-07) |
| 27 | Mock-pass guard on "not reachable" | js/model.js:245-256, 379-384 | When the last 3 counted mocks each have 3 errors or fewer, show "tight" instead of "not reachable". Never touches on-track. Judged per persona on a new held-out base. | M | v0.9 (DEF-07) |
| 28 | Trend from mocks and a reason line | js/model.js:379-384, 451-453 | Show "Your recent progress is slower, so the estimate is later" when n0Recent > 1.2 x n0. Candidate: a flat Theil-Sen of mock errors against hours (6 or more fresh mocks over 3 or more hours) stretches n0Recent. DEF-07 candidate under D-49. | M | v0.9 (DEF-07) |
| 29 | Interleave within a block | js/model.js:534-542 | Shuffle the order across a block's subtopics. Mixed block across 5 or more chapters later (D-32 entry, sim gate). | S / M | v0.6 / v0.9 |
| 30 | Review-share ramp | js/model.js:610-626 | Tune TUNE.reviewHi to 0.25-0.33 on the returning and strong personas, held-out. Also helps drain the open-mistake backlog. | S | v0.9 |
| 31 | Parent planner as comparator | js/model.js:592-629 | runParent in sim.ts (SIDA removed, porting choices fixed in DECISIONS). Report engine minus parent true E per persona. | L | post-v1 |
| 32 | Per-learner option switch rule | tools/fitcheck.py:304-373 | selectOpts at 500 events, then every 250: prequential replay of 2-3 candidates on the last 7 days. Switch only at log-loss -0.01, AUC +0.02, slope 0.8-1.2. Fall back to a plain FSRS/Leitner queue if AUC < 0.60. FSRS refit selftest before refit is turned on. | L (selftest S) | post-v1 |
| 33 | Leitner ablation | js/model.js:14 | `scheduler: 'fsrs' or 'leitner'` as an option and ablation row. Leitner is the fallback for #32. | M | post-v1 |
| 34 | What-if minutes line and booking hint | js/model.js:458-461 | "At N minutes a day: ready by about {date}" (same planGoal; hidden during first-guess). Text-only hint: "Driving schools often book a few weeks ahead." | S | v0.9 |
| 35 | First-guess goal state on Today | js/model.js:383 | One-line goal state instead of the full notice during first-guess ("past" is unchanged). Amends D-29/D-49/D-50. | S | v0.9 |
| 36 | Re-estimate priors from real data | docs/EVALUATION-MODEL.md:119-126 | Once fit-check reports are shared by hand: compare log-loss with and without b0 per feature, and re-estimate NEW_LEARNER_PWRONG and the PRIOR variances. b0 stays clamped at ±1.5 until then. | S | post-v1 |

Small hygiene items, all S and v0.6:
- Rename the SIDA describe in modeltest.test.ts:192-239 to legacy-only.
- Header comment on src/model/time.ts saying it is the sim baseline, not the app planner.
- UI test: no meaning, Why or English gloss during a running mock.
- Test: no rules or revise step before an open mock in getToday.
- Offer once to restore the earlier minutes after the exam date is removed or passes.
- dailyTarget: drop it from the app facade unless the SME wants "core steps" copy (keep it in the sim).

## 3. Already covered

- **Rule value for fresh items:** B's E-drop-per-minute with posterior skill and Thompson sampling is the principled version of A's smoothed rule rate.
- **Fresh-heavy practice:** reviews capped at 15%. Only the ramp tuning is open (#30).
- **Leitner ladder:** FSRS-5 covers it. Leitner stays only as a fallback (#33).
- **Chapter level from 40 answers with k = 40:** hierarchical shrinkage does this. The variance size is handled in #15.
- **Reading:** a per-learner read skill plus trap features. Only the missing mock "changed" data was wrong (#2).
- **Mocks stay cold:** no English and no Why in mocks, and no revision placed before a mock (now pinned by tests).
- **Mock timing:** timeOk in M4, blanks count as errors, no pause (D-34).
- **First baseline:** the 60-item adaptive check (M0) is a better cold start than a cold mock.
- **Exam-date wording:** three states with options and the 120-minute line (D-49, D-51).
- **Measured pace:** the lower of setting and 14-day mean, which is stricter than A.
- **Budget raised by explicit tap only:** "Study N minutes", D-09.
- **Performance:** the 20k-answer stress test is under 500 ms.
- **Quota and draw checks.**
- **Own-mistake closing:** D-06 already uses spaced retrieval plus opposite-sibling transfer. Tests and false-close measurement are in #12, not a rule change.

## 4. Not borrowed

| Idea | Reason |
|---|---|
| SEPT_PRIOR, SIDA import, sidaQueue, school-sheet exclusion, UNKNOWN_CH boost | One learner's import. B has no SIDA path (D-24), and its users start with no history. The hierarchical prior, the check and Thompson sampling cover cold start. |
| 1-right and run-of-4 closing | A applies these only to imported SIDA misses. For fresh own misses they would close too early (SME veto). |
| Loosening D-06 closing now | SME veto. Measure the false-close rate first. |
| A's 10-mock booking rule as a gate | D-05 SME veto. A's own review found it too strict, and it means a long road for public users. Its useful parts (freshness, none above 5, repeated rule) are taken in #9. |
| Daily cold mock from day 1 | Fit a repeat test-taker. For novices it is costly and early mocks overstate weakness. Gaps shorten only near the exam or from M4. |
| Early stop after 6 right | Saves little in 10-item blocks and cuts the contrast siblings. |
| Auto-raised daily budget | Breaks D-09's explicit choice and "a plan she can finish". |
| Earliest date at the day cap; two minute figures ("X, Y to be safe") | Assumes pace not shown, and the lower figure would fail the on-track test (D-49 bans "should/almost" wording). |
| "Practical" % chance to pass on the goal card | False precision given the DEF-07 hours ratio of 0.5-1.3. It would read as a verdict (P3). |
| Hours from work items (2 h per error, 0.45 h per mock) | Hand-set for one learner. B's forecast is calibrated and gated. Only the mock calendar floor is taken (#26). |
| M0 as cold mock, M1 tag-based reading, M2 at 40 answers per chapter | B has no wording tags (out of scope), and the SME thresholds in D-20 are more achievable. |
| READY_BEFORE inside the on-track test (now) | Changes a frozen rule and worsens DEF-07's open S1. Used only for stages and as a sensitivity row. |
| Extra old-SIDA block and A's second-mock extra outside the final stage | No import. Scope is kept to one offer at a time. |

## 5. DEF-07 (date warning) and v0.5

**DEF-07.** These items help, but each one changes a frozen rule. Each needs its own DECISIONS entry before the run, a re-run on tuning seeds 1000/5000, and a new held-out base (D-49):

- **#26 calendar floor (minDays):** the safest one. It only removes on-track reads that the booking rule cannot meet before the date, so the D-09 safety rows can only improve.
- **#27 mock-pass guard:** aims directly at the weak not-reachable precision for strong learners (0.42) and returning learners (0.64). It never touches on-track.
- **#28 slowing line and flat mock trend:** the only signal that is not self-referential for learners who have plateaued (the coin-flipper shows E 9.4 against a truth of 15).
- **#17 drift and the #11 signed-bias gate:** a stale, pessimistic g pushes dates toward "not reachable".
- **#2 mock minutes:** today mock minutes are not counted, so effectiveMinutes is too low and goals look worse than they are. The fix moves the DEF-07 rows, so re-run the gates with it.
- **#21 stages and #10 mock gaps:** give real mock evidence in the last week.
- **#35 first-guess goal line and #25 weekdays:** wording and display only. #25 shifts the no-date window, so check the no-date gate rows.

**v0.5.** If v0.5 is still open, only take items that leave the gate numbers unchanged:
- the #1 parity fix (it exposes a real M5 difference for short or abandoned mocks, which is a finding, not a regression);
- the #12 tests and the stale test name;
- the mock UI no-English test;
- the progress bar part of #24.

The mock-data fix (#2) is a correctness bug. It moves pace and goal numbers, so it should go into v0.5 only if a gate re-run fits. Otherwise it is the first item of v0.6.

## 6. Ordered backlog for the next wave

1. **M5 parity:** api.ts calls bookTheExam; parity tests for M5 and LegacyRates (#1). Tester blocker, because the gates must test shipped code.
2. **Mock answer data fix:** ms, first/last, changed, day minutes, ms = 0 skipped on replay, plus the debrief "changed answers" line (#2).
3. **Gate tooling:** AUC, slope, top decile, eceFirst, E coverage, signed bias, pass-chance calibration, negative controls, buildPlan invariants, closing tests, pCorrect-after-miss property test, stale test name (#11, #12).
4. **Simulator fidelity and stress personas:** ruleWeak/A-shaped, itemHeavy, stressPriors, with bands in DECISIONS (#13).
5. **Unseen-first drawExam and TestRow fields:** `fresh` and `missedSubs`, with ENGINE_VERSION bumped (#3).
6. **Error review with siblings:** replaces the same-sentence re-ask; no same-day re-ask plus the lastWrongDay backstop; TUNE.errSiblings ablation as the ship gate (#4, #5).
7. **Rules step for repeated misses:** completes D-33, with the val boost, rule names in the debrief and Mistakes, SME label clean-up and the true-statement-on-same-rule card (#7, #8, #6).
8. **Booking additions:** fresh mocks and none above 5, at most 2 counted mocks a day, power curve and false-ready rate, D-05 wording; SME sign-off (#9, #10).
9. **Progress and dates:** milestone checks, progress bar, weekday dates, shuffle inside blocks (#24, #25, #29).
10. **Combined engine re-tune:** PRIOR ch/sub/delta, no learning in mocks, drift; judged once on a new held-out base, with DEF-07 re-run (#15, #16, #17).
11. **Prediction from draws:** pass chance and error band from the 200 draws (#18).
12. **Logged prediction and realcheck:** `p` and `ev` on EventRow, D-23 entry, realcheck on device; then mockReadiness report-only (#19, #20).
13. **DEF-07 candidates:** minDays, mock-pass guard, slowing line or flat mock trend. One DECISIONS entry each, then a held-out judgement (#26, #27, #28).
14. **Exam-date stages and nudges:** stages, the after-plan extra block, mock gaps by stage, break and stop nudges, the what-if line, the booking hint, the first-guess line, the review-share ramp (#21, #22, #23, #34, #35, #30).
15. **Later comparators:** ParentRisk, then the parent planner (#14, #31).
16. **Post-v1:** per-learner switch rule with FSRS refit selftest, Leitner ablation, prior re-estimation from shared reports (#32, #33, #36).
