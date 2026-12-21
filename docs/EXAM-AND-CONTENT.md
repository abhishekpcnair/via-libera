**English** · [Italiano](it/EXAM-AND-CONTENT.md)

# Exam and content (SME)

Owner: SME. Numbers below were counted on `patente-src/bank/` on 20/12/2026. The SME veto applies to everything in this file. Decisions cited as D-nn are in `DECISIONS.md`.

## 1. Exam format
- 30 true/false statements in Italian, 20 minutes, pass with 3 errors or fewer. A blank answer counts as an error.
- Source constants: `EXAM_N=30`, `EXAM_SECS=1200`, `EXAM_MAX=3`.
- Statements are never translated in a mock or in the check.

## 2. Chapter quota (ministry table)
One statement per chapter, two for five chapters: `DOUBLE=[4,11,12,16,21]` in `patente-web.html` (line 1706). Source: the MIT "scheda di sintesi" with circolare 19281 of 05/07/2024. 20 × 1 + 5 × 2 = 30.

**Evidence still owed (D-02, before v0.2)**: that circular belongs to the 2024 list, and the 25 chapters come from the QuizPatenteB repo. The SME counts statements per chapter in the 61 collected autoscuola mocks (1,830 statements) and writes `docs/audits/quota-<date>.md`. The table stands if at least 95% of the mocks have exactly 2 in each of the five chapters and 1 elsewhere; otherwise the SME sets it from the counts and DECISIONS records it. The same file confirms that the 25 chapters map one to one to ministry topics. About names the source of the table.

| # | Chapter | Quota | Statements | Not verified |
|---|---|---|---|---|
| 0 | Definizioni generali e doveri | 1 | 531 | 15 |
| 1 | Segnali di pericolo | 1 | 662 | 4 |
| 2 | Segnali di divieto | 1 | 521 | 23 |
| 3 | Segnali di obbligo | 1 | 433 | 9 |
| 4 | Segnali di precedenza | **2** | 243 | 1 |
| 5 | Segnaletica orizzontale e ostacoli | 1 | 260 | 3 |
| 6 | Semafori e vigili | 1 | 253 | 2 |
| 7 | Segnali di indicazione | 1 | 603 | 5 |
| 8 | Segnali complementari e di cantiere | 1 | 181 | 3 |
| 9 | Pannelli integrativi | 1 | 263 | 3 |
| 10 | Limiti di velocità | 1 | 256 | 5 |
| 11 | Distanza di sicurezza | **2** | 135 | 2 |
| 12 | Norme di circolazione | **2** | 379 | 5 |
| 13 | Precedenza e incroci | 1 | 415 | 1 |
| 14 | Sorpasso | 1 | 156 | 1 |
| 15 | Fermata, sosta e arresto | 1 | 191 | 8 |
| 16 | Norme varie e autostrade | **2** | 332 | 14 |
| 17 | Luci e dispositivi acustici | 1 | 176 | 2 |
| 18 | Cinture, casco e sicurezza | 1 | 135 | 2 |
| 19 | Patente, punti e documenti | 1 | 234 | 26 |
| 20 | Incidenti stradali | 1 | 102 | 4 |
| 21 | Alcool, droga e primo soccorso | **2** | 141 | 0 |
| 22 | Responsabilità e assicurazione | 1 | 149 | 4 |
| 23 | Consumi e ambiente | 1 | 103 | 0 |
| 24 | Veicolo e manutenzione | 1 | 285 | 4 |
| | **Total** | **30** | **7,139** | **146** |

3,983 statements have a figure (413 figures; 3,919 statements after exclusions): all of chapters 1-4, 7-9 and 13, most of 5 and 6.

Rules for the engine:
- E and the mock draw use this table exactly. The source fallback `1+EXTRA*c.n/N` (when the bank does not have 25 chapters) is not ported: a bank without 25 chapters fails the build.
- In a mock, the two statements of a quota-2 chapter come from different subtopics and different figures.
- Milestone "All topics" uses 7% for the five quota-2 chapters and 10% elsewhere. Mocks are spaced 7 days until that stage, 3 days after it, 2 days from "Mock-ready" (D-20).
- A small chapter with quota 2 is worth much more per statement. Distanza di sicurezza has 135 statements for 2 exam slots; Segnali di pericolo has 662 for 1. The selection policy must weight by quota, not by chapter size.
- 656 subtopics in total (10 to 63 per chapter). Subtopics have no official quota; within a chapter the weight is the subtopic's share of statements.

