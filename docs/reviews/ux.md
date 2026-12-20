# Review: UX designer

Reviewed: PRD, EXAM-AND-CONTENT, UI-SPEC (my own draft, reviewed as hard as the others), TECH-DESIGN-FE, TECH-DESIGN-BE, TEST-PLAN, against PLAN.md.
Severity: **blocker** = cannot build or accept as written; **major** = a learner is misled, stuck or excluded; **minor** = fix in the next draft.

## Blockers

### B1. The 60-statement check contradicts the "2 minutes" criteria, and stopping early has no flow
- Docs: PRD (US-08, section 6), PLAN (v0.3 "done when"), UI-SPEC 3 and 5.3, TECH-DESIGN-FE 4.
- UI-SPEC says the check takes about 15 minutes. PRD wants "a plan within 2 minutes of opening" and "6 of 6 persona agents reach Today within 2 minutes".
- PRD says a learner who "leaves the check early still gets a plan". UI-SPEC has no such exit: no navigation until the Result is seen, and the FE guard sends "no check done" back to the check. A learner who stops is locked in the check on every visit.
- Proposal:
  - After 25 answers (one per chapter, which is how `nextCheckItem` starts) the Pause sheet and the session bar offer "See my result now". Before 25, "Stop for now" saves and reopens on the check, with a "Continue the check (12 of 60)" card and a "Skip the check" link.
  - A skipped or short check gives a Result with a wide range and says so. The rest of the check is folded into the first Today blocks.
  - Rewrite the criteria: "first statement of the check within 1 minute of opening" and "Result within 2 clicks of leaving the check after 25 answers". Drop "Today within 2 minutes".
  - This also answers OQ8: no separate 30-statement check is needed.

### B2. The bank size and the exclusions differ in three docs
- Docs: PRD 3 (6,953 of 7,139; 186 excluded), EXAM-AND-CONTENT 4 (146 excluded, 9 duplicates, 6,984), PLAN (186), TECH-DESIGN-BE 7 (build fails on a duplicate qid; SME says keep the first row).
- These numbers appear in About and in build gates. The build cannot pass both rules on duplicates.
- Proposal: the SME numbers win (6,984). PRD and PLAN are corrected. `build-content` dedupes the 9 known pairs first and fails on any other duplicate. About shows no count, only "statements not found in the list are left out", so the text cannot go stale.

### B3. The Revision screen and the mock's basic interaction are missing from UI-SPEC
- Docs: UI-SPEC (mine), PLAN (`src/ui/Revision`), PRD 3 ("revision cards"), TECH-DESIGN-FE 4 (`#/revision/:id`), TECH-DESIGN-BE 3 (`revisionSuggestions`).
- Revision has a route, a model function and a PRD line, but no screen, no place in the navigation and no copy.
- The mock does not say what happens after an answer: stay, move on, or how a chosen answer looks. "Hand in" is the filled button for the whole 20 minutes, one click from ending the exam.
- Proposal:
  - Revision: a step type inside Today and a "Rules to read again" list under Practice. One rule note per card, one "Next" button, no new tab. If the team cannot spec it in v0.3, cut it from v1 in PRD and remove the route.
  - Mock: an answer marks the button as chosen and stays. "Next" (Avanti) is the filled button until the last statement; "Hand in" is outlined until all 30 are answered, then filled. "Hand in" always asks for confirmation, also with zero unanswered.

## Major

### M1. The reason line "about 0.4 of your exam errors" is model jargon
- Docs: PLAN, PRD US-04, UI-SPEC 5.5, TECH-DESIGN-BE 1 and 4.5.
- A fraction of an error means nothing to Marco. It breaks our own rule "no model terms". With Thompson sampling and the information bonus it may also not be the true reason a block was picked.
- BE returns `Reason` codes but the list of codes is not written anywhere, so UX cannot write the strings and the Tester cannot check them.
- Proposal: BE publishes a closed list, each code taken from the largest term of the score. UX writes one sentence per code:
  - `share`: "Right of way: your weakest topic. 2 questions in the exam."
  - `due`: "Mistakes from last week, before you forget them."
  - `explore`: "Speed limits: you have not tried this topic yet."
  - `contrast`: "Pairs that look alike: one true, one false."
  - `mock`: "A full exam, to see where you stand."
- PRD US-04 changes "its share of expected errors" to "the reason code and the topic". A Vitest check proves every code has an IT and EN string.

