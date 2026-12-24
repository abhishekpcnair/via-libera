# w7-r1 UX and HCI review (Back links and Stats, round 1)

Reviewer: UX designer, with the HCI checks. Branches reviewed: `w7/back` at `afcbc04` (D-73, B1 to B3) and `w7/stats`
at `ce168a5` (D-72 spec, D-74 build notes, UI-SPEC 5.14). Both cut from `w6/engine`. Checked for clarity to a
non-technical learner, EN and IT wording, and a11y.

Capture (local, not committed):

- Stats: the builder's `test-results/stats-shots/` on `w7/stats`: full page and one image per card, EN and IT, light
  and dark, 1280x800, 1024x640 and 390x844, plus the empty state. I looked at every card at 1280 and 390 in both
  languages, and the full pages.
- Back: no screenshots came with the branch, so I built `afcbc04`, served it with `vite preview` in WSL on its own
  port, and drove Welcome -> Setup (EN, 2 months, 45 min) -> Back -> Welcome -> Italiano -> Setup -> Check intro ->
  Indietro -> Setup at 1280x800 and 390x844 with Playwright. I also read the Welcome buttons' accessible names.

## Verdict

**Back: go from UX**, with one major (K1) that the PO should rule on before merge. The flow does what the learner
asked for: they can go back, change the language, and keep what they chose.

**Stats: go from UX for the merge, not for a release on its own.** One blocker (S-B1): a line on the exam card says
something that is not true until `w6/fix-1` is merged. The page is clear and honest in both languages, and the a11y
work is careful (role="img" with one-sentence labels, a table for every chart, shape not colour, a contents nav). The
main problem is length: the Topics card has 27 near-identical rows and makes the page about 11,000 px tall on a phone
(S-M1).

## Blockers

