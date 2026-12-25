**English** · [Italiano](it/UI-SPEC.md)

# Via Libera: UI spec (agreed in round 1)

Owner: UX. Updated to D-52 (22/12/2026); where this page and a later DECISIONS entry differ, the entry wins. Source: `PLAN.md` "UI redesign". Token source: the `:root` block of `patente-web.html` (lines 8–75). The open questions were closed in `DECISIONS.md` (D-nn below); section 13 lists the answers.

## 1. Direction

- A calm driving instructor sitting beside you. Warm paper, dark ink, plain words.
- Not official-looking: no ministry blue, crest, tricolour or stamp shapes.
- The road strip is the only brand mark: a 6px asphalt band with a dashed centre line across the top of the window, and the same road drawn large on Progress.
- One thing per screen. One 720px column. One filled button.

## 2. Tokens

### Kept unchanged (light / dark)

| Group | Tokens |
|---|---|
| Surfaces | `--ground` #F4F1EA / #1B2126 · `--panel` #FCFAF6 / #252D34 · `--panel-2` #F7F4EE / #2A333B · `--sunk` #EAE5DA / #303A43 |
| Text | `--ink` #23282C / #E2E6E8 · `--ink-2` #4A5257 / #B4BCC1 · `--ink-3` #656C70 / #9AA4AA (never on `--sunk`) |
| Lines | `--line` #E0DACD / #36404A · `--line-2` #C9C1B1 / #46525D · `--line-ctl` #8F8778 / #6F7B84 |
| Meaning | `--rosso` #B23A42 / #F0908F · `--rosso-w` #F8E8E6 / #3B2A2D · `--verde` #155239 / #95E6C1 · `--verde-w` #E3F0E7 / #22392F · `--verde-half` #86B9A0 / #3F7F63 · `--blu` #2F5F93 / #93B8EA · `--blu-w` #E7EEF6 / #25323F · `--giallo` #7E5E12 / #E5C26E · `--giallo-w` #F6EBD0 / #3A3322 |
| Road | `--asphalt` #3C4247 / #12171B · `--dash` #EDEFEC / #3A444D · `--road-verde` #2F7D5B / #6FC9A0 |
| Marks | `--mark-neg` #F9DC8C / #5A4A17 · `--mark-neg-ink` ink / #F3E9C8 · `--mark-abs` = `--blu` |
| Buttons | `--btn-bg` = `--ink` · `--btn-fg` = `--panel` (dark: `--ground`) · `--scrim` |
| Spacing | `--s-1`…`--s-8`: 4, 8, 12, 16, 24, 32, 48, 64px |
| Radii, shadows | `--r-1` 4 · `--r-2` 8 · `--r-3` 12 · `--r-pill` 999 · `--shadow-1`, `--shadow-2`, `--shadow-3` |
| Type | `--fz` 1 / 1.125 / 1.25 (the 3 text sizes) · `--fs-min` 14 · `--fs-meta` 15 · `--fs-body` 17 · `--fs-s` 18 · `--fs-title` 19 · `--fs-ans` 19 · `--fs-stop` 24 · `--fs-head` 30 · `--fs-num` 40 · `--fs-q` 29 · `--fs-q-en` 19 · `--lh-tight` 1.2 · `--lh-ui` 1.5 · `--lh-read` 1.5 |
| Fonts | `--ui` Archivo · `--serif` Source Serif 4 (both self-hosted, static files, weights 400 and 600 only) |
| Easing | `--e-out`, `--e-inout` |

### Changed or added

| Token | Value | Why |
|---|---|---|
| `--t-1` | 150ms (was 120) | Lower bound of the 150–200 ms rule |
| `--t-2` | 200ms (kept) | Upper bound |
| `--t-3`, `--t-4`, `--e-in` | removed | No long or exit animations |
| `--fs-q-short` | `calc(24px*var(--fz))` | Statement size when window height ≤ 700px |
| `--col` | 720px | The single column |
| `--focus` | `var(--ink)` | 2px ring, 2px offset. Not blue, because blue means help |
| `--tap` / `--tap-ans` | 44px / 56px | Minimum target heights |
| `--shadow` alias | removed | Use `--shadow-1` directly |
| `--fig-ground` | #FCFAF6, never themed | Ground of every figure, thumbnail and lightbox image in both themes, so black outlines and letters stay readable in Dark (D-48) |
| `--road-ink`, `--road-ink-2`, `--road-line` | own tokens | Text and lines on the Progress road (D-43) |

The `max-width:719px` type block stays. Below 720px there is one fluid fallback layout (section 4): usable, not tuned.

**Contrast**: a test reads the tokens and asserts 4.5:1 for text and 3:1 for controls and meaningful graphics. Three graphic pairs fail today (`--verde-half` on `--panel` in both themes, `--road-verde` on `--asphalt`); road progress and half-bars get a non-colour cue (tick, pattern or label), or darker tokens.

### Colour rules

- VERO and FALSO: same size, same `--panel` fill, same `--line-ctl` border, `--ink` text. Never green or red, before or after.
- `--verde` and `--rosso` appear only in a verdict (practice verdict, debrief rows, mock dots after hand-in, pass/fail line).
- `--blu` means help only: Why, EN meaning, glossary, rules, hints, Help links. Never a primary button, never a focus ring. Navigation links are ink and underlined: "Back to Settings", "Back to About", the About link in Help, "Change the date or minutes", "See your options on Progress" (D-51, D-52). Reference links in the running text of Help, About, Licences and Privacy ("Open an issue on GitHub", licence and source links) stay blue: on those pages they are the help (D-52).
- `--giallo` means "check this": the goal card (tight or not reachable, 5.11), the date-passed card, the backup card, the 5-minute timer.
- `--mark-neg` highlights trap words, and only after the answer.
- Colour is never the only signal: every verdict has an icon and a word; the chosen answer has a 3px border and a tick; once the practice verdict shows, the tick becomes the label "Your answer" / "La tua risposta" (D-45). The three goal states each have an icon and a state word (5.11).

## 3. Navigation

- Top bar under the road strip, 56px: wordmark left, then **Today · Practice · Mistakes · Progress**, gear right. IT: **Oggi · Esercizi · Errori · Progressi**, gear = Impostazioni.
- Under 720px the bar has two rows: the wordmark left and the gear with its word ("Settings" / "Impostazioni") at the right edge, then the four tabs on one row of their own, spread over the width. Every tab and the gear are at least `--tap` wide. At the larger text sizes a tab that no longer fits wraps to a second row instead of pushing the page sideways (WCAG 1.4.10). At every width the gear shows its word next to it, and every tab and sub-tab is at least `--tap` wide (m-25, m-29, D-83).
- Current tab: `--ink` text and a 2px underline. No icons on tabs. On Settings, Help and About the gear is marked the same way (`aria-current`); Help and About start with a "Back to Settings" link (D-47).
- Mistakes has two sub-tabs: **Mistakes | Words** (Errori | Parole).
- Progress has two sub-tabs: **Progress | Stats** (Progressi | Statistiche); Stats is `#/progress/stats` (5.14, D-72).
- Settings holds Help & About (Aiuto e informazioni).
- During Check, Practice and Mock the bar is replaced by a 48px session bar: progress text left, the exit right. Mock shows the timer in the centre.
- **Practice and Check**: the exit is **Pause** (Pausa). It opens a sheet: "Continue" (filled) and "Stop for now". In the check, from 25 answers, the sheet also offers "See my result now" (5.3). Progress is always saved. Esc equals Pause.
- **Mock**: there is no pause. The exit is **Leave the mock** (Esci dalla simulazione), with one confirmation (5.7). Esc opens the same confirmation.
- First run has no tabs until the Result is seen or the check is stopped.
- **Back** never loses answers and never opens a dialog: it leaves to Today, and Today shows "Continue".
- A second window of the app shows one card: "Via Libera is already open in another window." [Try again]. After an app update in another tab: "Reload to continue." [Reload].