## 3. Which list
| List | Status | In v1 |
|---|---|---|
| "Patenti AB (italiano)", PDF of 26/09/2021 | In use at exams. Checked on 18/12/2026: 1,805 of 1,830 statements from 61 autoscuola mocks match it word for word. | Yes, the only bank |
| Circolare 19281 of 05/07/2024, 7,185 statements in simpler Italian | Published, start date left to a later decree. None found as of November 2026. | No. Post-v1 second bank keyed by `qid`, off until the SME confirms a start date |

- The bank text comes from `Ed0ardo/QuizPatenteB` (MIT, labelled "2023 edition") and was verified against the 2021 PDF extraction (7,020 rows): 6,962 exact, 31 near (97% similar or more, same answer), 0 conflicting answers.
- The other 25 mock statements (1.4%) are classified in the quota audit file: excluded row, verified row with a text difference, or not in the bank. If more than 5 are excluded rows, Step 0 (rebuild from the PDF) is mandatory in v0.2 (D-02).
- About must say which list the app uses, when that was last checked, and tell the learner to confirm with their autoscuola.

## 4. Exclusions
- **Unverified: 146 statements** have `q[6]=0` (not found in the 2021 list). PLAN.md says 186; that was the first pass. The current `quiz.json` says 146 and this number wins.
- **Decision (SME veto): all 146 are excluded from v1 everywhere**, not only from mocks. A public app must not teach a statement we cannot trace to the ministry list. They return only if Step 0 (rebuild from the PDF) matches them.
- **Duplicate ids: 9 pairs** share a `qid` (same text, same answer, all verified; 6 pairs sit in two subtopics and one pair in chapters 15 and 16). `build-content` keeps one row per pair as listed in `content-src/dedupe.json` (qid → kept `chapter:subtopic`, chosen by the SME; the 15/16 pair stays in chapter 15). A duplicate that is not listed, or whose text or answer differs, fails the build (D-01).
- **v1 bank: 7,139 − 146 − 9 = 6,984 statements.** Of these, 3,504 are true (3,572 before exclusions). The build fails if the count, the 25 chapters or the number of true statements moves without a DECISIONS entry. Other docs point here and do not repeat the numbers.

## 5. Content packs and accuracy status
| Pack | Size | How made | Status today | Needed before v1 |
|---|---|---|---|---|
| `quiz.json` | 7,139 | MIT repo, checked against the 2021 PDF | Trusted after exclusions | Build checks in section 4 |
| `en.json` (meaning) | 7,130, all ids | AI translation, once, offline | Not checked by a person | Audit; trap words must keep their strength and the English must not hint at the answer |
| `why.json` | 7,130, all ids | AI, from the official answer; figure items used a description of each picture | **Partly checked**: the 458 items one learner got wrong were checked against the pictures; 91 rewritten (about 20%). The rest is unchecked, some reasons are thin | Audit plus full pass on sign chapters |
| `gloss.json` | 5,012 word forms | AI, one English gloss per form | Not checked; a gloss ignores context | Audit of the 300 most frequent forms and all trap words |
| `notes.json` | 14 rules, 37 words | From one learner's own `REGOLE.md`/`TRAPPOLE.md` | Correct but personal, in English, thin on insurance and crossing figures | Rewritten, see section 7 |

- **Coverage (D-14)**: `en` (meaning), `why.en` and `why.it` must cover all 6,984 ids and hold no other id (not the 146 excluded ones). `gloss` is exempt. If a Why is withdrawn after a report, the app shows "No explanation yet" with the official answer.
- **English topic names (D-18)**: `lang/en/topics.json` holds the 25 chapter names, written by the SME and checked in full. Subtopic titles stay Italian.
- The personal `notes.json` does not ship and the build never reads it.

The 20% rewrite rate in `why.json` came from a hard sample (items a learner got wrong, mostly figures). It is a warning, not an estimate. Treat every pack as unverified until its audit passes.

## 6. Difficulty prior
Each statement gets a prior difficulty `b` (logits, 0 = average statement) in `content/priors.json`, built by `tools/build-content`. No personal data is used.