| ID | Branch | What | Fix |
|---|---|---|---|
| S-B1 | w7/stats | Exam card: "Worked out at your first visit today, as on Progress. It changes tomorrow." (`stats.exam.held`, IT "Calcolato alla prima apertura di oggi..."). On this branch `statsSource().E` reads `derived().goal.E`, so the numbers move with every answer during the day (builder's own open item). A learner who sees "About 7 errors" change to "About 6" after a session, under a line saying it is fixed until tomorrow, stops trusting the page. | Merge only after `w6/fix-1` (D-71) and switch to `goalVerdict().E` with `pwLo/pwHi/passLo/passHi` kept in `GoalHold.E`, as the builder notes. If Stats has to ship first, hide this line until then. Tester to confirm on the merged build. |

## Back (`w7/back`)

What works:

- Setup: "Back" / "Indietro" sits right under the h1, is the first Tab stop, and has a clear focus ring (390 shot).
  The choices come back after Back, browser Back/Forward and a reload.
- Check intro: "Indietro" is above the card and gone after "Comincia". Good: no way back into Setup once answers exist.
- Welcome: the language already chosen says "Current" / "Attuale" in its own language. Picking the other one switches
  the whole interface, and Setup comes back in that language with both choices kept.

| ID | Sev | What | Suggestion |
|---|---|---|---|
| K1 | Major | Back from the Check intro to Setup shows **"Pick a date: 24 February 2027"** selected, not "In about 2 months", which is what the learner picked (`setup-it-return-1280`; the e2e expects "Scegli una data"). "Start the check" clears the draft and the prefs keep only a date. The learner sees a choice they did not make and may think the app changed their plan. D-73 says the choices are kept. | Keep the draft (choice + picked + minutes) until "Comincia", or store the relative choice with the date, so the same radio comes back. PO ruling if the date form is kept on purpose. |
| K2 | Minor | Welcome: "Current" is small grey text at the foot of the card, with no other mark (`welcome-back-1280`). Easy to miss, and a learner may not know that pressing the current card simply goes on. | Give it a small check mark or the selected border used by the Setup radios. Wording for the SME: "Current" is fine; "In uso" reads more naturally in Italian than "Attuale" for a language. |
| K3 | Minor (a11y) | The Welcome button's name already contains "Attuale" (text inside the button) and `aria-describedby="lang-current"` points to the same text, so a screen reader says it twice. | Keep one: either the visible text in the name, or `aria-describedby`, not both. |
| K4 | Nit | "Back" is a bare word with a lot of space above and below; it reads like a stray link on first look. | A leading arrow ("‹ Back" / "‹ Indietro", arrow `aria-hidden`) as on other back links, if UI-SPEC has one; otherwise leave. |
| K5 | Note | Not covered yet: the first practice "Why" in the newly picked language after a switch (builder's open item). | Add to the e2e before release; Tester call. |

## Stats (`w7/stats`)

What works:

- The empty state is one short line and one button ("Your stats start after 25 answers in the check. You have 5." /
  "Finish the check"). Clear.
- The pass chance is always "about n of 10 mocks", never a %. "Out of 10 mocks today, you would pass about 1 (between
  0 and 2)" is easy to understand, and the luck line under it is honest without scaring.
- Mocks use an X mark plus "Not passed", so nothing depends on colour. Charts keep their keys in words ("Line: expected
  errors", "Square: a mock you handed in"). Dark mode reads well.
- The contents links at the top make a long page usable, and "How the app works this out" on Progress lands on
  Topics with focus there.

| ID | Sev | What | Suggestion |
|---|---|---|---|
| S-M1 | Major | Topics and rules lists all 27 topics, each 4 to 5 lines, and with the current seeds almost every row says "7 to 9 of 10" and "Fairly sure". On a phone this card alone is about 8,000 px (`stats-topics-it-light-390x844`). A learner cannot find what matters, and the rows look the same. | Show the first 5 (the costliest, which is the point of the order) and put the rest behind "Show all 27 topics" / "Mostra tutti i 27 argomenti". Keep the table for all. |
| S-M2 | Major | The range bar on each topic has no scale or end labels, so it means nothing to a learner beyond the sentence next to it. The marker is the same dark dot on every row. | Either label the ends (0 and 10), or drop the bar on narrow screens and keep the sentence. The sentence already carries the number (the bar is `aria-hidden`, which is right). |
| S-M3 | Major | "Rules in this topic" is a `<details>` styled as an underlined link with no disclosure mark. It looks like it goes somewhere; it opens in place. The same name repeats 27 times for screen-reader users. | Add the usual triangle/chevron; give the summary a hidden topic name ("Rules in this topic: Safe distance"). |
| S-m1 | Minor | How today's plan was picked: the exam-size fact appears twice in each item ("...Circa 2 domande all'esame." then "Circa 2 domande all'esame; qui ne sbagli circa 3 su 10."). Also "Mistakes to review: 9 statements" sits next to "135 mistakes are due today" with nothing linking the two; a learner may think 126 were dropped. | Drop the repeat from the reason line. Say "9 of the 135 due today" / "9 dei 135 di oggi" (SME wording). |
| S-m2 | Minor | Your practice, weekly line: the x axis starts at 30 October but data starts in December, so 70% of the chart is empty (`stats-practice-it-light-1280x800`). Same for the errors chart, where the band is only a thin sliver at the last day; the note under it explains why, but the sliver reads as a glitch. | Start the axis at the first week with data. For the band, draw nothing until there are 2 days of it, and keep the note. |
| S-m3 | Minor | Does the app guess right?: "6 in 10: Expected about 6 in 10 right · You got 7 in 10" repeats "6 in 10". "Too careful" / "too hopeful" describe the app as a person; a learner may read "careful" as praise. | "When it expected 6 in 10, you got 7 in 10 (266 answers)". For the verdict, e.g. "It has been expecting less than you got" / "Si aspettava meno di quanto hai fatto". SME has the veto. |
| S-m4 | Minor | Exam card at 390: the y labels "3" and "0" nearly touch, and chart text is small even after the D-74 change (`stats-exam-it-dark-390x844`). | Drop the "0" label when the pass line is at 3 or below, or give the chart more height on narrow screens. |
| S-n1 | Nit | The full-page screenshots show the sticky app bar drawn in the middle of the page. That is how Playwright stitches a fixed header, not an app bug. | None in the app; capture per card (already done). |
| S-n2 | Note (pre-existing, not this branch) | At 390 the top bar wraps the four tabs into two rows with the gear between, in both languages. | Raise against the app bar owner (`w6/fix-1`). |

IT wording for the SME (not a veto from UX, but they read stiffly to me):

- "All'esame qui ne faresti giuste probabilmente da 6 a 8 su 10." -> "All'esame, qui probabilmente ne indovineresti da 6
  a 8 su 10."
- "Molto probabilmente tra 4 e 10" is stronger than the EN "Most likely between 4 and 10". "Più probabilmente tra 4 e
  10" or "Di solito tra 4 e 10".
- "Stima abbastanza sicura" / "Stima ancora incerta": good.

## Decisions needed

- PO: K1 (relative choice or the date on return); Stats as a sub-tab under Progress (already open); S-M1 (show 5 then
  "Show all").
- SME: "Attuale" vs "In uso"; the guess verdict wording (S-m3); the IT lines above; how a mistake closes (builder's
  open item).
- Tester: S-B1 on the merged build; the 100 ms budget on the reference machine; seeds that give "Not sure yet" and
  low topic ranges, so the other states can be looked at in round 2.