## 4. Layout rules for every screen

- Column 720px, centred, on `--ground`. Cards on `--panel` with `--line` and `--r-3`.
- **1280×800**: 48px top padding under the bar, 24px between cards, statements at `--fs-q`.
- **Short layout (height ≤ 700px, e.g. 1024×640)**: 24px top padding, 16px between cards, statements at `--fs-q-short`, page titles at 24px, the road strip at 4px. This is the normal case in the Windows app (window 1100×680), so it is designed first. Today's open step has 16px padding here, so its "Start" stays in view under the goal card (D-51).
- **Narrow layout (width < 720px)**: one fluid column with 16px gutters, the figure above the statement, the top bar as in section 3. No new components. Usable, not tuned (D-11). Under 600px Welcome adds one line: "Via Libera is made for a computer screen. It also works here."
- **Fit rule**: before the answer, the statement, the figure and the answer buttons fit with no page scrolling at 1280×800 and 1024×640 at all 3 text sizes. If they cannot fit, the figure shrinks first (minimum **180px**), then the statement area scrolls; the buttons stay pinned. After the answer the page may scroll and "Next" stays pinned.
- Pinning (session bar, answer buttons, dot grid, Next) applies only when the viewport is at least 560px high. Below that, and at 200% zoom, the page scrolls normally and nothing is clipped or covered.
- **Figures**: every figure opens enlarged on click or Enter (one shared Lightbox, about 80% of the window; Esc closes only the top layer). Allowed in the check, practice and the mock. In the short layout the figure column is 182px (180px image in a 1px frame), scaled whole, never cropped, and keeps its size and place after the answer (D-43, D-45).
- **Pinned "Next"** (practice, rules cards): bottom right of the column in windows at least 560px high, with a 16px fade above it; the scroll keeps text clear of the fade (D-43, D-48).
- One filled button (`--btn-bg`) per screen. Other actions are outlined or text links.
- **Loading**: a grey block skeleton of the column after 300ms; nothing before that. No spinners.
- **Error**: one card in the column: what happened, that progress is safe (only if true), and one button. A small "Copy details" link copies the app version, the screen and the error text (no answers).

## 5. Screens

### 5.1 Welcome / language
- **Purpose**: pick the interface language.
- **Layout**: road strip, wordmark, one line of promise, two equal large buttons "Italiano" and "English". Each shows its line in its own language. Below, in small text: "Free. No account. Your progress stays on this device." / "Gratis. Senza account. I tuoi progressi restano su questo dispositivo."
- Below that, two text links side by side, one per language: **"I have a saved copy"** (`lang="en"`) and **"Ho una copia salvata"** (`lang="it"`). Each opens Restore (5.12) in its own language; a copy that holds no language keeps that one. A successful restore skips setup and lands on Today.
- **Return visit** (Back from Setup, D-73): the same screen; the current language's button carries "Current" / "In uso" in its own language. Picking a language goes to Setup with what was entered; a different language re-loads its help pack and the interface first.
- **Primary**: none filled; the two language buttons are equal (the only exception to the one-filled-button rule).
- **States**: loading = wordmark only. Error (content failed to load) = "The questions did not load. Check that you are connected to the internet, then try again." [Try again].
- The bilingual Welcome marks the current language in both languages, "In uso / Current", each part with its `lang` (m-13, D-82).

### 5.2 Date and minutes
- **Purpose**: two inputs for the plan. Both have defaults, so the screen can be passed with one click.
- **Exam date**: three choices: "No date yet" (preselected) · "In about 1 / 2 / 3 months" · "Pick a date" (opens the date field). Choosing "Pick a date" leaves focus on the radio, so the arrow keys keep moving through the choices; Tab then reaches the day, month and year lists.
- **Minutes a day**: 15 · 20 · 30 · 45 · 60, 30 preselected. (Settings allows any step of 5.)
- **Primary**: "Start the check" / "Inizia il test". There is no Skip button. The button is pinned to the bottom of the window while the cards scroll, so it is in view at 390×844; on a phone the cards are compact (16px padding, 8px gaps).
- **Focus**: keyboard focus on a choice is the 2px `--focus` ring 4px outside the tile, so it never reads as the chosen tile's ink border; a click shows the chosen state alone.
- **Back** (D-73): a text link "Back" / "Indietro" above the title, as "Back to Settings", to Welcome. What was entered is kept as a draft (settings key `setupDraft`), also for the browser's Back; "Start the check" clears it.
- **Error**: a past date → "Pick a date in the future." inline.
- Setup offers "Larger text" / "Testo più grande" with the Settings control, applied at once (m-14, D-82).

### 5.3 Check
- **Purpose**: measure the starting level. 60 statements, no feedback, no clock.
- **Intro card first**: "60 statements, about 15 to 25 minutes. You can pause. No right or wrong is shown. If you don't know, say so: at the exam a blank answer counts as an error, but here it helps the plan." Primary: "Begin" / "Comincia". "Begin" is enabled at once and never waits for the offline cache (D-65). Under it, while the app is saved for use without internet: a determinate bar (`role=progressbar`, value text "120 of 458 files"), the count in text ("Saving the app for use without internet: 120 of 458 files." / "Salviamo l'app per usarla anche senza internet: 120 file su 458.") and a status line "You can begin now: the figures load from the internet." / "Puoi già cominciare: le figure si caricano da internet.". After 30 s with no new file (cleared only after two more files) the status line says "Saving is slow or has stopped. You can begin anyway: the figures load from the internet." / "Il salvataggio è lento o si è fermato. Puoi cominciare lo stesso: le figure si caricano da internet.". If saving fails the bar goes and the status line says "We could not save the app for use without internet. You can begin anyway. We will try again the next time you open the app." / "Non siamo riusciti a salvare l'app per usarla anche senza internet. Puoi cominciare lo stesso. Riproviamo la prossima volta che apri l'app.". When the worker takes over, the same status line says "Ready to use without internet." / "Ora funziona anche senza internet." for 4 s, then the box goes. With no total yet the track is empty. Nothing when the app was already ready offline, or without a service worker. While the check runs on network figures the answers wait for the statement's figure to load or fail, at most 8 s. Above the card, before "Begin" only, one text link "Back" / "Indietro" (`nav.back`) to Setup with its values (D-73); it is the only back link on the intro.
- **Layout**: session bar "12 of 60" / "12 di 60" with a thin progress line. Figure (if any) above the statement at 1280×800, max 220px high; in the short layout the figure sits left (180px) and the statement right. Statement in serif, `lang="it"`. Then VERO and FALSO side by side (each 50%, 64px high), and "I don't know" / "Non lo so" as an outlined full-width button below (44px). The "I don't know" label follows the interface language; it is not exam wording.
- **After a tap**: 150ms hold on the pressed state, then the next statement. No verdict, no English. A text link "Change my last answer" / "Cambia l'ultima risposta" goes one step back, once. It is also there right after a resume, for the answer given before the break. While the learner is back on that answer, a quiet line says which one: "You are changing your answer to statement 12." / "Stai cambiando la risposta alla domanda 12."
- **Keys**: V, F, N, while focus is in the answer group or on the statement (section 11, D-70). No hints on the buttons.
- **Leaving** (D-03):
  - Before 25 answers: "Stop for now" goes to Today. Today's first step is "Finish the check (12 of 60)".
  - From 25 answers: the Pause sheet also offers "See my result now" → Result, labelled "A first guess". Today's first step is still "Finish the check".
  - Resume lands on the next unanswered statement.
