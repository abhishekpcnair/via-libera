# Audit: Italian rule notes and trap-word help

- **Date**: 22/12/2026. **Author**: SME. **Ref**: DEF-19, D-13, D-15.
- **Files**: `content/lang/it/notes.json`, `content/lang/it/traps.json`. Both read in full and fixed in place.
- **Not in scope**: `why.json` (its own audit), the English packs, the polarity check.

## 1. Verdict

- **Class A found: 4. Class A open after the fixes: 0.**
- **Class B found: 8. Class B open after the fixes: 0.**
- All 4 Class A were in `notes.json`. `traps.json` had none: every example matches the bank text, the answer key and "no figure".
- One data fix outside the two classes: the trap-word counts were taken on rows the app does not ship (section 5).

| File | Items checked | Class A | Class B | Fixed |
|---|---|---|---|---|
| `notes.json` rules | 74 | 4 | 5 | 9 |
| `notes.json` words | 61 | 0 | 0 | 0 |
| `notes.json` reading block | 1 | 0 | 0 | 0 |
| `traps.json` classes (and intro) | 5 | 0 | 2 | 2 |
| `traps.json` words | 34 | 0 | 1 | 1 |
| **Total** | **175** | **4** | **8** | **12** |

Classes:
- **A**: a wrong rule or a wrong example. Test used: a learner who follows the text as written gets a bank statement wrong, or the text contradicts the Codice.
- **B**: unclear or incomplete Italian. Nothing false, but the learner can misread it.

## 2. Method

- Every rule, glossary word, trap class and trap word was read.
- Each claim I was not sure of was searched in `content/quiz.json` (7,139 rows, answer key included) and compared with the true and false statements on the same point. About 90 searches.
- Every trap example (55 word examples, 10 class examples) was checked by script: the text is the bank text for that `qid`, the answer is the one claimed, the row has no figure, the row is in the shipped bank.
- Sign descriptions: 21 figures were rendered from `content/fig/*.svg` and looked at (45, 47, 48, 49, 53, 80, 84, 85, 101, 103, 107, 112, 113, 128, 129, 130, 289, 290, 293, 386, 531). These are the project's redrawn figures, not the ministry originals. Figures 84 and 85 rendered without their bars in my viewer, so I did not judge them from the picture.
- Tests run after the fixes: `tests/model/guidecheck.test.ts` passes (27). `tests/model/content.test.ts`: 6 pass, 1 fails for a reason that is not these files (section 7).

## 3. Class A, all four (fixed)

| # | Where | Was | Why it is wrong | Now |
|---|---|---|---|---|
| A1 | Rule 13, "Percorso pedonale, pista ciclabile, alt dogana…" (ch. 4 obbligo) | "Pedone e bicicletta nello stesso cerchio: pedoni e ciclisti usano lo stesso percorso." | Two signs show both. Figure 113 (no line) is the shared path. Figure 112 (vertical line) is the cycle track next to the pavement. The bank marks "pista ciclabile a fianco del marciapiede" false for 113 | Two bullets: no line = one shared path; vertical line = cycle track beside the pavement, each stays on their side |
| A2 | Rule 22, "Vigile e agenti del traffico · le posizioni" (ch. 7) | Raised arm: "Fermi tutti, come con il giallo." | The bank marks "Se il vigile ha un braccio alzato … bisogna in ogni caso arrestarsi" false. True: stop before the crossing "se è possibile farlo senza creare pericolo"; clear it quickly if already in | "Vale come il giallo fisso… Ti fermi prima dell'incrocio, se puoi farlo senza pericolo. Chi è già nell'incrocio lo libera in fretta." |
| A3 | Rule 59, "Punti della patente · perdita e recupero" (ch. 20) | "Una sosta vietata e un documento dimenticato non tolgono punti." | The bank has 5 true statements where parking removes points: disabled bays and their ramps, bus stops, lanes for public transport. One false statement says exactly what the note said | Two bullets: not every offence removes points (a forgotten document does not); some forbidden parking does, with the three cases |
| A4 | Rule 62, "Pioggia, aquaplaning, neve, ghiaccio, nebbia fitta" (ch. 21) | "Con neve o ghiaccio: marce alte…" | The bank marks true "In presenza di tratti di strada ghiacciati è opportuno, in discesa, procedere con marce basse". A higher gear is right only to pull away when stuck | "…movimenti dolci su sterzo, freno e acceleratore, pneumatici invernali o catene. In discesa usi le marce basse." |