`b = r_sub + f_trap + f_len + f_fig + f_tf`, clamped to ±1.5.

| Feature | Source | Starting weight |
|---|---|---|
| Subtopic rating `r` (1 to 5) | SME, one per subtopic (656) | (r − 3) × 0.4 |
| `abs` word (sempre, solo, mai, tutti…), 655 statements, 71% false | `markSplit` class | +0.5 when the statement is true (it breaks the "absolutes are false" habit), −0.15 when false |
| `neg` word (non, né, senza…), 1,410 statements, 49% false | `markSplit` class | +0.25; +0.15 more with a second negation |
| `lim` word (tranne, salvo, eccetto, purché), 112 statements | `markSplit` class | +0.2 |
| Length (median 95 characters, 90th percentile 153) | text | +0.15 per standard deviation above the median, capped at +0.3 |
| Figure | `q[3]` | 0 in sign chapters (the rating covers it); +0.15 elsewhere, +0.3 in Precedenza e incroci |
| True or false | `q[2]` | 0. Kept as a feature so the engine can learn a learner's own bias |

- The weights are SME starting values. The BE may refit them on the simulator, but the sign of each weight is under SME veto.
- This section is the only spec of the prior (D-19). `b` is centred at 0; the level of a new learner is a separate offset on the learner side, set by the SME and BE at v0.2. No error number is shown to a learner before the check is done or ended early.
- The trap flag used by the reading skill is on for the `neg`, `abs` and `lim` classes.
- "Non lo so" (D-06): the learner does not know, but at the exam they must answer and a guess is right half the time. So expected errors use at least a 0.5 chance of a right answer, and the Result says "At the exam, a blank answer counts as an error."
- A mistake is closed only after right answers on 3 different days, or 2 right plus 1 right on a sibling with the opposite answer.

**How the ratings are made**
1. Rubric: 1 = common sense; 2 = one plain rule; 3 = a rule with a number or an exception; 4 = easily confused with a neighbour (dosso/cunetta, sosta/fermata, corsia/carreggiata); 5 = known exam killer (pannelli integrativi, incroci order, RCA and Fondo vittime, vigile positions, reaction and braking distance).
2. One pass per chapter, reading every statement of each subtopic, with 2 anchor subtopics per level fixed first.
3. A second, independent pass on a random 20% (about 130 subtopics). A gap of 2 or more is re-rated; target agreement within 1 point is 90%.
4. Output: `content-src/sme-ratings.json` with `r` (1 to 5) and a one-line reason per subtopic (656 entries), reviewed in a PR. `build-content` turns it into `content/priors.json`, keyed by `qid`.

## 7. Italian packs: `why.it`, `notes.it`, `traps.it`
Reader: an Italian speaker with basic schooling, or a learner whose Italian is weak. Level A2–B1.

Style rules for all three:
- Sentences of 20 words or fewer, present tense, active voice. One idea per sentence.
- Use the statement's own key term, then explain it in everyday words. No article numbers, no "ai sensi di".
- Never restate the answer as the reason ("È falso perché non è vero").

| File | Content | Made from |
|---|---|---|
| `why.it.json` | One reason per `qid`, 25 words or fewer | Written from the Italian statement, its answer and the figure description; the checked English reason is a cross-check, not a text to translate |
| `notes.it.json` | 2 to 4 short rule notes per chapter (25 chapters), keyed by chapter and subtopic titles; new notes for insurance and crossings | Codice della strada rules, rewritten; the personal lines and past-mock references are dropped. `notes.en.json` is rebuilt from the same notes |
| `traps.it.json` | One entry per marked word (27 forms in `MARK_WORDS`, plus deve/può/anche/comunque): what it does to a sentence, one true and one false example from the bank, and the bank's false rate when it is at least 60% over 30 statements | `markSplit` classes and bank counts |

Rules for `traps.it` (D-15): the true example comes first; the rate is worded "spesso falso, non sempre", never as a bare percentage; every entry ends with the fixed line "Non basta la parola: leggi tutta la frase."

Every Why, English meaning and note is shown with the line "Explanation written for this app. The official answer is above."