- **States**: a figure that fails to load → the statement is replaced by another one; nothing is recorded.

### 5.4 Result
- **Purpose**: say where the learner stands and what happens next. All numbers are estimates.
- **Layout**, top to bottom:
  1. Headline, as a range while the range is wider than 2 errors: "If you took the exam today: about 6 to 9 errors. You pass with 3 at most." / "Oggi faresti circa 6-9 errori. Si passa con al massimo 3." With a narrow range: "about 7 errors" / "circa 7 errori". Above 10: "More than 10 errors. That is normal at the start." / "Più di 10 errori. All'inizio è normale."
  1a. Under it, the check's own count: "In the check: 21 errors out of 60." / "Nel test: 21 errori su 60." ("I don't know" counts, as a blank does at the exam), then one calm line: "That is where you start. The plan works on your weak topics first." / "Si parte da qui. Il piano lavora prima sui tuoi punti deboli." (SME to confirm the text). Focus goes to the h1 when the result is in.
  2. If the check was ended early: the label "A first guess" / "Una prima stima" and "Finish the check for a better one."
  3. "Likely weak so far" / "Probabili punti deboli": up to three chapters as rows with a bar each ("2 of 5 right"). A chapter is listed only with at least 3 answers and 2 wrong, in the engine's one ranking (D-44). With none: "No clear weak topic yet."
  4. Hours: "A first guess: 14 to 24 hours of study to be ready." No single number and no date before 5 study days.
  5. Goal sentence, one of (D-49, D-50):
     - no date: "At 30 minutes a day: 16 January at the earliest. Today a date from 21 March on looks reachable. This narrows as you study." / "Con 30 minuti al giorno: non prima del 16 gennaio. Oggi una data dal 21 marzo in poi sembra raggiungibile. La stima si restringe man mano che studi." The far date is the first date that passes the on-track test: the safe date, not the forecast (D-51).
     - on track: state line (tick, "On track") and "Your date looks reachable."
     - tight: state line (clock, "Tight") and "Your date, 26 February, is tight. At 30 minutes a day you may not be ready in time. We will check again after a few days of study."
     - not reachable: state line (warning, "Not reachable") and "At 30 minutes a day you will not be ready by 12 March. We will check again after a few days of study."
     - date passed: "Your exam date has passed. You can set a new one in Settings."
     No goal card and no option buttons on this screen. Tight and not reachable end with one ink text link, "See your options on Progress" / "Vedi le opzioni in Progressi", that opens Progress at "Your goal" with focus on its heading, where the goal card carries the options the same day (D-51).
  6. Fixed lines: "To be safe, aim for about 2 errors or fewer in your mocks." / "Per stare tranquillo, punta a circa 2 errori o meno nelle simulazioni." and "At the exam, a blank answer counts as an error." / "All'esame, una risposta lasciata in bianco conta come errore."
- **Primary**: "See today's plan" / "Vedi il piano di oggi". The hints appear on the next screen.
- In the short layout, items 3 and 4 sit in two columns inside the 720px column.
- The headline is on the 30-question scale: "In a 30-question exam today you would make about …" (m-06). Under 5 study days the goal line is `first-run.result.goalFirstGuess`, with no state and no options link (B-03, D-82).