### M2. No English names for the 25 chapters and 656 subtopics
- Docs: PLAN (content layout), TECH-DESIGN-BE 7, UI-SPEC 5.4, 5.5, 5.10, EXAM-AND-CONTENT 5.
- UI-SPEC shows "Right of way". No pack holds English topic titles. An EN user would get "Pannelli integrativi" on Result, Today, Mistakes and Progress.
- Proposal: add `content/lang/en/topics.json` with the 25 chapter names, written by the SME, audited in full. Subtopic titles stay Italian with `lang="it"` and the glossary. EN chapter rows show both: "Right of way (Precedenza e incroci)", so the learner learns the exam word.

### M3. Goal warning: "exactly two options" is contradicted three times
- Docs: PRD US-06, UI-SPEC 5.11, TECH-DESIGN-BE 4.6, TEST-PLAN 2.
- UI-SPEC adds a third choice ("Keep it as it is"). BE offers only one option above 180 minutes a day. The Tester's invariant demands both, always. `GoalStatus` also has `past` and `onTrack.spareMinutes`, which have no UI.
- "Study 175 minutes a day" is not a real choice for anyone. Setup and Settings only offer 15/30/45/60, so "50 minutes" cannot even be stored.
- Proposal:
  - Options: add minutes (only when the new total is 90 or less), move the date, and a text link "Keep my plan". The card can be closed and returns only when the gap changes by 5 minutes or 3 days.
  - It shows on Result, Today and Progress. Not in Settings.
  - Minutes in Settings become a stepper, 10 to 120 in steps of 5; Setup keeps the four quick choices.
  - Add the `past` state: "Your exam date has passed. Set a new date or remove it."
  - PRD and the Tester's invariant are reworded to "one or two options, never a lowered target".

### M4. The goal check uses the minutes the learner promised, not the minutes they study
- Docs: TECH-DESIGN-BE 4.6, PRD 1 (priority "honest") and US-06, UI-SPEC 5.5.
- `dailyTarget` shrinks to the 20th percentile of real days. A learner who set 30 and studies 12 gets a 12-minute day, while `planGoal` can still say "reachable" on 30. That is the quiet lowering the PRD forbids, moved from the bar to the plan.
- Proposal: after 5 study days `planGoal` uses the measured minutes. Today says it once: "You planned 30 minutes a day and study about 12. At this pace you are ready around 20 April." with the M3 options. One extra unit test: promised 30, measured 12, date reachable only at 30, result is `unreachable`.

### M5. Day one asks for the check plus a full day
- Docs: UI-SPEC 5.4 and 5.5, TECH-DESIGN-BE 4.6, PRD 6 ("achievable days").
- After a 15-minute check the learner lands on "Today: 3 steps, about 30 minutes". A 30-minute learner is asked for 45 on the first day.
- Proposal: check answers count toward day one. Today shows only what is left, or "Done for today" when nothing is. The simulator counts the check the same way.

### M6. Result headline is a single number after 60 answers, and is harsh at the low end
- Docs: PRD US-05 and US-09, UI-SPEC 5.4, TECH-DESIGN-BE 4.4.
- "Fewer than 60 answers gives a range" never fires right after a 60-statement check. Sixty answers over 656 subtopics is thin; `passBand` already exists.
- "About 7 errors today" can be read as "you made 7 errors today". For a learner with weak Italian who taps "Non lo so" often it becomes "About 19 errors", next to a goal warning, minutes after install.
- Proposal:
  - Wording: "If you took the exam today: about 6 to 9 errors. 3 or fewer pass." IT: "Se facessi l'esame oggi: circa 6-9 errori. Ne sono ammessi al massimo 3."
  - A range is shown while the band is wider than 2 errors, whatever the answer count. PRD US-05 is changed to that rule, which is testable.
  - Above 10: "More than 10 errors. That is normal at the start." No goal warning on the first Result; it waits until Today on day two.

### M7. "Help text is marked as help" has no design, and AI text is shown as fact
- Docs: PRD 5 (content accuracy), EXAM-AND-CONTENT 5 (20% rewrite rate on a hard sample), UI-SPEC 5.6.
- Why opens by itself on a wrong answer, which is when the learner trusts it most.
- Proposal: every Why, English meaning and note carries one small fixed line: "Explanation written for this app. The official answer is above." (IT: "Spiegazione scritta per questa app. La risposta ufficiale è sopra.") The official answer is always shown apart from the help, in `--ink`, not in the blue help style.

### M8. "This explanation looks wrong" needs a GitHub account
- Docs: PLAN (Languages), PRD US-13, UI-SPEC 5.6, EXAM-AND-CONTENT 9.
- Most learners have no GitHub account. The link drops them on a sign-in page in English. The takedown contact has the same problem.
- Proposal: the link first acts on the device: "Hide this explanation" (the `whyFlag` pref already exists in BE). Then a second, optional line: "Tell us on GitHub (needs a free account)". Journey 4 checks that the click sends nothing by itself.

