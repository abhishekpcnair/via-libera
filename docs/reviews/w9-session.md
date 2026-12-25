# w9 P-SESSION: session layout, focus, fit and touch targets (`w9/session`)

Package from the v0.9 RC triage (`docs/test-reports/v0.9-rc-triage.md`, D-80). Owner FE with UX. Acceptance: Tester
(fit, focus), UX (D-83). Branch `w9/session` from `origin/main` 0aa7cda. No engine change, no stored-format change, no new
i18n key. The shared docs (`DECISIONS`, `RELEASE-NOTES`, `UI-SPEC`, EN and IT) are drafted here for the integrator.

## 1. What changed, per item

| Item | Change | Files | Test |
|---|---|---|---|
| B-02 | The same-rule card push is worked out where the verdict panel lands, not where its 8px entrance slide draws it (the slide is read from the panel's computed transform and taken off every measure inside the panel). The push is held by `holdBelowFade()`: set at once, then again from a `ResizeObserver` on the verdict and the card, on the next 12 frames, at `scrollend`, at 450 ms and at 1.5 s, against the scroll's resting place in document coordinates (`max(rest, scrollY)`). The margin only grows. It is cleared only when the card element changes (`pushed` ref). The hold stops when the verdict goes. | `Session.tsx` | `fit.spec.ts`: `cardReadable` is an `expect.poll` that needs the card readable on two reads in a row with the page still; the statement check waits for the scroll to rest (`atRest`), no fixed 500 ms wait. New variant of the 1024×640 card test on a CPU 4× slower (CDP throttling). |
| M-03 | Phone (under 720px) at Grande and Più grande: the mock pins nothing, so `textRoom()` gives no inner box. The statement grows and the page scrolls, the answers follow its last line. The figure above it gives up height first (180px down to 140px with the window height). At Normale the inner box and its cue stay (D-44, D-47), and the cue becomes a tappable expand once the integrator applies the `Mock.tsx` patch in section 3 (the CSS is in this branch). | `Mock.module.css`, `Statement.module.css` | `fit.spec.ts`: 360×800 and 390×844 at Large and Larger, 12 mock statements each plus the two longest of the bank in their place: no inner box, nothing pinned, answers under the text, figure 180px at most, no side scroll, no "continues" cue. |
| M-04 (underline) | IT pack: after the answer only trap words (marked) and words with help in Italian are underlined and tappable. The help set is the IT trap-word pack (`traps.json`, 34 words: the marked ones plus deve, devono, può, possono, anche, comunque, almeno). Italian has no gloss pack yet; the same prop takes its words when one ships (the facade has to expose them, `api.ts` is P-ENGINE's). English is unchanged: every content word is tappable. The keyboard stop follows when the set arrives late. | `Session.tsx`, `Statement.tsx`, `StatementWords.tsx` | `practice.spec.ts`: IT topic practice at 390×844, every tappable word of four statements is marked or in the IT pack. |
| M-10 (practice) | The statement text takes focus on the block's first statement too (it did only after "Next"), after the Page's heading focus, as `Check.tsx` does. V and F work at once. | `Session.tsx` | `verdict-focus.spec.ts`: Practice, Start with the keyboard, the statement is focused, V gives the verdict, Enter, the next statement is focused, F answers. |
| m-22 | `:focus-visible` ring on the statement text: the 2px `--focus` ring with a 6px offset and soft corners, so it sits clear of the letters. A click or a tap shows none. | `Statement.module.css` | same case: ring visible, solid, 2px after keyboard use. |
| m-23 | Session-bar exit: the hit area is a 44px `::after` centred on the button, not an inset from its edges (that gave 42px). | `SessionBar.module.css` | same case: the hit area of Pause, measured with `elementFromPoint`, is at least 44px. |
| m-24 | Mock dot grid in the short wide window (height up to 700px, width from 720px): gap `calc(var(--tap) - 36px)` = 8px, so 36px dots with 44px hit areas never overlap. The narrow grid keeps its gap (its cells are the hit areas). The 390px cell (about 32×44) is the accepted exception in UI-SPEC 11 (section 5). | `Mock.module.css` | the existing fit run at 1024×640 still fits with the taller grid. |
| m-25 | Top-bar tabs and the Progress/Mistakes sub-tabs: `min-width: var(--tap)` at every width ("Oggi", "Stats"). Skip link: `min-height: var(--tap)`. | `AppShell.module.css`, `Review.module.css` | `reflow.spec.ts`: new desktop test at 720, 1024 and 1280px, EN and IT, Normale and Più grande. |
| m-26 | No change. Inline word targets (33 to 41px high) are the WCAG 2.5.8 inline exception, recorded in UI-SPEC 11 (section 5). | none | none |
| m-27 | Topic practice (Practice tab, no plan step, so no reason and no topic) names the chapter in the session bar with `ChapterName`: EN "Right of way (Precedenza …)" with the Italian part `lang="it"`, IT the Italian name. `SessionBar` takes a node as label and a plain `labelText` for its tooltip. | `Session.tsx`, `SessionBar.tsx` | `practice.spec.ts`: EN bar shows the picked topic with a `span[lang=it]`; IT bar shows the Italian name. |
| m-28 | Phone: "Your answer" / "La tua risposta" wraps under VERO / FALSO in the chosen button (line height 1.2, fits the 56 and 64px buttons at Più grande). | `AnswerButtons.module.css` | `practice.spec.ts`: at 390×844 the tag's top is under the label's bottom. |
| m-29 | The gear shows its existing word ("Settings" / "Impostazioni", `nav.settings`) at every width; it was the icon alone from 720px. It fits on one row at 720px in Italian at Più grande. | `AppShell.tsx`, `AppShell.module.css` | `reflow.spec.ts` desktop test. |
| m-30 | `language-pack.spec.ts`: the Back link is asserted visible with a 10 s timeout before the click. | `language-pack.spec.ts` | itself. |

`ProgressTabs.tsx` needed no change (its tabs take `Review.module.css`).

**Cross-package touch (integrator, please keep):** `tests/ui/daily.test.tsx` (P-COPY's) gets two lines in its `api` mock:
`api.topicName` and `getTraps`. The Session screen now calls both, and a vitest module mock throws on a missing export.
The merge is a plain addition next to whatever P-COPY adds there.

## 2. Team views and decisions (for D-83)

- **Subtle ring (m-22)**. UX asked for something quieter than the control ring. Tester held that the ring must stay the
  2px `--focus` token, which has the measured 3:1 in both themes, and that a lighter one would need its own contrast row.
  Taken: the token ring, made quiet by a 6px offset and `--r-1` corners, shown only on `:focus-visible`.
- **M-03 scope**. FE proposed letting the page scroll in the mock at every size on phones. UX kept the inner box at
  Normale on a tall phone, where the box is a line or two at most and the pinned answers help; at Grande and Più grande
  the box hid the deciding half of the sentence. Taken: no pin at the two larger sizes under 720px; the expand control
  covers the rest (section 3). The figure floor on phones is 140px, below UI-SPEC 4's 180px, which is the desktop fit
  rule; the figure still opens enlarged. SME had no objection: the figure is never cropped.
- **M-04 help set**. SME checked that every word of the IT trap pack has an Italian explanation that is not "no
  explanation" and that the marked words are a subset of it. The non-marked pack words (deve, può, anche…) keep their
  dotted underline because they have help. SME asked that the Italian gloss, when it ships, joins the same set; that is
  the PLAN post-v1 simple-Italian glossary. No string changes; P-COPY changes the hint copy (M-04 hint part).
- **m-27 which sessions**. The chapter shows when the session has no step, no reason and every statement is of one
  chapter. A review started from Mistakes whose statements happen to share a chapter also shows it; UX accepted that, as it
  is true. Plan blocks keep the reason on the first statement and the short topic after it (w6 G4).
- **m-29 bar width**. UX checked 720px in Italian at Più grande: wordmark, four tabs and "Impostazioni" stay on one row;
  tabs still wrap as before if a window is narrower than that with a larger text.
- **B-02 approach**. The triage's three steps were taken as written. The root cause found: the verdict effect measured the
  panel during its 8px entrance slide, so the push or the "start below the fade" scroll came out up to 8px short, and the
  one re-measure at `scrollend` (or 450 ms) depended on timing. Tester accepts the fix only with the six loaded runs
  (section 4) and the throttled variant.

## 3. Patch for the integrator: `Mock.tsx` (after P-COPY lands)

The CSS is in this branch (`button.moreCue`, `.expanded` in `Mock.module.css`). In `MockRun`:

```tsx
// with the other state
const [expanded, setExpanded] = useState(false);
// in open(i), before setIndex: a new statement starts boxed again
setExpanded(false);

// the run wrapper
<div className={[styles.run, more ? styles.cued : '', expanded ? styles.expanded : ''].filter(Boolean).join(' ')} aria-busy={busy}>

// the cue: a control that shows the whole statement (existing key mock.moreBelow, no new string)
{more && !expanded && (
  <button
    type="button"
    className={atEnd ? `${styles.moreCue} ${styles.read}` : styles.moreCue}
    onClick={() => {
      setExpanded(true);
      requestAnimationFrame(() => textRef.current?.focus());
    }}
  >
    {t('mock.moreBelow')}
  </button>
)}
```

With `.expanded` the pinned block is static, `textRoom()` returns null at its next run (the body `ResizeObserver`), the
box goes and the page scrolls. `fit.spec.ts` `misfit()` then needs no change: it is measured before any tap. A
`mock.spec.ts` case (P-COPY's file) would tap the cue at 1024×640 Più grande on the longest statement and check the
statement has no box and the page scrolls.

## 4. Checks

Filled in below at the end of the package.

## 5. UI-SPEC lines (EN; IT in `docs/it/UI-SPEC.md` at the same places)

- **3. Navigation**, replace "From 720px the gear is the icon alone, with the same word as its name." with: "At every
  width the gear shows its word next to it (m-29)." IT: «A ogni larghezza l'ingranaggio mostra accanto la sua parola (m-29).»
- **3. Navigation**, "Every tab and the gear are at least `--tap` wide" holds at every width, sub-tabs included (m-25).
- **5.6 Tappable words**, add: "In Italian only trap words and words with help in Italian (the trap-word pack, and an
  Italian gloss once one ships) are underlined and tappable, so a tap never ends on 'no explanation' (M-04)." IT: «In
  italiano sono sottolineate e si possono toccare solo le parole trappola e le parole con una spiegazione in italiano.»
- **5.6 Session layout**, add: "Practice on one chosen topic names the chapter in the bar (EN with the Italian name in
  brackets) (m-27). The first statement of a block takes focus, as in the check (D-70)."
- **5.6 Chosen answer**, add: "Under 720px the label 'Your answer' sits under VERO / FALSO (m-28)."
- **5.7 Layout**, add: "Under 720px at Large and Larger nothing is pinned in the mock: the statement grows, the page
  scrolls, and the figure above it is 140 to 180px high (M-03). Where the statement still scrolls in its box, the cue
  under it is a button that shows the whole statement."
- **5.7 Layout**, in the short wide window the dots are 8px apart so their 44px hit areas never overlap (m-24).
- **11. Accessibility**, after "Targets at least 44px": "Accepted exceptions: words inside the statement text are inline
  targets (WCAG 2.5.8 inline exception), 33 to 41px high (m-26); the mock's narrow grid at 390px has cells about 32px wide
  and 44px high, each its own hit area with no overlap (m-24). The session-bar exit is drawn 32px high with a 44px hit
  area (m-23)." IT: «Eccezioni accettate: le parole dentro il testo della domanda sono bersagli in linea (eccezione in
  linea di WCAG 2.5.8), alte da 33 a 41px; nella griglia stretta della simulazione a 390px le caselle sono larghe circa
  32px e alte 44px, ognuna con la sua area, senza sovrapposizioni. Il pulsante di uscita della barra di sessione è
  disegnato alto 32px con un'area di 44px.»
- **11. Accessibility**, "The statement is not a tab stop" stays; add: "It shows the focus ring when focus reaches it from
  the keyboard (m-22)."

## 6. Release-note lines

- On a phone with large text the mock question is no longer cut into a small scrolling box: it shows whole and the page
  scrolls, with a smaller figure above it.
- In Italian only the words that have an explanation are underlined after the answer.
- Practice on one topic shows the topic in the bar at the top. The first question of a practice block can be answered
  with V and F at once, and the keyboard focus on the question is now visible.
- "Settings" is written next to the gear on a computer too. Small fixes to touch targets.
- A fix for the "true, on the same rule" card, which on a slow computer could end half behind "Next".

In italiano:

- Sul telefono con il testo grande la domanda della simulazione non è più chiusa in un piccolo riquadro da scorrere: si
  vede intera e scorre la pagina, con una figura più piccola sopra.
- In italiano, dopo la risposta, sono sottolineate solo le parole che hanno una spiegazione.
- Gli esercizi su un argomento mostrano l'argomento nella barra in alto. Alla prima domanda di un blocco di esercizi si
  può rispondere subito con V e F, e ora si vede quando la domanda ha il focus della tastiera.
- Anche sul computer accanto all'ingranaggio è scritto «Impostazioni». Piccole correzioni alle aree da toccare.
- Corretta la scheda «Vera, sulla stessa regola», che su un computer lento poteva finire per metà sotto «Avanti».

## 7. D-83 draft (EN)

### D-83 w9 P-SESSION: the same-rule card held below the fade, the mock on phones, focus and targets (provisional)
- **Issue**: the v0.9 RC round (D-80) found the same-rule card half behind the pinned "Next" at 1024×640 in 3 of 7 loaded
  full runs (B-02), the mock statement cut into an inner box on phones at large text (M-03), Italian words underlined with
  no help behind them (M-04), no focus on the first practice statement (M-10), and minor focus, target and labelling gaps
  (m-22 to m-30).
- **Views**: UX wanted a quieter focus ring on the statement; Tester kept the 2px `--focus` token for its contrast. FE
  proposed no pin in the mock on phones at every size; UX kept the box at Normale on tall phones. SME asked that an
  Italian gloss, when it ships, joins the tappable set.
- **Decision**:
  - **B-02**: the verdict effect measures the panel where it lands (its entrance slide taken off), and the push is held
    against the scroll's resting place in document coordinates from a `ResizeObserver`, 12 frames, `scrollend` and two
    timers, growing only, cleared only when the card changes. `fit.spec` polls `cardReadable` until it holds with the
    page still, and has a CPU-4× variant. D-45 and D-78 unchanged.
  - **M-03**: under 720px at Grande and Più grande the mock pins nothing; the statement grows and the page scrolls; the
    figure is 140 to 180px. At Normale the box stays; its cue becomes a button that shows the whole statement (the
    integrator applies the `Mock.tsx` part after P-COPY).
  - **M-04**: in Italian only marked words and words of the IT trap pack (later also an IT gloss) are underlined and
    tappable. English unchanged.
  - **M-10, m-22**: the first practice statement takes focus; the statement shows the token ring on `:focus-visible`
    with a 6px offset.
  - **Targets**: exit hit area 44px centred (m-23); short-window dot gap 8px (m-24); tabs and sub-tabs at least 44px
    wide, skip link 44px high (m-25); the inline-word and 390px-cell exceptions in UI-SPEC 11 (m-24, m-26).
  - **Labels**: topic practice names the chapter with `ChapterName` (m-27); "Your answer" under the label on phones
    (m-28); "Settings" next to the gear at every width, amending UI-SPEC 3 (m-29).
  - **Tests**: `language-pack.spec` asserts Back visible in 10 s before the click (m-30).
- **Not changed**: no i18n key, no engine or stored-format change, `LIMITS` and the gates.
- **Acceptance**: Tester (fit, focus: the six loaded runs, the throttled variant), UX (layout, ring, labels), SME (the
  IT tappable set, no new strings). Provisional until all three accept.

## 8. D-83 draft (IT)

### D-83 w9 P-SESSION: la scheda sulla stessa regola tenuta sotto la sfumatura, la simulazione sul telefono, focus e aree (provvisoria)
- **Problema**: il round RC v0.9 (D-80) ha trovato la scheda sulla stessa regola per metà sotto «Avanti» fisso a 1024×640
  in 3 su 7 esecuzioni complete sotto carico (B-02), la domanda della simulazione chiusa in un riquadro interno sul
  telefono con testo grande (M-03), parole italiane sottolineate senza spiegazione (M-04), nessun focus sulla prima
  domanda degli esercizi (M-10) e piccole mancanze di focus, aree e etichette (da m-22 a m-30).
- **Posizioni**: UX voleva un anello di focus più leggero sulla domanda; il Tester ha tenuto il token `--focus` da 2px per
  il suo contrasto. FE proponeva di non fissare nulla nella simulazione sul telefono a ogni dimensione; UX ha tenuto il
  riquadro a Normale sui telefoni alti. Lo SME ha chiesto che un glossario italiano, quando ci sarà, entri nelle parole
  toccabili.
- **Decisione**:
  - **B-02**: l'effetto del verdetto misura il pannello dove arriva (senza il suo scivolamento d'entrata) e lo
    spostamento è tenuto rispetto al punto in cui lo scorrimento si ferma, in coordinate del documento, da un
    `ResizeObserver`, 12 fotogrammi, `scrollend` e due timer; cresce soltanto e si azzera solo quando cambia la scheda.
    `fit.spec` interroga `cardReadable` finché vale a pagina ferma e ha una variante con CPU 4 volte più lenta. D-45 e
    D-78 non cambiano.
  - **M-03**: sotto i 720px a Grande e Più grande la simulazione non fissa nulla; la domanda cresce e scorre la pagina; la
    figura è alta da 140 a 180px. A Normale il riquadro resta; il suo avviso diventa un pulsante che mostra tutta la
    domanda (la parte in `Mock.tsx` la applica chi integra, dopo P-COPY).
  - **M-04**: in italiano sono sottolineate e toccabili solo le parole segnate e quelle del pacchetto italiano delle
    parole trappola (più avanti anche un glossario italiano). L'inglese non cambia.
  - **M-10, m-22**: la prima domanda degli esercizi riceve il focus; la domanda mostra l'anello del token su
    `:focus-visible` con 6px di distanza.
  - **Aree**: uscita con area di 44px centrata (m-23); 8px tra i pallini nella finestra bassa (m-24); schede e sottoschede
    larghe almeno 44px, collegamento per saltare alto 44px (m-25); le eccezioni delle parole in linea e delle caselle a
    390px in UI-SPEC 11 (m-24, m-26).
  - **Etichette**: gli esercizi su un argomento nominano il capitolo con `ChapterName` (m-27); «La tua risposta» sotto
    l'etichetta sul telefono (m-28); «Impostazioni» accanto all'ingranaggio a ogni larghezza, modifica di UI-SPEC 3 (m-29).
  - **Test**: `language-pack.spec` verifica che «Back» sia visibile entro 10 s prima del clic (m-30).
- **Non cambia**: nessuna chiave i18n, nessuna modifica al motore o al formato salvato, `LIMITS` e le soglie.
- **Accettazione**: Tester (adattamento e focus: le sei esecuzioni sotto carico, la variante rallentata), UX (layout,
  anello, etichette), SME (le parole toccabili in italiano, nessun testo nuovo). Provvisoria finché tutti e tre non
  accettano.