Rule numbers are 1-based positions in `rules`.

## 4. Class B, all eight (fixed)

| # | Where | Problem | Now |
|---|---|---|---|
| B1 | Rule 6, dosso row | Did not say which side of the hump. The bank: overtaking is forbidden on the way up, and "vietato nel tratto in discesa" is false | "Vietato nel tratto in salita, se la strada ha una sola corsia per senso di marcia." |
| B2 | Rule 24, service signs | "Quadrato blu con un disegno bianco" does not describe most service signs | "Segnale blu con un simbolo: indica un servizio utile…" |
| B3 | Rule 39, file parallele | Left out the condition the bank tests most: at least two lanes per direction. Also left out the crossings run by lights or an officer | One bullet with both |
| B4 | Rule 45, tram bullet | "per far salire o scendere, senza salvagente" had no object and read as two things | "A destra del tram fermo al centro della strada per la salita e la discesa dei passeggeri, se manca il salvagente." |
| B5 | Rule 54, red warning light | The list read as complete. The bank also has red for seat belt, handbrake and hazard lights | Sentence added |
| B6 | Traps, class "Parole assolute" | "una frase assoluta è spesso falso" (gender) | "spesso falsa". `rateText` is unchanged: "spesso falso, non sempre" (D-15) |
| B7 | Traps, class "Negazioni" | "Leggi la frase senza la negazione" does not work for "senza" or "né" | "Con «non»: leggi la frase senza «non», decidi, poi ribalta la risposta." |
| B8 | Traps, word "salvo" | "Rende la frase più prudente" is vague and reads as "so it is true" | "Controlla lo stesso la regola e i numeri." |

## 5. Data fix in `traps.json` (not A or B)

- `n` and `nFalse` were counted on all 7,139 rows. The app ships 6,984 (verified, one per id; D-01).
- Recounted on the 6,984. 17 words changed: non, senza, sempre, solo, tutti, tutte, ogni, obbligatoriamente, salvo, purché, deve, devono, può, possono, anche, comunque, almeno.
- One visible effect: **"almeno" is now 39 false of 64 (60.9%)**, so by the file's own rule (60% of 30 or more) it gets the line "spesso falso, non sempre". On the old count it was 59.7% and had none.
- No other word crosses the limit. "tutte" is now 29 statements, still below 30.
- The app shows only `rate`, never `n` or `nFalse`.
- For the Tester: there is no script in the repo that recounts these. A check in `content:check` would stop them going stale again.

## 6. Checked and left as written

Bank-backed, so not changed even where the wording looks odd:
- "la corsia più libera a destra" (rule 39): the bank uses these exact words in a true statement.
- "Braccia ad angolo retto" (rule 22): the bank has this position (figure 386) and the note matches all 10 statements.
- Divieto di sosta "cessa di validità dopo il primo incrocio, se non ripetuto" (rule 10): true in the bank.
- Triangle "ad almeno un metro dal bordo esterno", 50 m behind, visible from 100 m (rule 50): all three true in the bank.
- Points course "con esame", 6 points, up to 20 (rule 59): true in the bank.
- Rail vehicles first "salvo diversa segnalazione" (rule 42): true in the bank.

Correct by the Codice as I know it, but with no bank statement behind them. I did not read the law text in this session:
- Rule 10: the overtaking ban and the speed limit also end at the first crossing if not repeated. The bank only says this for the parking ban.
- Rule 48: reverse gear when parked facing downhill. The bank only says "il rapporto più basso".
- Rule 54: the rear fog light tell-tale is yellow.
- Rule 63: zero alcohol under 21 and for professional drivers.
- Rule 74: oil and fluid levels checked with a cold engine.

## 7. Open points for others

- `content/lang/en/notes.json` and `content/lang/en/traps.json` exist as untracked files. The test "ships no English notes copied from the source app" fails while `en/notes.json` is there. Not touched by this audit. If they are the rebuild from `notes.it` (D-18, DEF-21), they must take the nine fixed rules above, and the test needs to change with them.
- The cards for rules 13 and 59 are one bullet longer, and rules 22, 39 and 54 have longer text. D-45 already notes long cards at 1024x640; FE should look at these five.
- DEF-19 still needs: the `why.it` audit, the polarity check, and figure statements checked with the figure open.

## 8. SME statement

- `notes.it` and `traps.it`: **zero Class A open** as of this audit, on the 2021 list as shipped.
- This covers the text of the two files. It does not cover `why.it`.