## 8. Audit method
- **Figure descriptions first**: the 413 descriptions that the Why texts were written from are checked with the picture open, before any Why is audited.
- **Per file** (`en`, `why.en`, `why.it`): a random sample of 300 items, stratified by chapter in proportion to quota × size, at least 8 per chapter, half with figures.
- **Every statement with a figure** (3,919 in the v1 bank; this includes the sign chapters 1, 2, 3, 4, 7, 8, 9 with 2,856 statements, Precedenza e incroci, and chapters 5 and 6): every `why` reason, in both languages, is checked with the figure open.
- **`gloss`**: the 300 most frequent forms and all trap words. **`notes`**, **`traps`**, **`topics.en`**: every entry.
- **Polarity check**: a script flags every Why whose wording disagrees with the answer key; the SME reviews each flag.
- **Class A error** (S1): a reason that contradicts the official answer or the rule; a wrong description of a figure.
- **Class B error** (S2): a translation that changes the meaning or the strength of a trap word; a text that gives the answer away before answering (meaning and gloss only); a thin or unclear reason.
- **Gate**: after fixes, a fresh sample of 300 must show **zero Class A** and 6 Class B or fewer (2%). Above that, the error pattern is fixed across the whole file and a new sample is drawn. On statements with a figure no Class A error may remain at all.
- The auditor is a different agent from the writer. Results go to `docs/audits/<file>-<date>.md` with the sample seed and **a line saying how the auditor saw each figure** (the image itself, not a description).
- **Exam list re-check**: for every deployed release the SME checks the MIT list page and records "checked on <date>, source" in the go/no-go report. The date goes into `manifest.json` (`listCheckedOn`) and About. If a start date for the 2024 list is published, an update shows a one-time notice on Today.

## 9. Attribution and disclaimer (About)
**EN**
> Via Libera is a free study aid. It is not affiliated with, or approved by, the Ministero delle Infrastrutture e dei Trasporti or any driving school.
> The statements and figures come from the ministry's question list for licences A and B (edition of 26 September 2021), taken from the open project Ed0ardo/QuizPatenteB (MIT licence). Statements not found in that list are left out.
> English meanings, explanations ("Why"), notes and word help were written for this app with AI assistance and checked on samples. They can contain mistakes. The Codice della Strada and the ministry's list are the only authority.
> A new list was published in 2024. When we last checked ({date}) it was not yet in use. Ask your driving school which list your exam uses.
> The number of statements per topic in a mock follows the ministry's summary table ({quota source}).
> Every number the app shows (errors, hours, dates) is an estimate. The app was checked on simulated learners only.
> Passing mocks here does not guarantee passing the exam. Found a mistake, or own content shown here and want it removed? Open an issue on GitHub.

**IT**
> Via Libera è uno strumento di studio gratuito. Non è collegato al Ministero delle Infrastrutture e dei Trasporti né a un'autoscuola, e non è approvato da loro.
> Le domande e le figure vengono dal listato ministeriale per le patenti A e B (edizione del 26 settembre 2021), ripreso dal progetto aperto Ed0ardo/QuizPatenteB (licenza MIT). Le domande non trovate in quel listato sono escluse.
> Le spiegazioni ("Perché"), le note, l'aiuto sulle parole e le traduzioni in inglese sono state scritte per questa app con l'aiuto dell'intelligenza artificiale e controllate a campione. Possono contenere errori. Fanno fede solo il Codice della Strada e il listato ministeriale.
> Nel 2024 è stato pubblicato un nuovo listato. All'ultimo controllo ({date}) non era ancora in uso. Chiedi alla tua autoscuola quale listato vale per il tuo esame.
> Il numero di domande per argomento nelle simulazioni segue la scheda di sintesi del ministero ({quota source}).
> Tutti i numeri mostrati dall'app (errori, ore, date) sono stime. L'app è stata verificata solo su studenti simulati.
> Superare le simulazioni qui non garantisce di superare l'esame. Hai trovato un errore, o vuoi far rimuovere un contenuto di tua proprietà? Apri una segnalazione su GitHub.

`{date}` is `listCheckedOn` from `manifest.json`. About shows no statement count, so the text cannot go stale.

The MIT licence text of QuizPatenteB ships in `content/` and is linked from About.

Privacy page, one added line: "The Windows app asks GitHub once a day if there is an update. It sends no study data." / "L'app per Windows chiede a GitHub una volta al giorno se c'è un aggiornamento. Non invia dati di studio."