### M9. Getting the Windows app is designed for developers
- Docs: PLAN (v1.0, Autonomy rules), PRD US-15 and US-19, TECH-DESIGN-FE 9 and 10.
- The only download path is the README and the Releases page. With an unsigned file, Edge blocks the download first ("isn't commonly downloaded": Keep, Show more, Keep anyway), and only then SmartScreen appears. The docs cover only the second warning.
- Web and Windows keep separate data. A learner who starts on the web and then installs sees an empty app and thinks progress is lost.
- Proposal:
  - The web app is the main path. Help has "Use it like an app" (browser install) first, and "Windows installer" second, with a direct link to the latest `.exe`.
  - The help page shows both warnings, with screenshots, in IT and EN.
  - The Windows first run asks: "Did you already study in the browser? Bring your progress" and opens Restore.
  - PRD US-15 adds the Edge download warning; US-19 adds "a learner reaches the installer from inside the web app in 2 clicks".

### M10. The default window does not fit the PRD's reference laptop
- Docs: PRD 5 (1366×768), PLAN and TECH-DESIGN-FE 10 (window 1200×760), TECH-DESIGN-FE 11 (4 cores, 8 GB), TEST-PLAN 4 (1280×800 and 1024×640).
- 760px plus the title bar is taller than a 768px screen with a taskbar (about 720px usable). The window opens partly off screen on the machine we name as the target.
- The two docs name different reference machines and different budgets (JS 300 KB against 170 KB, cache 8 MB against 7 MB).
- Proposal: window 1100×680, clamped to the work area, size and position remembered. One reference machine: the PRD's. One budget table, in the PRD; FE quotes it. Add 1366×625 (a browser on that laptop) as a third screenshot size, or replace 1280×800 with it.

### M11. Phones: three docs, three answers
- Docs: PRD 3 ("as-is, without tuning"), UI-SPEC 2 and OQ1 (nothing below 960px), TECH-DESIGN-FE 8 ("usable down to 360px").
- A free public web app for 18-year-olds will be opened on a phone first, whatever we plan. "Usable" has no definition and no test.
- Proposal: no phone design in v1, but a floor that can be tested: at 360×640 the first-run journey completes, nothing scrolls sideways, the answer buttons are on screen. The four tabs wrap to a second row; no new components. One screenshot pass at 360×640 for the session screens only. Under 600px wide a one-line note: "Made for a computer screen. It works here, but is not tuned for phones."

### M12. Single-letter keys V, F, N clash with screen readers and fail WCAG 2.1.4
- Docs: UI-SPEC 5.3 and OQ3, TECH-DESIGN-FE 12, PRD US-18.
- In NVDA and JAWS browse mode, V, F and N are navigation keys. WCAG 2.1.4 requires single-character shortcuts to be switchable or active only on focus. Axe does not catch this.
- Proposal: the keys work only while focus is inside the answer group. A Settings switch "Keyboard shortcuts" (on by default) turns them off. The keyboard-only journey uses Tab and Enter, so it proves the app works without them.

