# Stats page and the Back link in first run

Owner: UX, with the SME (content, wording, honesty of the numbers) and BE (what the facade can give). Written 24/12/2026 on branch `w7/design`, from `origin/w6/engine`, with DECISIONS up to D-70 (`w6/fix-1`, `w6/fix-3`). New decisions: D-71 (Stats) and D-72 (Back). Renumbered at the w8 merge after main's D-62 to D-64 (D-76).

Reference: the parent app's Stats tab (`~/patente-model/js/stats.js`, read-only clone). Taken from it: one card per question the learner asks, a number with one plain line under it, every chart with a table, a calibration card behind an answer gate. Not taken: weights, source tables, server fit checks, risk histograms, formulas, SIDA data, anything personal.

Where this page and a DECISIONS entry differ, the entry wins.

## 1. Why

Learners ask "why this topic today?" and "is the app's guess about me right?". Today and Progress answer "what next" and "where am I"; nothing shows the model at work. A Stats page lets a curious learner check the app instead of trusting it, in plain words, with the uncertainty said out loud. It changes no number the other screens show (D-70: one verdict per day).

Second, a first-run fix: after picking a language, a learner cannot go back to change it (persona round, 24/12). Setup and the start of the Check get a Back link.

## 2. Scope

| Story | What |
|---|---|
| S1 | Navigation: Progress gets sub-tabs **Progress \| Stats** |
| S2 | Card "If the exam were today": expected errors, its range over time, pass chance in words, mocks on the same chart |
| S3 | Card "Your practice": answers and minutes per day, right answers per week |
| S4 | Card "Topics and rules": per chapter and per rule, likely right out of 10, with how sure |
| S5 | Card "Mistakes and reviews": open and learned, due today and next 7 days |
| S6 | Card "Mocks": history against the pass mark and what the app expected that day |
| S7 | Card "How today's plan was picked": each step with its reason and the numbers behind it |
| S8 | Card "Does the app guess right?": expected against actual right answers, after 300 answers |
| S9 | Card "What these numbers cannot see" |
| S10 | Facade `getStats()` and the engine additions (BE) |
| B1 | Back on Setup to the language choice, keeping what was entered |
| B2 | Back on the Check's start card to Setup |
| B3 | Welcome on a return visit: the current language marked; a change re-loads the pack |

Not in scope: a 5th main tab; sharing or exporting stats; any server; per-statement risk lists; anything that names theta, IRT, FSRS, posterior, logit, calibration or Brier on screen.

## 3. Where it lives (S1)

- Progress gets two sub-tabs at the top, the same component and style as **Mistakes | Words**: **Progress | Stats** (IT **Progressi | Statistiche**). Routes: `#/progress` (as now), `#/progress/goal` (as now, D-51), new `#/progress/stats`.
- The main tab **Progress** stays marked on both sub-tabs.
- One text link at the end of Progress's topic bars: "How the app works this out" / "Come lo calcola l'app" → `#/progress/stats`, focus on the "Topics and rules" heading.
- Help gets one line under Progress: "Stats shows what the app has worked out from your answers." / "Statistiche mostra cosa ha capito l'app dalle tue risposte."
- **Why not a 5th tab** (UX, PO to confirm): the four tabs are the daily loop; Stats is read now and then by the curious. A 5th tab costs width at 1024px and wraps sooner on narrow screens (UI-SPEC 4). The sub-tab reuses a pattern learners already know, so no new component.
- The sub-tabs show once the main tabs show (after the Result, or the check stopped; UI-SPEC 3).

## 4. Page layout

Column 720px, cards as UI-SPEC 4, in this order. Title "Stats" / "Statistiche". Under it one lead line:

> EN: What the app has worked out from your answers, and how it uses it to plan your days. All of it is worked out on this device.
> IT: Cosa ha capito l'app dalle tue risposte e come lo usa per pianificare le tue giornate. Tutto è calcolato su questo dispositivo.

Then a short in-page list of the card titles (links that move focus to each card heading, D-52 scroll margin). No filled button on this page except the empty state's (section 6); the page is for reading. No pass-% anywhere (UI-SPEC 9 as amended by D-71).