### 5.5 Today
- **Purpose**: the daily route.
- **Layout**: greeting line with what is left today ("3 steps, about 30 minutes."). On the day of the check, "The check counts toward today." on its own line under it (D-44, D-48). A numbered vertical route (the road, drawn as a line with stops). Only the next step is an open card: title, reason in one line, size ("10 statements, about 4 minutes"), and the filled button. Done steps collapse to a ticked line; later steps are closed lines in `--ink-3`.
- **Reason line**: one sentence per reason code (section 6), no decimals. Example: "This costs you the most errors. About 2 questions in the exam."
- **Step types**: practice block · due mistakes · mock · "Rules for this topic" (5.13) · "Take the knowledge check" (0 answers) or "Finish the check (12 of 60)" (D-45). Due mistakes split over two blocks are "Mistakes to review, part 1 of 2" and "part 2 of 2". After 7 or more idle days the due mistakes come before the mock (D-50).
- On the day of the check the route starts with Result's weak topics in Result's order; the first one's reason is "This costs you the most errors." (D-44, D-51).
- **Primary**: "Start" / "Inizia", or "Continue" / "Continua" when a step is half done (for a mock: "Continue: 12 minutes left").
- **Empty (all done)**: "Done for today. See you tomorrow." with one outlined "Practise more" link. No filled button.
- **Pace line** (once, after 5 study days, when the learner studies less than planned): "You planned 30 minutes a day and study about 12. At this pace you are ready around 20 April." with the goal options (5.11).
- **Welcome back** (after 7 or more idle days): "Welcome back. Your plan is updated for today." No count of missed days. It sits 8px above the step count (D-51).
- **After a mock done today**: one quiet line in the same block: "Mock done today. Its mistakes are saved in Mistakes for review." / "Simulazione fatta oggi. I suoi errori sono salvati in Errori." (D-78: one name for the screen.)
- **Mock in progress** (U-07): while a mock is running, a plain card under the step count: "Mock in progress, time left 12:34" / "Simulazione in corso, tempo rimasto 12:34" (mm:ss, from the mock's own clock, which runs also while the app is closed) and the filled "Continue the mock" / "Continua la simulazione", which opens the mock. The card holds the one filled button, so the open step's button is outlined meanwhile. The time is not a live region: it is never announced every second. The card goes when the time is up.
- **Notice slot**: one notice at most. Priority: goal card (5.11) → "New version ready" [Update] → backup card → install card. None on day one or while the hints are open. A dismissed notice stays away at least 7 days. The goal card sits under the step count, above the route, so it is in view on a long day; the other notices sit below the route (D-50). On Today the goal card is compact: 16px padding, 8px gaps, and the state icon and word lead the sentence on its first line. With the card, "Start" stays wholly in view at 1024×640 in both languages (D-51).
  - **Backup card** (`--giallo-w`): "Save a copy of your progress" [Save a copy] [Not now]. First after 3 study days (after the first finished day if the browser may clear storage), then monthly.
  - **Update notice** (Windows app only, D-54, D-59): "A new version is ready." [Update] (outlined) [Not now] (text), in a plain card under the route. It shows when the launch or daily check found a version, never on day one, never while a hint is open and never while the goal card holds the slot. "Not now" hides it for 7 days and leaves the slot empty for this visit. While it installs, the status line under the buttons says "Updating. The app restarts by itself." and both buttons are disabled; if the install fails it says "The update did not finish. Your progress is safe. Try again later." and [Update] works again. The web never shows it.
  - **Install card**: "Use Via Libera like an app" [Install] [Not now]. Only after 3 study days; "Not now" removes it for good.
  - **Content notice** (rare, with an update): one sentence, shown once.
- **Offline line** (quiet, not a notice): "Getting ready to work without internet…" until the download is complete, with the count after it outside the live region ("120 of 458 files saved."), then "Ready to use without internet." once. If the download fails: "We could not save the app for use without internet. We will try again the next time you open the app." (D-65).
- **Error**: plan could not be built → "We could not build today's plan. Your progress is safe." [Try again].

### 5.6 Practice (session and free practice)
- **Tab purpose**: practise outside the plan. Three choices as cards: "What the coach suggests" (filled), "Choose a topic", "Full mock exam". With a mock still running, the mock card says "A mock is in progress. The clock keeps running." and its button reads "Continue: 12 minutes left", as on Today (G1 U-07).
- **Session layout**: as the Check, without "I don't know". Session bar: "8 of 10" and the block reason on the block's first statement, then only the topic name (w6 G4).
- **Chosen answer**: 3px `--ink` border and a tick icon (`aria-pressed`); it does not change colour. Once the verdict shows, the tick is replaced by the label "Your answer" / "La tua risposta" (D-45).
- **Verdict panel**: slides in 8px under the buttons (does not move them). The page may scroll so the verdict and the open Why end above the pinned "Next" (D-44, D-45). Top line in ink: icon + "Correct. The answer is VERO." / "Giusto. La risposta è VERO." on `--verde-w`, or "Not right. The answer is FALSO." / "Non è giusto. La risposta è FALSO." on `--rosso-w`. The answer word stays Italian.
- **Why** (Perché), inside the panel: open when wrong, folded when right. Blue left rule. After a wrong answer the Why comes first and the English meaning after it (D-45). The fixed small line "Explanation written for this app. The official answer is above." / "Spiegazione scritta per questa app. La risposta ufficiale è qui sopra." shows once, at the end of the panel, after the report link, in both languages (D-51).
- **No Why** (hidden by the learner or withdrawn): "No explanation yet." / "Nessuna spiegazione per ora."
- **EN users only**: "English meaning" inside the verdict panel, with the same fixed line; glossary words tappable after the answer. IT users: trap-word explanation and "Add to my words" on tap.
- **Tappable words** (w6 G4): after the answer every tappable word has a thin dotted underline (trap words keep their tint and solid underline). Function words (articles, simple and joined prepositions, "e", "o", "ma", "che") are plain text and offer nothing to keep; a trap word is always tappable. The hint "Tap a word in the statement to see its meaning or keep it." sits right under the verdict line.
- **Small windows** (w6 G4): the verdict scroll never pushes the statement under the session bar for the same-rule card; when the card's heading and two lines cannot clear the fade, the card starts below the fade instead of half behind "Next"; only a card that already starts above the fade with no scroll is brought up until its heading and two lines clear it, as far as the verdict line under the bar (w5-r1-ux M1). Below 560px high (200% zoom), where nothing is pinned and "Next" is under the panel, a line under the verdict says "Enter: Next" / "Invio: Avanti" (focus is already on "Next").
- **"True, on the same rule" / "Vera, sulla stessa regola"** (D-56, D-60): after a wrong answer in practice only (never after "I don't know", in the check or in a mock), a card under the verdict panel shows one VERO statement (`lang="it"`, with its own figure; EN users also get its English meaning). It is on the same rule as the missed statement: same figure, or shared content words (the subtopic's name and set phrases do not count). A lone predicate word ("indica", "consentito", "vietato" and the like) is not enough: with no figure on the missed statement one other shared word or two of any kind are needed, and when the missed statement has a figure and the card another one or none, two other shared words (D-61). It is never an open mistake of the learner, never a reading shown in the last 14 days and never in this session or today's plan. When no statement qualifies there is **no card**: nothing takes its place and the panel ends as without it.
- **"This explanation looks wrong"**: a small link at the end of Why. It opens a sheet:
  - "Hide this explanation for me" (filled; nothing leaves the device).
  - "Tell us on GitHub", with "needs a free account" in the line below. It sends the question number, the version of the explanations, the language and the app version (D-47; Privacy uses the same words).
- **Primary**: "Next" / "Avanti"; focus moves to it after the answer. Last item: "Finish". End card: "10 done, 8 correct" and exactly one button back to Today (or the next step). With errors, a line under it: "The 2 mistakes are in Mistakes: you review them over the next few days." / "I 2 errori sono in Errori: li ripassi nei prossimi giorni." and an "Open Mistakes" / "Apri Errori" link (G1 U-09, copy from w6/fix-2).
- In Italian only trap words and words with help in Italian (the trap-word pack, and an Italian gloss once one ships) are underlined and tappable, so a tap never ends on "no explanation" (M-04, D-83). The hint under the verdict is `word.hint` in English; in Italian it is `word.hintSave`, shown only when the statement has a word to tap (D-85).
- Practice on one chosen topic names the chapter in the bar (EN with the Italian name in brackets) (m-27). The first statement of a block takes focus, as in the check (M-10, D-70).
- Under 720px the label "Your answer" sits under VERO / FALSO (m-28).
- The same-rule card starts below the fade when its top would rest between the text floor and the fade's top; the push is held until the learner's first key, tap, click or wheel (B-02, D-83). Its title says "same topic" (m-08, D-82).

### 5.7 Mock
- **Confirm**: "30 statements, 20 minutes, no help (no English, no word explanations) and no pause. You pass with 3 errors at most." Then, small: "English meanings show after you hand in." / "Il significato in inglese compare dopo la consegna." Before the "All topics" stop is reached, one more line: "You can try it, but the plan will offer it when the time is right." (G1, copy from w6/fix-2). Primary: "Start the mock" / "Inizia la simulazione".
- **Layout**: session bar with the timer (mm:ss) centred and "Leave the mock" right. Below 560px high, where the bar scrolls away, the timer stays as a small pill at the top centre (D-a). Statement area as the Check, at least three lines high, so the buttons and dots stay in place for most statements (D-47). Below: the 30-dot grid (2 rows of 15, numbered 1–30; filled = answered, a rounded square with a 3px border = current, hollow = open; each dot has a 44px hit area, D-44, D-45); dots jump to a statement. No "I don't know". The current dot's number is also underlined. Below 720px wide the grid is 3 rows of 10 square cells, 44px high and as wide as the column allows; each cell is its own hit area, so hit areas never overlap (WCAG 2.5.8), and a legend under it names the three looks (on screen, answered, not answered); such a window shorter than 800px pins nothing in the mock, as below 560px. The exit reads "Leave" / "Esci" there; its name stays "Leave the mock" (w6 G4).
- In a window taller than 700px the figure is 180px beside the statement at every text size (D-51). In every window at least 720px wide, short layout included, the statement area keeps at least 182px, so VERO / FALSO stay in place between text and figure statements (D-51, D-52). If the text still does not fit, only the statement scrolls, in a box of whole lines (D-44).
- **Answering**: a tap marks the button as chosen (3px `--ink` border and a small solid square, never a tick: the mock does not say right or wrong) and focus moves to "Next" ("Hand in" on the last statement), as in practice; the answer can be changed. **"Next" / "Avanti" is the filled button** until the last statement.
- **Hand in** / Consegna: outlined until all 30 are answered, then filled. It always asks: "Hand in the mock?" or "4 not answered. They count as errors. Hand in?" [Go back] [Hand in].
- **Leave the mock**: "The mock ends and is not counted. Your answers still help the plan." [Go back] [Leave]. A left mock is not on the mock chart.
- **Time up**: handed in automatically, with a short notice.
- **App closed mid-mock**: the clock keeps running. Reopened in time → Today shows "Continue: 12 minutes left". Reopened too late → "Time ran out while the app was closed. This mock is not counted."
- English help and Why are off. A figure that fails to load shows "Figure not available"; the statement can still be answered.
- Under 720px at Large and Larger nothing is pinned: the statement grows, the page scrolls, and the figure above it is 140 to 180px high (M-03, D-83). Where the statement still scrolls in its box, the cue under it is a button that shows the whole statement; the next statement starts boxed again (D-85).
- In the short wide window the dots are 8px apart so their 44px hit areas never overlap (m-24).
- Statement 1 takes focus on mount (M-10). The hand-in dialog has a status line, "All 30 answered · 8:52 left" (m-17). A mock started from a plan step hides the "early" line on the confirm screen; "English meanings" shows in English only (M-02, M-05, D-82).

### 5.8 Debrief
- **Layout**: verdict in words: "Passed: 2 errors." / "Superato: 2 errori." or "Not passed: 6 errors. You pass with 3 at most." / "Non superato: 6 errori. Si passa con al massimo 3." Always, small, on its own line under the verdict: "(all'esame: idoneo / respinto)"; in English "(at the exam: idoneo / respinto)", the Italian word with `lang="it"` (D-45, D-51). When answers were changed before hand-in, one line under it: "You changed 8 answers. 4 of the changes made a right answer wrong." / "Hai cambiato 8 risposte. 4 volte una risposta giusta è diventata sbagliata.", or "… None of the changes made a right answer wrong." / "… Nessuna risposta giusta è diventata sbagliata." (D-55, D-61). A failed mock before the "All topics" stop adds "Many errors are normal at the start: this mock only shows where you start from. It is early for mocks: follow the plan on Today." with a "See the plan" link to Today (G1, copy from w6/fix-2). Then the one next step with the weakest-topic line as its reason, directly under the verdict (D-40); the topic is named only when it holds 2 errors or more, else "Errors across different topics." (U-05). Then the fixed line "To be safe, aim for about 2 errors or fewer in your mocks." Then the wrong and the unanswered statements ("You did not answer"), the first five open, each with the answer as plain bold ink ("The answer is FALSO.") and Why folded, and for English users the English meaning, as in practice; "Show all N wrong" / "Show all N not answered" (D-43, D-44, D-47), after which focus moves to the first row it added. A thumbnail's "Enlarge" button is at least 44px high.
- **Primary**: one next step, chosen by the engine: "Practise these 6" or, with no errors, back to today.
- **Empty**: no errors → "No errors. Nothing to review."
- The first plan-offered mock shows the baseline line and no "early" line. The topic line needs 2 errors or more and more than half of them; the rules line lists only rules with 2 errors or more (m-09, supersedes D-78's one-error rule line). In English each wrong row can show the English meaning (M-05, D-82).

### 5.9 Mistakes | Words
- **Mistakes**: grouped by topic; topics ordered by exam weight × open mistakes; rows by due date. A topic says "N to review today" for due ones, else "N mistakes" (D-44). Each row: statement (2 lines), last answered, a "due today" tag, or "new to you" for statements answered "I don't know" in the check; an 88px thumbnail for a figure (opens the lightbox; its name is "Enlarge the figure", described by the row's statement). Every row has a 44px chevron "Show the answer and why" (a click on the statement does the same) that opens the whole statement, the official answer in ink ("The answer is FALSO.") and the Why, for EN users with the English meaning, marked as written for this app. A topic shows its first 3 rows, then "Show all 7 in this topic" / "Show fewer". When a row is new to you, one line above the topics explains the tag: "New to you: you chose I don't know in the check." A line at the top: "34 learned" (mistakes that are closed). Topic names use the ChapterName helper: EN "Right of way (Precedenza e incroci)" with the Italian part in `lang="it"`.
  - Primary with mistakes due: "Practise due mistakes (12)". With none due: "Nothing is due today. You can still practise them." and the filled "Practise these mistakes (7)", or "Practise 20 of these mistakes" when more than a block is listed (D-41, D-44).
  - Empty, never practised: "No mistakes yet. They appear here after your first practice." [Start a practice block] (outlined).
  - Empty, every mistake learned: "34 learned" then "No open mistakes. New ones appear here after practice." [Practise more] (outlined) (D-50).
- **Words** (IT: "Parole che non conosco"): word, meaning (EN) or the trap-word text (IT), the statement it came from; app-written text is marked "Meanings written for this app." / "Spiegazioni scritte per questa app."; a word with no text shows "No explanation yet." (D-48). Primary: "Review words"; its session bar reads "Word review" / "Ripasso delle parole" next to the count (w6 G4, copy from w6/fix-2). Empty: "Tap a word after answering to keep it here." [Start a practice block].
- When more mistakes are due than today's plan holds: "Today's plan includes N of them; the rest is optional extra review." (M-07, D-82).

### 5.10 Progress
- **Layout**: (1) the road with six stops: **Check → Trap words → All topics → Mistakes under control → Mock-ready → Book the exam** (IT: Test iniziale → Parole trappola → Tutti gli argomenti → Errori sotto controllo → Pronto per le simulazioni → Prenota l'esame). The current stop is marked with a tick-and-label cue, not colour alone, with one line on what moves it forward. Stops are ticked only up to "You are here": a later stop reached on its own stays open until the ones before it are done (D-50). "Check" is reached when the check is finished, or ended with 25 answers or more. "Go to today's plan" sits directly under the road (D-44). (2) Goal status (5.11); it always tells the truth, also after "Keep my plan". `#/progress/goal` opens Progress scrolled to "Your goal", with focus on its heading (the Result's link, D-51); the heading lands wholly below the sticky top bar (bar height plus 24px of margin, D-52). (3) Mock chart: errors per mock against a line at 3; left mocks are not shown. (4) Topic bars: topics with 3 or more answers first, weakest first, "6 of 10 right" and the exam weight ("About 2 questions in the exam"); then the rest under "Too few answers yet", with an empty dashed bar (D-45, D-47). A bar opens "Rules for this topic". EN: "Right of way (Precedenza e incroci)".
- **Book the exam** shows: "To be safe, aim for about 2 errors or fewer in your mocks."
- Sub-tabs **Progress | Stats** at the top (D-72). The topic bars end with a text link "How the app works this out" to Stats, focus on its "Topics and rules" heading.
- **Booking rule**: until "Book the exam" is the current stop, one line under that stop says the rule and the booking hint: "Book the exam after 3 mocks in a row, on 3 different days, with 2 errors or fewer, and none of your last 5 above 5 errors. Driving schools often book a few weeks ahead." In the short layout (horizontal road) the same line follows "Go to today's plan".
- **Trap words** (current stop): the "Next:" line says where they are met ("Today's plan gives you blocks of statements with trap words."), followed by a text link "Go to Practice".
- **Topics**: under the heading, "At the top: the topics that can cost you the most errors in the exam, from how often you miss them and how many statements each one gets." Names use ChapterName (EN "Right of way (Precedenza e incroci)", the Italian part in `lang="it"`). Back from "Rules for this topic" ("Close" or "Done"), focus returns to the topic row that opened it.
- **First estimate**: the goal's state word carries the "First estimate" tag on the first day (D-71), on the card and on the plain line, and the one-line reason (`studyDays`, `gaps` or `margin`) follows the goal line.
- **Chart table**: the screen-reader table of the mock chart is clipped inside a block, so it never widens the page (WCAG 1.4.10, checked at 320px in EN and IT).
- **Primary**: "Go to today's plan".
- **Empty**: chart shows "Your first mock appears here." In the short layout the road is horizontal, about 96px high, and grows with long names and text size (D-43).
- No pass-% headline anywhere.

### 5.11 Goal status and goal card (Today and Progress; never in Settings; the Result shows the sentence and a link to the options, D-51)
- **Three states with a date** (D-49). Each starts with a state line, an icon and a word, then the sentence. They differ by icon and text, never by colour alone. The SME owns the text.

  | State | Icon, word | Sentence |
  |---|---|---|
  | On track | tick, "On track" / "In linea" | "Your date, 12 March, looks reachable." Plain ink line, no card. |
  | Tight | clock, "Tight" / "Tempi stretti" | "Your date, 12 March, is tight. At 30 minutes a day you may not be ready in time." / "Per il 12 marzo i tempi sono stretti. Con 30 minuti al giorno potresti non essere pronto in tempo." |
  | Not reachable | warning triangle, "Not reachable" / "Non raggiungibile" | "At 30 minutes a day you will not be ready by 12 March." / "Con 30 minuti al giorno non sarai pronto entro il 12 marzo." |

  Tight is a warning, never a pass: no "reachable", "on track", "fine", "good", "almost", "should", and no on-track icon.
- **One verdict** (D-71, U-02): Result, Today's card and Progress show the one state the facade gives for the day; no screen works out its own.
- **First estimate** (U-03): on the first day the state line (or, with no date, the goal sentence) carries the tag "First estimate" / "Prima stima", words on `--giallo-w`. Before a passed mock the no-date sentence has no earliest day: "At 30 minutes a day, a date from 2 April on looks reachable today. This narrows as you study." / "Con 30 minuti al giorno, oggi una data dal 2 aprile in poi sembra raggiungibile. La stima si restringe man mano che studi."
- **Reason line** (U-04, D-68): one quiet line under the sentence when the facade gives a reason. `studyDays`: "Fewer than 5 days of study so far, so this is still a wide guess." / "Finora meno di 5 giorni di studio: per questo la stima è ancora ampia." `gaps`: "Days without study lower your pace, so the date moves later." / "I giorni senza studio abbassano il tuo ritmo, così la data si sposta più avanti." `margin`: "The date keeps a safety margin, so you do not reach the exam at the limit." / "La data tiene un margine di sicurezza, per non arrivare all'esame al limite." SME to confirm the texts. On the Result and the goal card (Today, Progress).
- **Goal card** (tight and not reachable, `--giallo-w`), in this order:
  1. The state line and the sentence.
  2. "Study 65 minutes a day" / "Studia 65 minuti al giorno": whenever that total is 120 or less. It changes the minutes. The total passes the on-track test by the date: the top of the hours range with the far-date margin, the same calculation as the state (D-50).
  3. "Ask to move your exam to about 2 April" / "Chiedi di spostare l'esame verso il 2 aprile", always, with the helper "Check with your driving school first: your exam application has a deadline and a limited number of attempts." / "Prima chiedi all'autoscuola: la pratica per l'esame ha una scadenza e i tentativi sono limitati." directly under the move button, never under both buttons (D-51, copy from w6/fix-2). The date is the first one that passes the on-track test, and at least a week after the exam date (D-50). It only changes the date stored in the app. When the minutes option is hidden (over 120), the line "Even 120 minutes a day would not make this date safe." / "Neanche 120 minuti al giorno renderebbero sicura questa data." sits under the move button (D-51); on Today's compact card it opens the helper's paragraph instead, so the step's "Start" stays in view at 1024×640 (D-77).
  4. Text link: "Keep my plan" / "Tieni il mio piano", on the helper's row; on Today's compact card, beside the move button (D-77).
  The two buttons sit side by side when they fit and stack when they do not (Italian at 1024×640). Today uses the compact card (5.5).
- **After "Keep my plan"**: the card collapses to the state line and the sentence (tight still says tight), with an ink text link "Change the date or minutes" / "Cambia la data o i minuti" to Settings (blue means help only, D-51). The card returns after 7 days or when the gap grows by 10 minutes a day or more.
- The target is never lowered, and a tight or not-reachable card never has zero options. The first-run Result has no card; it links to this one (D-51).
- **Date passed**: "Your exam date has passed." [Set a new date].
- **No date**: "At this pace you are ready between 10 March and 2 April." Before 5 study days, as on the Result: "At 30 minutes a day: 10 March at the earliest. Today a date from 2 April on looks reachable. This narrows as you study." (D-51). When the window starts today: "you are ready by about 2 April". The end of the window is the first date that passes the on-track test, so any date on or after it is shown on track (D-50).
- **Ready** (Book the exam reached): "You are ready to book the exam." / "Puoi prenotare l'esame."
- **Last mock failed** (more than 3 errors, time-up included): under an on-track or no-date sentence, one more line: "Your last mock was not passed. Pass one before you trust this date." / "L'ultima simulazione non è stata superata. Superane una prima di fidarti di questa data." Not on a tight or not-reachable card, which already warns (D-52; SME to confirm the text).
- While the goal is a first guess (under 5 study days) the card is soft: the "First estimate" tag and one line, no state word, no reason, no buttons (B-03, D-82). No `moveTo` from a first guess and none later than today + 6 months (D-81); a date with no option shows the "no minutes" line only. "Even 120 minutes a day" goes with `behind` only. Moving the date takes two steps (ask, then "I asked my driving school: set the date to …" or Cancel); the moved note takes focus and offers Undo and OK; both changes are announced (M-01).

### 5.12 Settings
- Order: Language · Text size (Normal, Large, Larger) · Theme (Same as system, Light, Dark) · Minutes a day (stepper, 10 to 120 in steps of 5) · Exam date · Keyboard shortcuts (on/off) · Backup (Save a copy / Restore from a copy) · Help & About · Reset.
- Changes apply at once; no Save button. A quiet "Saved" appears in the live region.
- **Save a copy**: the file is named `via-libera-progress-2027-03-03.json` (kept by the review rounds of D-41 to D-48). Afterwards: "Saved as via-libera-progress-2027-03-03.json in your downloads (on a phone: the Files or Downloads app). To bring it back: Settings, then Restore from a copy." (phone-safe: a phone has no Downloads folder in view). While it saves the button is `aria-disabled`, never `disabled`, so keyboard focus stays on it; the line above says "another device", not "another computer".
- **Restore** shows what the file holds ("412 answers, last one on 3 March") before it merges. It never replaces. Messages:
  - "This is not a Via Libera copy. Nothing was changed."
  - "This copy comes from a newer version of the app. Update the app first. Nothing was changed."
  - "Restored. 2 study sessions could not be read and were left out."
  - "Restored: 412 answers."
- **Reset** is last, outlined in `--rosso`. The dialog's filled button is "Save a copy first"; to reset, type RESET or CANCELLA (any case).
- **Help & About**: how it works (and "Show the hints again"), keyboard keys, one learner per browser profile, moving progress between the web app and the Windows app, sources and licences, "not affiliated with the Ministry", the date the exam list was checked with its year ("When we last checked (22 December 2026)", D-17, D-50), privacy, contact. The figures line names no licence (D-47). The footer shows "Version 0.5.0", or "Development build" on a build with no version (D-50).
- **Help, card order** (web): How it works · Use it on your phone (Android: Chrome menu, "Add to Home screen" or "Install app"; iPhone: Safari Share, "Add to Home Screen"; progress stays on the phone, moved with a copy) · Get the Windows app (5.12 below) · Help with Italian (EN only: statements are Italian as in the exam; English meaning and Why after each practice answer, none in the check or mocks; tap a word, kept words under Mistakes, then Words) · Booking the exam (the driving school books it, or the learner as a private candidate at the Motorizzazione; book once Progress reaches "Book the exam"; dates fill a few weeks ahead) · Keyboard (Tab and Enter, V, F, N, the arrow keys for the words of a statement after an answer and the mock's numbered statements, Esc) · One learner per browser · Move your progress · Screen readers · Questions or problems. The Windows app has no phone or Windows card, but the Updates card in their place.
- **Get the Windows app** (web only, in Help; v0.5 web pages show "Use it like an app" only and say the installer is coming, until the installer ships at v0.6, DEF-30): (1) "Use it like an app" (browser install). (2) One button to the latest installer. Then the steps as text, each with one drawn picture that holds no text: the browser's download warning ("Keep", then "Keep anyway"), then the Windows warning ("More info", then "Run anyway"). One line: "The installer may download a Windows component once, so stay connected while it installs."
  - From 0.6.0 (`windowsInstallerPublished()`, D-28, D-54) the headings are numbered: "1. Use it like an app", "2. Or download the installer". The button "Download the installer" opens `releases/latest/download/ViaLibera-setup.exe`, the installer itself, not a Release page (W5). The three steps under it are a numbered list. Last, the Updates line: "The Windows app checks once a day if there is a new version, never during a session. To check now: About, then "Check for updates"." The button is in view at 1024×640 in EN and IT once the card is scrolled to.
- **Updates in the Windows app** (D-54, D-59):
  - Help has no "Get the Windows app" card. It has an "Updates" card with the same Updates line.
  - About starts with an "Updates" card, above "What Via Libera is", so the button is in view without a scroll at 1024×640: "Version 0.6.0", then one outlined button, then one status line (a live region). The footer version line is not repeated.
  - The button is "Check for updates", or "Update" once a version is found (also after a failed install). "Update" after "The update did not finish" asks GitHub again before it downloads, so a retry never reuses the failed file or signature (D-60). A version found earlier the same day is offered again after a relaunch ("Version 0.6.1 is ready." with "Update") only when it is newer than the installed one. The status line, by state: nothing before the first check; "Checking…" (the button is disabled); "You have the latest version."; "Could not check. Are you online?"; "Version 0.6.1 is ready."; "Updating. The app restarts by itself."; "The update did not finish. Your progress is safe. Try again later." No state shows an error card.
  - Not during a session: the app never checks or installs while a check, practice or mock is open.
- Help has a section "Already taken the exam?" after Booking (m-16). A successful save of a copy, or a restore, clears Today's "Save a copy" reminder (M-11). The Help link is at least `--tap` wide (m-21).

### 5.13 Rules for this topic
- **Purpose**: read the short rule notes of one chapter. Reached from a Today step and from a Progress topic bar.
- **Layout**: chapter title (its Italian name in `lang="it"`, G5); one rule per card (2 to 4 cards), in the interface language, with the fixed "written for this app" line under the card title (D-45). Session bar "2 of 3". The same pinned "Next" and fade as practice.
- **Primary**: "Next" / "Avanti"; last card "Done" → back to where the learner came from.
- **Empty**: a chapter with no notes is never offered.

### 5.14 Stats (D-72; story `docs/stories/stats-and-back.md`)
- **Purpose**: show the model at work in plain words: what the app has worked out from the answers and how it plans the day. It changes no number other screens show (D-71).
- **Place**: the second sub-tab of Progress, **Progress | Stats** (Progressi | Statistiche), `#/progress/stats`. Not a main tab.
- **Cards, in order**: If the exam were today (expected errors, range, pass chance as "about n of 10 mocks", the day-by-day chart with the range, the pass line at 3 and mock squares) · Your practice (answers and minutes per day, right per week, with the line that practice is chosen to be hard) · Topics and rules (likely right of 10 with a range and a how-sure word, per chapter and rule) · Mistakes and reviews · Mocks · How today's plan was picked (each step, its reason and the numbers behind it) · Does the app guess right? (expected against actual right answers, after 300 answers) · What these numbers cannot see.
- **Rules**: integers only, every estimate with "about" or a range; every chart has a one-sentence `aria-label` and a "Show as a table" table; no colour-only meaning; no model terms on screen.
- **Primary**: none, except "Finish the check" on the empty state (under 25 check answers).
- **States**: listed in the story, section 6.
- **As built** (D-74): the range of the day is the Result's range; the chart band starts at the first `statsDaily` day; guess groups are the guess rounded out of 10; the topic list opens each chapter's rules in a closed disclosure; the in-page list is a row of text buttons that move focus to each card heading.
- **Review fixes** (D-75): the pass count is shown within 1 to 9 ("9 or more", "1 or fewer"); the guess verdicts warn instead of promising a correction; the line "Worked out at your first visit today" waits for the D-71 merge. Round 2 (D-76): "9 or more" / "1 or fewer" only when round(10 × pass) is 10 / 0; the guess verdicts say which way the exam estimate at the top is off.
- Days, weeks and charts start at the first answer day (m-10). A topic with fewer than 20 of the learner's own answers shows "Too few answers yet" (M-09, `TOPIC_OWN_MIN`). The plan-share line as in 5.9 (M-07). Rule names everywhere: IT the IT display name; EN "EN gloss (IT name)"; a `null` name shows the topic name (M-08, D-84).

## 6. Key strings

| EN | IT |
|---|---|
| Today · Practice · Mistakes · Progress | Oggi · Esercizi · Errori · Progressi |
| Knowledge check | Test iniziale |
| Mock exam | Simulazione d'esame |
| Start / Continue / Next / Pause | Inizia / Continua / Avanti / Pausa |
| Hand in / Leave the mock | Consegna / Esci dalla simulazione |
| Why? | Perché? |
| I don't know | Non lo so |
| Words I don't know | Parole che non conosco |
| Save a copy / Restore | Salva una copia / Ripristina |
| I have a saved copy | Ho una copia salvata |
| You pass with 3 errors at most | Si passa con al massimo 3 errori |
| Your progress is safe | I tuoi progressi sono al sicuro |
| Rules for this topic | Regole di questo argomento |

**Reason codes** (one sentence each; `{topic}` is the chapter name):

| Code | EN | IT |
|---|---|---|
| `share`, rank 1 | This costs you the most errors. About 2 questions in the exam. | Qui rischi più errori. Circa 2 domande all'esame. |
| `share`, rank 2–3 | One of your weakest topics. About 2 questions in the exam. | Uno dei tuoi punti più deboli. Circa 2 domande all'esame. |
| `share`, other | {topic}: you often get this wrong. | {topic}: qui sbagli spesso. |
| `due` | Mistakes that are due again today. | Errori che tornano oggi. (D-52: the step title already says "Errori da ripassare") |
| `explore` | {topic}: we have not seen enough of this yet. | {topic}: l'abbiamo visto ancora poco. |
| `contrast` | {topic}: similar sentences, different answers. | {topic}: frasi simili, risposte diverse. |
| `mock` | Time for a full mock exam. | È ora di una simulazione completa. |
| `rules` | {topic}: read the rules again. | {topic}: rileggi le regole. |
| `check` | Finish the check for a better plan. | Finisci il test iniziale per un piano migliore. |

## 7. Bilingual rules

- The interface is fully IT or fully EN. Switching is instant and keeps all progress.
- Statements, VERO and FALSO are always Italian, in both languages, and carry `lang="it"`. "I don't know" follows the interface language.
- Italian says "domande"; English says "statements".
- EN users get the English meaning, glossary and Why in English, only after answering, never in the Check or a mock.
- EN users see chapter names in English with the Italian name: "Right of way (Precedenza e incroci)". Subtopic titles stay Italian with `lang="it"`.
- IT users get Why in simple Italian and trap-word explanations.
- IT uses informal "tu". Layouts must hold strings 35% longer than English. No text in images.
- Dates and numbers follow the interface language ("12 March" / "12 marzo"). Italian puts the right article before a day: "il 12 marzo", "l'8 marzo", "l'11 marzo", "il 1° marzo"; "del", "dell'", "dal", "dall'" the same way. The first of the month is "1°" (D-51).

## 8. First-run hints

Three hints on Today, on the first visit after the Result (they wait while the open check step has fewer than 25 answers, D-47). Each is a small blue-ruled block next to the thing it explains, closed with "Got it" / "Ho capito". No scrim, no focus trap, nothing is dimmed. Hints 1 and 2 are inline; hint 3 floats over the page with its arrow under the Progress tab, so the page does not move when it opens or closes (D-47).

1. Under the open step: "This is your next step. Do the steps in order." (IT: "tappa / tappe", D-48)
2. Under the reason line: "This says why the coach chose it."
3. Under the Progress tab: "The Progress tab shows how close you are to the exam." / "La scheda Progressi mostra quanto sei vicino all'esame."

They never show again; "Show the hints again" is in Help. No notice is shown while a hint is open.

- **Stored step** (U-08): the number of hints closed is stored after each "Got it" (`prefs.hintStep`), so a reload or a restart resumes at the next hint; the last one also stores that they were seen.
- **Focus**: "Got it" moves focus to the next hint's "Got it", and after the third to the open stop's Start (or Continue) button; focus is never dropped on the page. The next hint is scrolled into view first.
- **Phones** (under 720px): the top bar wraps, and a hint floating under the Progress tab would cover the page heading. There hint 3 sits inline under Today's step count, with no arrow, so "Today" stays readable.

## 9. Wording rules

- Plain words, short sentences, second person. No codes, tags, model terms, decimals or percentages of "pass chance". The one exception is Stats (5.14, D-72): the pass chance as a whole number of mocks out of 10 ("about 3 of 10 mocks"), never a percentage or a headline.
- Numbers are concrete: "about 7 errors", "14 to 24 hours", "12 due today". Always "about" or a range for estimates.
- EN says "statements"; IT says "domande". Say "mock", not "simulation test"; "mistakes", not "errors log".
- Buttons are verbs. Every finished step ends with exactly one "next" button.
- No blame and no cheering: no exclamation marks, no streaks, no "Great job".
- Errors say what happened, whether progress is safe, and what to do.
- Help text (Why, meaning, notes, rules) is always marked as written for this app; the official answer is shown apart from it, in ink.

## 10. Motion

- Only two things move: the verdict (fade and 8px slide, `--t-2`, `--e-out`) and step changes (cross-fade, `--t-1`).
- No confetti, counters, pulses, shimmer or page transitions.
- `prefers-reduced-motion`: everything is instant. There is no motion switch in Settings.

## 11. Accessibility

- WCAG 2.1 AA contrast in both themes, proven by a test that reads the tokens (4.5:1 text; 3:1 controls and meaningful graphics).
- Focus: 2px `--focus` ring, 2px offset, always visible. Anything scrolled into view with focus (controls, and a heading given `tabindex="-1"` such as "Your goal") keeps a top scroll margin of the bar height plus 24px, so the sticky top bar never covers it (D-52). Tab order: VERO → FALSO → I don't know → Pause. The statement is not a tab stop; it shows the focus ring (2px `--focus`, 6px offset) when focus reaches it from the keyboard (m-22, D-83).
- Targets at least 44px; answer buttons at least 56px (64px by default). Accepted exceptions: words inside the statement text are inline targets (WCAG 2.5.8 inline exception), 33 to 41px high (m-26); the mock's narrow grid at 390px has cells about 32px wide and 44px high, each its own hit area with no overlap (m-24). The session-bar exit is drawn 32px high with a 44px hit area (m-23). The skip link is at least 44px high (m-25).
- **Keys**: V and F (and N in the check) work while focus is inside the answer group, and in the check, practice and the mock also on the statement text, where focus goes on each new statement (D-b, D-70). "Keyboard shortcuts" in Settings turns them off. The keys are listed in Help, not on the buttons. There is no global Enter key.
- Esc closes only the top layer: the Esc that closes a sheet, the word sheet or the lightbox never goes on to open Pause or "Leave the mock" (w6 G4).
- The word sheet opens with focus on the word (its heading) and scrolled to the top; adding or removing the word is announced ("“casco” added to your words."). Below 720px wide or 560px high the lightbox figure takes the whole width of the window and the lightbox scrolls.
- The verdict is an `aria-live="polite"` region, announced once per answer; focus moves to "Next" after the answer. In the check, focus moves to the new statement heading.
- The timer is announced at 5 minutes and 1 minute left, not every second. At 5 minutes it turns `--giallo` with a clock icon.
- Mock dots have names ("Statement 12, answered") and are one tab stop moved with the arrow keys.
- Everything works with the keyboard alone (Tab and Enter) and at 200% zoom.
- **Figures** carry a neutral label ("Figure" / "Figura") in v1. Statements with a figure cannot be answered with a screen reader alone; Help says so. Described figures and read-aloud are on the post-v1 backlog (D-12).
- Text size setting scales every `--fs-*` token.

## 12. Dropped from the old app

Deck tabs (Drill, Fix, Cards, Chapters, Add) · the K/C/L/R/D tags · the status dot and sync messages · Revenge Round and SIDA wording · image paste · drill filters · the pass-% headline · the header theme switch (moved to Settings) · the two-column Today with ring and side panel · past personal exams · the modal tour · the Skip button on setup.

## 13. Open questions: closed in round 1

| OQ | Answer | Decision |
|---|---|---|
| OQ1 phone layout | One fluid fallback below 720px; usable, not tuned | D-11 |
| OQ2 mock pause | No pause; the clock runs; "Leave the mock" | D-34 |
| OQ3 keys | Only inside the answer group; can be switched off | D-35 |
| OQ4 "Non lo so" in practice | No, check only | D-06 |
| OQ5 theme | "Same as system" is the default | D-38 |
| OQ6 alt text | Neutral label in v1; described figures post-v1 | D-12 |
| OQ7 "Non lo so" in the headline | Counted as a guess (half right), and the screen says a blank is an error at the exam | D-06 |
| OQ8 short check | No; the 60-statement check can be ended from 25 answers | D-03 |
| OQ9 pass/fail words | "Superato / Non superato", with the exam terms on their own line under every debrief verdict | D-38, D-45 |