### M13. Persona P4 and the alt-text work aim at the wrong need
- Docs: PRD 2 (P4), UI-SPEC OQ6, TECH-DESIGN-FE 12 and 13, EXAM-AND-CONTENT.
- 57% of the bank depends on a figure. Describing a sign usually gives the answer away, and a learner who cannot see the figures cannot use most of the app. The learners who really need access here are low-vision (zoom, large text), dyslexic, and keyboard-only users.
- Proposal: P4 becomes "low vision or dyslexia, keyboard user". v1 ships a neutral label ("Figure for this statement") and no generated alt text. The sign name is shown and announced after the answer. Effort goes to zoom, text size and the figure Lightbox (in FE's component list, missing from UI-SPEC: click or Enter on a figure enlarges it). Read-aloud goes to the post-v1 backlog.

### M14. Pinned buttons and "no scrolling" break at 200% zoom
- Docs: UI-SPEC 4 and 11, TECH-DESIGN-FE 12, TEST-PLAN 4.
- At 1024×640 and 200% zoom the viewport is 512×320 CSS px. A pinned session bar, pinned answers and a pinned 30-dot grid leave no room for the statement.
- "Fits with no scrolling at the largest text size" and "the statement area scrolls" are both in the spec; the Tester cannot test both.
- Proposal: pinning applies only when the viewport is at least 560px high; below that the page scrolls normally. Testable rule: with the fixture "longest statement plus tallest figure" at each size and text step, both answer buttons are fully on screen at 1280×800 and 1024×640. Zoom check: at 200% nothing is clipped or covered.

### M15. Mock pause and resume are undefined
- Docs: UI-SPEC 3 and OQ2, PRD US-10, TECH-DESIGN-FE 4, TECH-DESIGN-BE 2 (`Test.aided`).
- "Pause exits and the session resumes later" cannot be true for a timed mock. A mock resumed the next day, or with a running clock behind a sheet, gives a result that feeds E and the mock chart.
- Proposal: a mock has no Pause. The button is "Leave the mock" with a confirmation: "The mock ends and is not counted." A left mock is stored as abandoned: its answers train the engine, but it is not in the mock chart or the E-to-mock check. Closing the window mid-mock does the same. SME confirms.

### M16. Today can stack five cards
- Docs: UI-SPEC 5.5 and 8, TECH-DESIGN-FE 9 and 10.
- FE adds an "Install app" card and an update banner to Today. UI-SPEC already has the backup card, the goal warning and the tour. "One thing per screen" is gone on the screen that matters most.
- UI-SPEC does not cover the install card, the update banner or "Ready to use offline" at all.
- Proposal: at most one notice on Today, below the route, by priority: goal warning, update, backup, install. None during the tour or on day one. "Ready to use without internet" is one quiet line shown once on Today, not hidden in Settings. I add these to UI-SPEC.

### M17. Backup copy for a non-technical learner
- Docs: UI-SPEC 5.5 and 5.12, TECH-DESIGN-BE 6, TECH-DESIGN-FE 9 and 10.
- "Save a copy" downloads a JSON file. The learner does not know where it went, what it is, or that the web and Windows apps do not share data. `persist()` is asked at two different moments (FE: after the check; BE: after the first session) and in some browsers shows a permission prompt with no context.
- The web address is not frozen. A renamed repo or a custom domain wipes every web user's progress; FE froze only the Tauri origin.
- Proposal:
  - File name `via-libera-progress-2027-03-03.json`. After saving: "Saved in your Downloads folder as … Keep this file. To bring your progress back: Settings, Restore."
  - Restore offers merge only. The reset dialog offers "Save a copy first".
  - `persist()` is asked once, after the Result, with no extra dialog of our own.
  - Release rule: the Pages URL is frozen from v0.5, same as the Tauri origin.

### M18. The first road stop stays open after the check
- Docs: TECH-DESIGN-BE 4.7 (M0 needs 120 answers), UI-SPEC 5.10, PLAN (milestones).
- The learner finishes the "Check" and Progress shows the "Check" stop as not done.
- Proposal: M0 is "check finished or 60 answers". The old 120-answer coverage rule moves into "Basics". SME and PO confirm the threshold.

### M19. The simulated usability round cannot measure what the PRD asks of it
- Docs: PLAN (Autonomy rules), PRD US-17 and section 6, TEST-PLAN.
- Agents reading screenshots do not get confused like people, and "within 2 minutes" is not a property of a Playwright run. TEST-PLAN does not describe the round at all.
- Proposal: the Tester adds a section. Each persona gets tasks with a checkable answer taken from the screenshot alone: "What do you press next?", "Are you ready for your exam date?", "Where did your saved copy go?", "What does this warning want from you?". A wrong or unsure answer is a "confused" issue. Count clicks, not seconds. The final report lists "no test with real learners" as a known risk.

### M20. Test gates differ between PRD, BE and Tester
- Docs: PRD 4 and 6, TECH-DESIGN-BE 3, 8 and 9, TEST-PLAN 3 and 5, PLAN.
- Learner types: 4, 6 and 5. Learners: 200, 200/40 and 500. Engine gain: "80% of runs" against "mean and 5 of 6 personas". Achievable days: "at least 80%" against "75 to 85%". ECE bins: equal-mass against equal-width. Model checks: 44 against 43. PR path filters differ.
- Not my area, but a release cannot be signed off against three versions of a gate.
- Proposal: TEST-PLAN section 5 is the single source. PRD and BE link to it and carry no numbers of their own.

## Minor

### m1. Selected and focused answer buttons look the same
- Docs: UI-SPEC 2, 5.6, 5.7, 11.
- Selected is a 2px `--ink` border; focus is a 2px `--ink` ring.
- Proposal: selected = 3px `--ink` border plus a tick icon and `aria-pressed`. The focus ring keeps its 2px offset.

### m2. Verdict wording is ambiguous
- Docs: UI-SPEC 5.6.
- "Wrong: this is FALSE" can be read as "the statement is wrong".
- Proposal: "Not right. The answer is FALSO." / "Non è giusto. La risposta è FALSO." The answer word stays Italian in both languages.

### m3. Italian strings need an SME pass
- Docs: UI-SPEC 6, 9 and OQ9, EXAM-AND-CONTENT 9.
- "Si passa con 3 o meno" is stiff. UI-SPEC says "statements" but gives no Italian word; the SME's About text says "domande", which is what learners and driving schools say.
- Proposal: "Ne sono ammessi al massimo 3." IT uses "domande" everywhere. Pass and fail: "Superato / Non superato", with "(all'esame: idoneo / respinto)" once in the debrief. SME decides.

### m4. "Non lo so" is not exam wording
- Docs: UI-SPEC 7, TECH-DESIGN-FE 6, TECH-DESIGN-BE 4.1.
- VERO and FALSO are exam words and stay Italian. "Non lo so" is ours; an EN learner with weak Italian may not read it.
- Proposal: it follows the interface language ("I don't know"). OQ7: it counts as wrong in the headline, and the intro card says so. OQ4: not offered in practice or mocks.

### m5. Check: no way back from a slip
- Docs: UI-SPEC 5.3.
- A mis-tap moves on after 150ms and cannot be fixed.
- Proposal: a text link "Change my last answer" on the next statement, one step back only.

### m6. Setup: "Skip" next to a form that is already optional
- Docs: PLAN, UI-SPEC 5.2, PRD US-08.
- Both buttons do the same when nothing is filled in. A native date field is hard for low digital skill, and many learners have no exact date yet.
- Proposal: no Skip button. The date question has three choices: "No date yet" (preselected), "In about 1 / 2 / 3 months", "Pick a date".

### m7. The tour is a modal gate after a long first run
- Docs: PLAN, UI-SPEC 8.
- Scrim, focus trap and three popovers to say three short sentences.
- Proposal: three inline hints on Today (helper text under the open step, the reason line and the Progress tab), each closed with "Got it", no scrim. Less code and no focus trap to test.

### m8. Mistakes ordering differs
- Docs: PRD US-11 ("ranked by risk"), UI-SPEC 5.9 ("most due first"), TECH-DESIGN-BE 4.3.
- Proposal: grouped by topic, topics ordered by exam weight times open mistakes, rows by due date. A line "34 learned" shows closed mistakes, so the list is seen to shrink.

### m9. Returning after a break has no copy
- Docs: UI-SPEC 5.5, PRD 2, PLAN (returning-learner persona).
- Proposal: after 7 or more idle days Today opens with "Welcome back. Your plan is updated for today." No count of missed days.

### m10. Contrast is "checked by eye"; three graphic pairs fail today
- Docs: UI-SPEC 2 and 11, TEST-PLAN 4, PRD 5.
- Computed from the tokens: `--verde-half` on `--panel` is 2.1:1 (light) and 2.9:1 (dark); `--road-verde` on `--asphalt` is 2.0:1; `--ink-3` on `--sunk` is 4.25:1. Text pairs and `--line-ctl` borders pass.
- Proposal: a small Vitest check reads `tokens.css` and asserts a list of pairs (4.5:1 text, 3:1 controls and meaningful graphics). The road's progress and the half-bars also get a non-colour cue (a tick, a pattern or a label), or darker tokens.

### m11. Settings and theme differ between UI-SPEC and FE
- Docs: UI-SPEC 5.12 and OQ5, TECH-DESIGN-FE 12.
- FE mentions a motion switch that is not in Settings.
- Proposal: no motion switch; the system setting is enough. Theme has three choices: Same as system (default), Light, Dark.

### m12. Small gaps in my own spec
- Docs: UI-SPEC.
- Topic bars do not say what they measure. Mock dots have no numbers. The Welcome error says "Check your connection once". Reset is case-sensitive. Two open tabs are not handled. A shared family laptop is not mentioned.
- Proposal: bars read "6 of 10 right"; dots are numbered 1 to 30; error text "The questions did not load. Check your internet connection and try again."; Reset accepts any case; a second tab shows "Via Libera is open in another tab"; Help says "One learner per browser. For a second learner use another browser profile."

### m13. The journeys miss the flows most likely to break
- Docs: TEST-PLAN 2.
- Not covered: pause and resume, leaving the check early, mock time-out, a text-size change, changing minutes from the goal warning.
- Proposal: fold them into journeys 1, 2 and 6 as extra steps. No new journeys.