Every card: `h2` title, one or two plain lines, the chart (if any), and a "Show as a table" / "Mostra come tabella" disclosure with the same numbers. Every estimate says "about" or a range. Integers only (the calibration card included).

### S2 "If the exam were today" / "Se l'esame fosse oggi"

- Big line: "About {mid} errors in a mock" / "Circa {mid} errori in una simulazione".
- Under it: "Most likely between {lo} and {hi}. You pass with 3 or fewer." / "Molto probabilmente tra {lo} e {hi}. Si passa con 3 errori o meno."
- Pass chance, in words, never as a headline and never as a percentage: "Out of 10 mocks today, you would pass about {n} (between {nLo} and {nHi})." / "Su 10 simulazioni oggi, ne supereresti circa {n} (tra {nLo} e {nHi})." n = round(10 × pass), and n, nLo and nHi are kept within 1 to 9 (D-74). "9 or more" only when the unclamped round(10 × pass) is 10 (pass ≥ 0.95): "you would pass 9 or more, and likely at least {nLo}" / "ne supereresti 9 o più, e probabilmente almeno {nLo}"; "1 or fewer" only when it is 0 (pass < 0.05): "you would pass 1 or fewer, and likely at most {nHi}" / "ne supereresti 1 o meno, e probabilmente al massimo {nHi}". Any other n = 9 or n = 1 reads "about 9" / "about 1" (D-75). When nLo = nHi, the bracket is left out.
- "One mock can still land outside this range: which statements come up is partly luck." / "Una singola simulazione può comunque uscire da questo intervallo: conta anche la fortuna nelle domande estratte."
- Same numbers as Progress and Today: the held value of the day (D-70). Line: "Worked out at your first visit today, as on Progress. It changes tomorrow." / "Calcolato alla prima apertura di oggi, come in Progressi. Cambia domani." Not shown until `w6/fix-1` (D-70) is merged and Stats reads the held E (D-74).
- With `firstEstimate` (D-70) the card carries the "First estimate" / "Prima stima" tag and: "It rests on {n} answers, so the range is wide." / "Si basa su {n} risposte, quindi l'intervallo è ampio."
- **Chart** "Your expected errors, day by day" / "I tuoi errori previsti, giorno per giorno": x = study days (up to the last 60), y = errors 0 to 30, scaled to the data with at least 0 to 10. A line for the expected errors (from the engine's day series), a shaded band for the range (from the daily snapshot, S10), a dashed line at 3 labelled "Pass mark: 3" / "Soglia: 3", and each handed-in mock as a square at its errors. Legend in text, not colour alone: line, band, square.
- The band exists only from the day the snapshot started: "The range is shown from {date}, when the app started keeping it." / "L'intervallo è mostrato dal {date}, da quando l'app ha iniziato a conservarlo." The line goes back to the first study day.
- Table: Day · Expected errors · Range · Mock errors.

### S3 "Your practice" / "I tuoi esercizi"

- "Study days: {days} of the last 28. About {minutes} minutes on a study day." / "Giorni di studio: {days} degli ultimi 28. Circa {minutes} minuti in un giorno di studio." (median minutes over study days).
- Bar chart, last 28 days: answers per day; a day with no answers is an empty slot, not a gap in the axis. No streaks, no targets drawn, no colour for "good" days (UI-SPEC 9).
- "Right in practice: {right} of {total} this week." / "Giuste negli esercizi: {right} su {total} questa settimana." Then a small chart of right answers out of 10 per week, last 8 weeks (weeks with under 20 answers are shown as "too few" in the table and left out of the line).
- Honesty line (SME to confirm): "The plan picks statements you are likely to get wrong, so this share can stay flat while you improve. The estimate above and your mocks are the fair measure." / "Il piano sceglie domande che probabilmente sbagli, quindi questa quota può restare ferma anche se migliori. La stima qui sopra e le simulazioni sono la misura giusta."
- Table: Day · Answers · Minutes · Right.

### S4 "Topics and rules" / "Argomenti e regole"

- Lead: "Topics that cost you the most errors in the exam come first: how often you miss them, and how many exam questions each has." / "Prima gli argomenti che ti costano più errori all'esame: conta quanto spesso li sbagli e quante domande escono su ognuno." (D-77)
- One row per chapter (`ChapterName`, fix-5, marks the Italian part with `lang="it"`): a range bar 0 to 10 with a dot for the likely right answers out of 10 and the band for the range; text "In the exam you would likely get {lo} to {hi} of 10 right here." / "All'esame qui ne faresti giuste probabilmente da {lo} a {hi} su 10."; the exam weight as on Progress ("About 2 questions in the exam"); a "how sure" word (below).
- "How sure", from the width of the range out of 10: 2 or less "Fairly sure" / "Stima abbastanza sicura"; 3 to 5 "Not sure yet" / "Stima ancora incerta"; over 5, or under 3 answers, "Too few answers yet" / "Ancora poche risposte", with no dot, only the dashed empty bar (as Progress, D-45).
- Each chapter row opens (a disclosure, closed by default) "Rules in this topic" / "Regole di questo argomento": the rules of that chapter (subtopic names, D-66), same bar and words. Rules with under 3 answers are folded into one line: "{n} rules with too few answers yet." / "{n} regole con ancora poche risposte."
- Order: expected errors cost (exam weight × chance of a wrong answer), highest first. This is not the same as Progress's "weakest first" (D-70 `rankTopics`); the lead line says which order it is. SME/PO to confirm that two orders on two sub-tabs are acceptable; the fallback is the D-70 ranking here too.
- The table lists every chapter and rule: Topic · Rule · Likely right of 10 · Range · How sure · Answers.

### S5 "Mistakes and reviews" / "Errori e ripassi"

- "{open} still open, {closed} learned." / "Errori aperti: {open}. Imparati: {closed}." (D-77)
- "{today} due today, {week} more in the next 7 days." / "{today} da ripassare oggi, altri {week} nei prossimi 7 giorni."
- Bars for the next 7 days (today first), counts on the bars.
- A small line chart of open mistakes over time, from the snapshot (S10), once it has 3 days.
- One line on how a mistake closes: the Mistakes screen's existing text (no new rule wording; SME owns it, D-56).
- Link "Go to Mistakes" / "Vai agli errori" (text link).
- Table: Day · Due.

### S6 "Mocks" / "Simulazioni"

- "Passed {pass} of your last {n}." / "Simulazioni superate: {pass} delle ultime {n}." (D-77) (n up to 5).
- A list, newest first, of handed-in mocks (left mocks are not shown, as Progress): date, "{errors} errors" / "{errors} errori", "Passed" / "Superata" or "Not passed" / "Non superata" in words with a tick or cross icon, and, when a snapshot exists for that day, "The app expected about {mid} that day." / "Quel giorno l'app ne prevedeva circa {mid}."
- The mock squares are on the S2 chart; this card has no chart of its own.
- Empty: "Your first mock appears here." (the Progress string).

### S7 "How today's plan was picked" / "Come è stato scelto il piano di oggi"

- Lead: "The plan fills your {minutes} minutes with what should cut your errors the most: topics that cost you errors in the exam, mistakes due again, and now and then a full mock." / "Il piano riempie i tuoi {minutes} minuti con ciò che dovrebbe ridurre di più i tuoi errori: gli argomenti che ti costano errori all'esame, gli errori da ripassare e ogni tanto una simulazione completa."
- One row per step of today, in plan order, with its state (done, next, later) in words: step title as on Today, size and minutes, the reason line (existing `reason.*` strings), and one "what the app saw" line:
  - `shareTop`, `shareRank`, `share`: "About {weight} questions in the exam; you miss about {miss} in 10 here." / "Circa {weight} domande all'esame; qui ne sbagli circa {miss} su 10."
  - `due`: "{n} mistakes are due today." / "{n} errori da ripassare oggi."
  - `explore`: "Only {n} answers here so far." / "Finora solo {n} risposte qui."
  - `mock`: "Your last mock was {days} days ago." / "L'ultima simulazione è di {days} giorni fa." (or "You have not taken a mock yet." / "Non hai ancora fatto una simulazione.")
  - `repeat`: "Missed in {k} of your last 5 mocks." / "Sbagliate in {k} delle ultime 5 simulazioni."
  - other codes: the reason line only.
- Link "Change your minutes in Settings" / "Cambia i minuti nelle Impostazioni".
- Done day: "Today's plan is done. Tomorrow's is worked out when you first open the app tomorrow." / "Il piano di oggi è fatto. Quello di domani si calcola alla prima apertura di domani." (D-77)

### S8 "Does the app guess right?" / "L'app ci prende?"

- Lead: "Before each answer, the app guesses how likely you are to get it right. Here its guesses meet what happened." / "Prima di ogni risposta l'app stima quanto è probabile che tu risponda giusto. Qui le sue stime si confrontano con quello che è successo."
- Groups by the guess: under 5, 5, 6, 7, 8, 9 in 10. A group is shown with at least 30 answers. Row: "Expected about {p} in 10 right" / "Previste: circa {p} giuste su 10" · "You got {a} in 10" / "Ne hai fatte giuste {a} su 10" · "{n} answers" / "{n} risposte".
- Chart: expected (x) against actual (y), 0 to 10, a dashed diagonal "Where a right guess sits" / "Dove cade una stima giusta", one dot per group, dot size by answers, and the numbers as labels. Table always available.
- Verdict line, from the answer-weighted mean gap (actual − expected) over the shown groups:
  - |gap| ≤ 0.5 in 10: "Its guesses match your answers well." / "Le sue stime corrispondono bene alle tue risposte."
  - gap < −0.5: "It has been too hopeful: you got fewer right than it expected. You may be doing a little worse than the exam estimate at the top shows, so trust your mocks more." / "È stata troppo ottimista: ne hai fatte giuste meno del previsto. Forse stai andando un po' peggio di quanto dice la stima d'esame in alto: fidati di più delle simulazioni." (D-75)
  - gap > 0.5: "It has been too careful: you got more right than it expected. You may be doing a little better than the exam estimate at the top shows." / "È stata troppo prudente: ne hai fatte giuste più del previsto. Forse stai andando un po' meglio di quanto dice la stima d'esame in alto." (D-75)
- Gate: 300 answers in practice, reviews and mocks (the check and "I don't know" are left out). Before that: "This appears after about 300 answers in practice and mocks. You have {n} so far." / "Compare dopo circa 300 risposte tra esercizi e simulazioni. Finora ne hai {n}." with a plain progress bar (`role="progressbar"`, value n of 300).
- Each guess is the one made before that answer, from the answers before it only, so the card cannot flatter the app (S10).

### S9 "What these numbers cannot see" / "Cosa questi numeri non vedono"

Three bullets (SME may add):
- "Nerves and tiredness on the day." / "L'emozione e la stanchezza del giorno dell'esame."
- "What you study outside this app." / "Quello che studi fuori da questa app."
- "Answers on another device: each device keeps its own." / "Le risposte date su un altro dispositivo: ognuno tiene le sue."

## 5. Data (S10, BE)

What the facade already gives: `ProgressView` (topics with right/total/weight, mocks, study days, repeated rules), `MistakesView` (learned, due today, rows with `due`), `TodayView` (steps with reason, chapter, weight, size, minutes, state), `GoalStatus` and the held E of the day (D-70), `chapterList()`, `topicName()`, rule names (D-66).

New, kept to new files plus one appended block in `api.ts`:

```ts
// src/app/statsView.ts (new)
export interface StatsView {
  answers: number;                       // practice, reviews and mocks (check left out)
  firstEstimate: boolean;
  today: { mid: number; lo: number; hi: number; pass: number; passLo: number; passHi: number }; // the held E (D-70)
  series: { day: string; mid: number; lo: number | null; hi: number | null; mockErrors: number[] }[];
  bandSince: string | null;              // first snapshot day
  days: { day: string; answers: number; minutes: number; right: number }[];   // last 28 days
  weeks: { start: string; answers: number; right: number }[];                // last 8 weeks
  chapters: { chapter: number; weight: number; answers: number; pRight: number; lo: number; hi: number;
              rules: { key: string; name: string | null; answers: number; pRight: number; lo: number; hi: number }[] }[];
  mistakes: { open: number; closed: number; dueToday: number; dueNext7: number[]; openSeries: { day: string; open: number }[] };
  mocks: { id: string; day: string; errors: number; expected: number | null }[];
  plan: { stepId: string; reason: ReasonCode; chapter: number | null; weight: number | null; miss: number | null;
          answersHere: number | null; dueCount: number | null; daysSinceMock: number | null; repeatK: number | null }[];
  calibration: { bins: { p: number; n: number; right: number }[]; gap: number | null } | null; // null before 300
}
// src/app/api.ts (appended): export async function getStats(): Promise<StatsView>
```

Engine additions (small, in the engine files, unit tested):
- `expected()` also returns, from the same 200 samples, per-chapter 10th and 90th percentiles of the wrong chance (`pwLo`, `pwHi`) and of the pass chance (`passLo`, `passHi`). No extra sampling.
- `subSkill(a, eb, key)`: the chance right for a rule at the mean of its items, with the 10th to 90th range from the rule's spread (`a.sub[key].v`), via `linkP`. Cheap.
- `replay(..., { onPredict })`: an optional hook called before each answer is applied, with `pCorrect` and the outcome, for non-check answers that are not "I don't know". The facade keeps the last 3,000 in a ring. Replay already runs; nothing new is stored, so the card covers all history from the first day.
- **Daily snapshot**: when the held E of the day is first computed (D-70), the facade writes `{ day, mid, lo, hi, pass, open }` under the settings key `statsDaily` (one entry a day, at most 365, oldest dropped). It is part of "Save a copy" like other settings keys. The band chart starts at the first snapshot, and the page says so.
- Accuracy per day and week: one pass over the events already in memory (right/answered per local day, check left out).

Budgets: `getStats()` under 100 ms after Progress has loaded, on the reference machine with 20,000 events (Tester measures). Stats is its own lazy chunk; charts are hand-drawn SVG, no chart library; the JS budget of D-10 holds.

## 6. States

| State | What Stats shows |
|---|---|
| Check under 25 answers | One card: "Your stats start after 25 answers in the check. You have {n}." / "Le statistiche compaiono dopo 25 risposte nel test iniziale. Finora ne hai {n}." Filled button "Finish the check" / "Finisci il test". |
| Check 25+ (partial or done), first day | S2 with "First estimate", S4 with mostly "Too few answers yet", S3 with one day, S5/S6 empty states, S7, S8 gated. |
| No mocks | S6 empty line; no squares on S2. |
| No mistakes | S5: "No open mistakes." / "Nessun errore aperto." |
| Snapshot under 2 days | S2 chart shows the line only and the `bandSince` line. |
| Under 300 answers | S8 gate with progress bar. |
| After a restore | Snapshot restored with the copy; if the copy has none, the band starts again from today (the line still covers all days). |
| Loading / error | UI-SPEC 4 skeleton after 300 ms; error card "The stats could not be worked out. Your progress is safe." [Try again]. |

## 7. Accessibility

- Every chart is an `svg` with `role="img"` and an `aria-label` that says the finding in one sentence ("Expected errors went from about 12 to about 6 over 20 study days; the pass mark is 3."), followed by the "Show as a table" disclosure with a real `table` (`caption`, `th scope`).
- No meaning by colour alone: band and line differ by fill and stroke, mock squares by shape, passed/not passed by word and icon. Contrast 3:1 for chart marks, 4.5:1 for text, in both themes (the token test covers the new chart tokens, which reuse existing ones).
- Keyboard: sub-tabs, in-page links, disclosures and table regions are Tab stops; wide tables sit in a focusable, labelled scroll region on narrow screens. Focus on arrival goes to the page `h1`; in-page links move focus to the card heading with the D-52 scroll margin.
- 200% zoom and 390px: cards stack, charts scale to the column, nothing clipped; tables scroll inside their region.
- `prefers-reduced-motion`: nothing on this page moves anyway (UI-SPEC 10).
- Statements are not shown on this page; rule and chapter names keep `lang="it"` on their Italian part.

## 8. Back link (B1 to B3)

**B1 Setup.** A text link "Back" / "Indietro" above the title, same style and place as "Back to Settings" (D-47), first Tab stop in the main column. It goes to Welcome (`#/welcome`).
- What was entered is kept: Setup writes a draft `{ choice, picked, minutes }` to the settings key `setupDraft` on every change (no `setupDone`), and reads it before the prefs on open. So the browser's Back and the link behave the same. "Start the check" clears the draft.
- An invalid picked date is kept as typed, with its error shown again on return.

**B2 Check start card.** On the intro card only (before "Begin"), the same "Back" / "Indietro" link, to Setup with the stored values. Once "Begin" is pressed the check is open (`checkState: 'partial'`) and Back is gone; Pause works as now. Language can still be changed in Settings. *Deviation from the brief*: the brief asked for Back to the language choice here; UX makes it one step back (to Setup, which has its own Back), because a Back that skips a screen surprises people. PO breaks the tie.

**B3 Welcome on a return visit.**
- `guard` (App.tsx) allows `welcome` and `setup` while `checkState === 'none'`, also with a language set.
- Welcome looks as on the first visit. The button of the current language carries a small line in its own language: "Current" / "In uso" (D-77), and `aria-describedby` to it. Focus goes to the `h1`.
- Picking the same language goes to Setup with the draft. Picking the other one saves `lang`, re-loads that language's help pack (`loadPack`) and the interface strings, sets `<html lang>`, and goes to Setup in the new language with the draft. A pack that fails to load shows the Welcome error as now, in the picked language.
- The restore links stay as they are.

## 9. Strings

All via `t()`, EN and IT in `src/i18n/en.json` and `it.json`, `check-i18n --strict` clean. Keys: `nav.sub.progress`, `nav.sub.stats`, `screen.stats`, `stats.*` (the texts in sections 4 and 6), `nav.back`, `first-run.welcome.current`. The SME signs off the IT and the honesty lines (S2 single-mock line, S3 honesty line, S8 verdicts, S9) before merge (content veto).

## 10. Acceptance criteria

**S1**
- [ ] Progress shows the sub-tabs **Progress | Stats** / **Progressi | Statistiche**; `#/progress/stats` opens Stats with the Progress main tab marked; `#/progress` and `#/progress/goal` work as before.
- [ ] The topic bars end with the link to Stats, which focuses the "Topics and rules" heading.
- [ ] No 5th main tab.

**S2**
- [ ] The expected errors, range and pass words equal the held values Progress and Today show the same day (facade test with the D-70 seed: Progress, then 10 practice answers, then Stats: same numbers).
- [ ] Pass chance appears only as "about n of 10 mocks", never as a percentage or a headline; n = round(10 × pass), shown within 1 to 9, never "10 of 10" or "0 of 10" (D-74); "9 or more" only when round(10 × pass) is 10 and "1 or fewer" only when it is 0 (D-75).
- [ ] The chart has the pass line at 3, the mock squares, the text legend, and the band only from `bandSince`, with the line saying so.
- [ ] "First estimate" tag on the first day with answers.

**S3**
- [ ] 28 day slots, empty days drawn as empty; study days and median minutes match the engine's days.
- [ ] The honesty line is present whenever the weekly chart is.

**S4**
- [ ] Chapters ordered by weight × wrong chance; each row has a range out of 10, a how-sure word, and the exam weight; rules open under their chapter.
- [ ] Under 3 answers: no dot, dashed bar, "Too few answers yet".
- [ ] No decimals; ranges are integers with lo ≤ hi.

**S5, S6**
- [ ] Counts equal the Mistakes screen and Progress mock list; left mocks are not shown.
- [ ] Next-7-days bars sum to `dueToday + week`.

**S7**
- [ ] One row per Today step, same order and state as Today; each has its reason line and, for the listed codes, the "what the app saw" line with numbers from the facade.

**S8**
- [ ] Hidden behind the 300-answer gate with the progress bar; check answers and "I don't know" are not counted.
- [ ] Each prediction is made before its answer is applied (unit test: a replay whose outcomes are drawn from the predictions gives |gap| ≤ 0.5 in 10 on 2,000 answers; a replay with outcomes flipped toward wrong gives "too hopeful").
- [ ] Groups with under 30 answers are not shown.

**S9**
- [ ] The three bullets in the interface language.

**S10**
- [ ] `getStats()` under 100 ms after Progress at 20,000 events (Tester run); no new chart dependency; the JS budget of D-10 holds.
- [ ] `statsDaily` is written once per day at most, capped at 365, included in "Save a copy" and restored.
- [ ] The engine changes leave every existing gate number unchanged (the Tester re-runs the D-66 gates; the new outputs are additive).

**All cards**
- [ ] No on-screen word from: theta, IRT, FSRS, posterior, logit, calibration, Brier, model, algorithm (unit test over `stats.*` strings in both languages).
- [ ] Every chart has an `aria-label` sentence and a "Show as a table" table; axe clean in both themes; keyboard only; 200% zoom and 390px with nothing clipped; EN and IT screenshots at 1280×800 and 1024×640.
- [ ] Every empty state in section 6 has a seed and a screenshot.

**B1 to B3**
- [ ] Setup shows "Back" / "Indietro" as its first Tab stop; it opens Welcome; picking the same language returns to Setup with the date choice, the picked date and the minutes as left.
- [ ] Browser Back from Setup does the same.
- [ ] Changing IT → EN on Welcome shows Setup in English, `<html lang="en">`, and the first practice "Why" in English; EN → IT the same in Italian (e2e, `PW_LOCAL=1`).
- [ ] The Check intro shows "Back" before "Begin" only; it opens Setup with the stored values; after "Begin" it is gone and `#/welcome` redirects as before.
- [ ] Once `checkState` is not `none`, `#/welcome` and `#/setup` still go to Today (guard unit test).
- [ ] The current language on Welcome is marked "Current" / "In uso" in words and announced.

## 11. Ownership and merge

New files: `src/app/statsView.ts`, `src/model/stats.ts` (pure builders), `src/ui/screens/Stats.tsx` and `Stats.module.css`, `src/ui/shared/Chart*.tsx` if needed, `tests/model/stats.test.ts`, `tests/ui/stats.test.tsx`, `tests/e2e/stats.spec.ts`, `tests/e2e/first-run-back.spec.ts`.

Shared files, small edits, done after `w6/fix-1`, `fix-3` and `fix-5` merge:
- `src/app/api.ts` (fix-1): one appended `getStats()` block and the snapshot write next to the D-70 hold.
- `src/app/router.ts`, `App.tsx` (fix-1): one route line, one `Screen` case, the guard change (B3).
- `src/model/engine/expected.ts`, `ability.ts`: the additive outputs and the `onPredict` hook (BE).
- `Progress.tsx` (fix-5): the sub-tab bar and the link.
- `Welcome.tsx`, `Setup.tsx`, `Check.tsx` (fix-3): the Back link, the draft, the current mark.
- `en.json`, `it.json`, UI-SPEC (+ IT), DECISIONS (+ IT): D-71, D-72.

## 12. Open for sign-off

- **SME** (veto): pass chance as "about n of 10 mocks" on Stats (amends UI-SPEC 9 there only); the honesty lines; the IT strings; the how-sure thresholds.
- **PO**: Stats as a Progress sub-tab; B2 one step back instead of to the language; two topic orders (S4).
- **BE**: the 100 ms budget; the snapshot key in backups.
- **Tester**: the seeds of section 6 and the gate re-run.
