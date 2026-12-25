# w9 P-CONTENT: SME content fixes, rule display names, release record (25/12/2026)

Branch `w9/content` from `origin/main` 0aa7cda. Owner SME with BE (build). Acceptance: SME veto, Tester (content
checks). Items from `docs/test-reports/v0.9-rc-triage.md` (D-80): M-08 (data), M-12, M-15, M-16, m-31, m-32.
Shared docs (`DECISIONS.md` EN and IT, `RELEASE-NOTES.md`, `UI-SPEC.md`) are written by the integrator from the
drafts below.

## 1. What changed

| Item | Files | Change |
|---|---|---|
| M-08 | `content/lang/it/rules.json`, `content/lang/en/rules.json` (new), `tools/build-content.mjs` | A display name per `chapter:sub` key for all 656 rules. 613 named, 43 `null` (the chapter 13 "Figura NNN" labels: the topic name is used). 58 Italian names differ from the key text: accents restored in 36 names (for example "velocità", "idoneità", "responsabilità"), typos fixed ("Attenzion", "Fischeitto", "Delinatore", "Aquaplanning", "10metri"), capitals ("AM", "A1", "BE", "SOS", "UE", "Sant'Andrea"), a few fixed sign names ("Lavori in corso", "Intersezione a T"), and one wrong key ("Addetti polizia postale" is "polizia stradale" in every statement). An English gloss for each named rule. `quiz.json` sub strings are unchanged (they are keys). |
| M-15 | `content/lang/en/why.json` (bank) | `0353210082` rewritten. |
| M-16 | `content/lang/en/gloss.json` (bank) | `salvagente`. |
| m-31 | `content/lang/en/why.json`, `meaning.json`, `gloss.json` (bank); `content/lang/it/why.json`, `content/lang/en/notes.json`, `content/lang/it/notes.json` (in place) | The SME audit fixes, listed row by row in section 3. |
| M-12, m-32 | `docs/test-reports/wave-5-po.md` | The v0.6.3 section, the release procedure (the live smoke runs the tag's specs from a worktree at the tag), the Still owed list with D-65 "Later (BE)". |
| tests | `tests/model/rules.test.ts` (new) | The shipped rules files, the SME fixes, and the build-content checks on a synthetic bank. |

`content/manifest.json` and `content/SOURCES.md` are build output and changed with the rebuild (two new rows in
SOURCES, new hashes and the `rules` / `ruleNames` counts in the manifest). On main the manifest hash for
`lang/en/why.json` was stale (the earlier why fixes were made in the repo without a rebuild); the rebuild fixes it.

### `rules.json` format (contract for P-ENGINE `ruleName()`)

```json
{ "version": 1, "lang": "it", "note": "...", "names": { "0:0": "Carreggiata doppio senso", "13:0": null } }
{ "version": 1, "lang": "en", "note": "...", "names": { "0:0": "Two-way carriageway", "13:0": null } }
```

- Keys are exactly the `chapter:sub` keys of `quiz.json` (every sub of every chapter), in chapter then sub order.
- `null`, in both files at the same keys: no own name; show the chapter name (today's fallback in `ruleName()`).
- The EN value is a gloss only. The EN interface shows `"<EN gloss> (<IT name>)"`, as `topicName()` does for
  chapters. The IT interface shows the IT name. When a file is missing (an old cache), today's sub string is used.
- Suggested reader (P-ENGINE owns `api.ts`): load `content/lang/<lang>/rules.json` with the pack, then
  `name = it[key] === null ? null : lang === 'en' && en[key] ? `${en[key]} (${it[key]})` : it[key]`. Load the IT
  file in EN too, because the EN display needs the IT name. Engine keys, priors and events keep the sub index.

### Build checks (`tools/build-content.mjs`)

Both files must exist and parse with `version: 1` and the right `lang`; every key exists and no key is extra; values
are trimmed non-empty strings or `null`; `null` exactly at the "Figura NNN" labels, and no name is a figure number;
no two rules in one chapter share a name; no Italian name holds the accent-less form of an accented word used in the
names or the glossary; the EN gloss has no accented letters. The files are then written back in key order.
The PO-facing list of this is in SOURCES.md and the manifest counts. `vite.content.ts` (not this package) is not
changed; the build-content checks run when the content is rebuilt, and `tests/model/rules.test.ts` runs them in CI.

## 2. SME review (content veto)

The SME wrote and checked every new string: the 656 rule entries (both languages), the 9 EN why rows, the 41 EN
meaning rows, the 8 glossary words, the IT why row and the two notes rules. Rule names were checked against the
statements filed under each key (for example 7:57 "Auto seguito" is the car-carrying train station, 8:5 "Passaggio
veicoli" the pass-this-side sign on works vehicles, 10:4 "Limiti velocità età" the limits for new drivers). No
answer key is changed and no explanation contradicts its answer (`why-polarity.test.ts` passes).

SME decisions beyond the audit list (recorded in D-84):
- **Delineators**: the audit named why `0ef11374e6`. The same wrong term ("supplementary", which is the EN name of
  the *pannelli integrativi*) was in all six delineator rows, why and meaning. All six are fixed to "complementary
  signs", so the six read alike and match notes rule 27.
- **Glossary**: `disimpegnano` and `scalzarsi` carried the same wrong sense as `disimpegnare` and `scalzamenti`,
  and are fixed with them.
- **Natural Italian rule names** (stopwords, word order) stay deferred (triage section 4). The names fix accents,
  typos and capitals only, plus the few fixed sign names above.

Open for the integrator or a later pass (not in this package's files): the EN chapter name of chapter 8 in
`content/lang/en/topics.json` is "Additional and roadworks signs"; the SME term is now "complementary signs". A
one-word change ("Complementary and roadworks signs") the integrator or the next content pass can make.

## 3. Row diff against `origin/main` (Tester content check)

EN files were edited in the bank (`~/patente-src/bank`) and rebuilt with `node tools/build-content.mjs --strict`.
Before the edit the bank's `why.json` was synced to the repo's (70 rows had been fixed in the repo only); backups
`*.json.bak-2026-12-25-w9` are next to the bank files. The diff was then checked key by key (script, not committed):

| File | Rows changed | Ids or words |
|---|---|---|
| `lang/en/why.json` | 9 | `0353210082` (M-15); `84f2faa876`, `28618757be`; delineators `0ef11374e6`, `cf44fc7e15`, `3870a6caa8`, `6c5e9b3f18`, `7e32022621`, `5a202954ec` |
| `lang/en/meaning.json` | 41 | the 34 "file parallele" rows ("parallel lines of traffic"); the 6 delineator rows; `e267931d51` |
| `lang/en/gloss.json` | 8 | `salvagente` (M-16); `indifferentemente`, `scalzamenti`, `scalzarsi`, `cesareo`, `inviti`, `disimpegnare`, `disimpegnano` |
| `lang/it/why.json` | 1 | `032830f5b6` |
| `lang/en/notes.json` | rules 27, 38 | 27: "complementary" signs; 38: the traffic-officer case |
| `lang/it/notes.json` | rule 38 | the traffic-officer case |

No other row, key or file in `content/lang/` changed; `quiz.json` is byte-identical.

The texts:
- `0353210082` why: "The bend sign allows nothing. A continuous line may never be crossed, not even to overtake a motorcycle."
- `84f2faa876` why: "The A licence covers every motorcycle, with no limit on engine size or power. So it also covers those over 50 cm3 that go faster than 45 km/h."
- `28618757be` why: "On motor vehicles the load may never stick out lengthwise at the front. Only at the back may it stick out, up to 3/10 of the length of the vehicle."
- Delineator whys: "Delineators are complementary signs ("segnali complementari"). They are not the supplementary panels (pannelli integrativi) placed under a sign." (`5a202954ec`: "It is a complementary sign ("segnale complementare") used in one-way tunnels.")
- `e267931d51` meaning: "At night, when the rear position lights or the hazard warning lights are missing or not working well enough, you must warn others of the stopped vehicle with the portable warning triangle, also in built-up areas"
- `032830f5b6` IT why: "Il segnale vieta il transito a tutti gli autoveicoli e anche ai tricicli a motore. Possono passare i motocicli, i ciclomotori a due ruote e i veicoli senza motore." (the old text called the motor tricycle "not a motor vehicle", which the audit flagged)
- Notes 38, new bullet: EN "They are also allowed whenever **traffic officers** authorise them."; IT "Sono permesse anche quando le autorizzano gli **agenti del traffico**." (statement `aaf8b1f375`, true)
- Gloss: `salvagente` "refuge island (raised; shelters pedestrians and people getting on or off trams and buses) / life belt"; `indifferentemente` "either way, without distinction (it makes no difference which)"; `scalzamenti` "boots coming off the foot (from scalzarsi)"; `cesareo` "Cesareo (part of a place name: San Cesareo, a town)"; `inviti` "requests, urgings (people asking you to do something)"; `disimpegnare` "to clear (a junction): drive through it and leave it".

## 4. Checks

- `npm run typecheck`, `npm run lint`: clean. `node tools/check-i18n.mjs --strict`: 800 keys, 0 errors, 0 warnings.
- `node tools/build-content.mjs --strict`: OK, rules 656 (613 named, 43 chapter name); a second run changes nothing.
- `npm test`: 56 files, 878 passed, 8 skipped, but 2 vitest worker RPC timeouts ("Timeout calling onTaskUpdate")
  while P-ENGINE's gate run had the machine at load 37. No test failed; rerun on a quiet machine before sign-off.
  `tests/model/rules.test.ts` (14) and `content.test.ts` (10) pass alone.
- e2e: **not run**. P-ENGINE's calibration gates (`w9-engine-gate`) were running the whole time, and the gates and the
  e2e runs never share the machine (D-80). The app does not read `rules.json` yet and no UI string changed; owed
  before sign-off: `--grep @smoke` plus `report-why.spec.ts` and `language*.spec.ts` on a local preview. No engine file changed, so the calibration gates were not rerun
for this package (nothing in it reaches the engine; the gate run belongs to P-ENGINE's judged run).

## 5. Backward compatibility

- No stored-format change, no engine change, no new UI string. The app does not read `rules.json` until P-ENGINE's
  `ruleName()` lands; until then the files ship and are unused. Old caches without the files keep today's names.
- Text changes reach learners with the next content load (the precache updates with the release).

## 6. Draft decision entry (for `docs/DECISIONS.md`)

### D-84 w9 content: rule display names, the SME audit fixes and the release record (M-08, M-12, M-15, M-16, m-31, m-32)
- **Issue**: rule labels showed raw key slugs (no accents, typos, Italian only in the EN interface, "Figura 654"). The SME content re-audit of the v0.9 RC found a wrong bend-sign explanation (M-15), a glossary entry that mixes the refuge island and the traffic island (M-16) and thirteen smaller faults (m-31). The live smoke after a release ran main's specs against the released site (M-12), and `wave-5-po.md` had no v0.6.3 section (m-32).
- **Views**: the SME wanted to fix the delineator term in all six rows, not only the one the audit named, so that the six read alike. BE asked that the EN files be edited in the bank and rebuilt, not by hand, with the diff checked row by row. The Tester asked for build checks that keep the rule keys and the accents. The PO asked that the release procedure be written where the v0.6.x releases are recorded.
- **Decision**:
  - **Rule names**: `content/lang/it/rules.json` and `content/lang/en/rules.json` hold one entry per `chapter:sub` key (656). Italian names keep the key text with accents, typos and capitals fixed and a few fixed sign names; one wrong key ("polizia postale") is named as its statements say ("polizia stradale"). The 43 "Figura NNN" labels are `null` and show the topic name. The EN value is a gloss; the EN interface shows it with the Italian name in brackets. `quiz.json` sub strings stay as they are (they are keys). `build-content` checks the keys, the nulls, the accents and the glosses and writes the files back in key order. Natural Italian names stay post-v1.
  - **Content fixes**: the SME wording in `docs/reviews/w9-content.md` section 3. EN files edited in the bank and rebuilt; the bank's `why.json` first synced to the repo; the diff is 9 why, 41 meaning and 8 gloss rows, 1 IT why row and notes rules 27 (EN) and 38 (EN and IT). No answer key changes.
  - **Scope taken by the SME**: all six delineator rows say "complementary signs"; `disimpegnano` and `scalzarsi` are fixed with their headwords.
  - **Release procedure**: after a Pages deploy, the live `@smoke` runs the released tag's specs from a worktree at the tag, after the live bundle carries the tag's version. Written in `docs/test-reports/wave-5-po.md` with the v0.6.3 record and the Still owed list (D-65 "Later (BE)" added).
- **Not changed**: `LIMITS`, the gates, the engine, the answer keys, `quiz.json`.
- **Acceptance**: SME (content veto: every new string), Tester (the row diff, the build checks, `tests/model/rules.test.ts`). Provisional until both accept. P-ENGINE reads the files in `ruleName()` (M-08 engine part).

### D-84 (IT draft, for `docs/it/DECISIONS.md`)

### D-84 Contenuti w9: nomi delle regole, correzioni della revisione SME e registro del rilascio (M-08, M-12, M-15, M-16, m-31, m-32)
- **Problema**: le etichette delle regole mostravano le chiavi grezze (senza accenti, refusi, solo italiano anche nell'interfaccia EN, "Figura 654"). La revisione SME dei contenuti della RC v0.9 ha trovato una spiegazione sbagliata sul segnale di curva (M-15), una voce del glossario che confonde salvagente e isola di traffico (M-16) e tredici difetti minori (m-31). Lo smoke dal vivo dopo un rilascio usava le specifiche di main sul sito pubblicato (M-12), e `wave-5-po.md` non aveva la sezione v0.6.3 (m-32).
- **Pareri**: l'SME ha voluto correggere il termine dei delineatori in tutte e sei le righe, non solo in quella citata dalla revisione, perché le sei si leggano allo stesso modo. BE ha chiesto di modificare i file EN nel bank e ricostruirli, non a mano, controllando la differenza riga per riga. Il Tester ha chiesto controlli nella build che tengano le chiavi delle regole e gli accenti. Il PO ha chiesto di scrivere la procedura di rilascio dove sono registrati i rilasci v0.6.x.
- **Decisione**:
  - **Nomi delle regole**: `content/lang/it/rules.json` e `content/lang/en/rules.json` hanno una voce per ogni chiave `capitolo:sotto-argomento` (656). I nomi italiani tengono il testo della chiave con accenti, refusi e maiuscole corretti e alcuni nomi fissi di segnali; una chiave sbagliata ("polizia postale") prende il nome che dicono i suoi quiz ("polizia stradale"). Le 43 etichette "Figura NNN" sono `null` e mostrano il nome del capitolo. Il valore EN è una traduzione; l'interfaccia EN la mostra con il nome italiano tra parentesi. Le stringhe dei sotto-argomenti in `quiz.json` restano come sono (sono chiavi). `build-content` controlla chiavi, null, accenti e traduzioni e riscrive i file in ordine di chiave. I nomi in italiano naturale restano dopo la v1.
  - **Correzioni dei contenuti**: il testo dell'SME in `docs/reviews/w9-content.md`, sezione 3. File EN modificati nel bank e ricostruiti; il `why.json` del bank prima allineato al repo; la differenza è di 9 righe why, 41 meaning e 8 del glossario, 1 riga why IT e le regole 27 (EN) e 38 (EN e IT) delle note. Nessuna risposta cambia.
  - **Ambito scelto dall'SME**: tutte e sei le righe dei delineatori dicono "complementary signs"; `disimpegnano` e `scalzarsi` sono corretti con le loro voci principali.
  - **Procedura di rilascio**: dopo il deploy di Pages, lo `@smoke` dal vivo usa le specifiche del tag pubblicato, da un worktree sul tag, dopo che il bundle dal vivo riporta la versione del tag. Scritta in `docs/test-reports/wave-5-po.md` con il registro della v0.6.3 e l'elenco "Still owed" (aggiunto "Later (BE)" della D-65).
- **Non cambiato**: `LIMITS`, i gate, il motore, le risposte, `quiz.json`.
- **Accettazione**: SME (veto sui contenuti: ogni nuova stringa), Tester (differenza riga per riga, controlli della build, `tests/model/rules.test.ts`). Provvisoria finché entrambi non accettano. P-ENGINE legge i file in `ruleName()` (parte motore di M-08).

## 7. Release-note lines (for `docs/RELEASE-NOTES.md`)

- Rule names read properly: accents and spelling fixed ("Velocità", "Idoneità alla guida"), and in English each rule
  has an English name with the Italian one in brackets. Rules that only had a figure number show their topic.
  (Shown once the engine package's `ruleName()` lands; drop this line if it does not ship in the same release.)
- Corrected explanations: the bend sign allows nothing and a continuous line is never crossed; the A licence; loads
  that stick out; delineators are complementary signs. "Salvagente" no longer reads as a traffic island, and
  "file parallele" is one term in English, "parallel lines of traffic". The Italian explanation on motor tricycles
  and the no-motor-vehicles sign is corrected. The study notes add that traffic officers can authorise parallel
  lines of traffic.

In italiano:

- I nomi delle regole si leggono bene: accenti e ortografia corretti («Velocità», «Idoneità alla guida»), e in
  inglese ogni regola ha un nome inglese con quello italiano tra parentesi. Le regole che avevano solo un numero di
  figura mostrano il loro argomento. (Visibile quando arriva `ruleName()` del pacchetto motore; togliere la riga se
  non esce nello stesso rilascio.)
- Spiegazioni corrette: il segnale di curva non permette nulla e la striscia continua non si supera mai; la patente
  A; i carichi sporgenti; i delineatori sono segnali complementari. In inglese «salvagente» non si legge più come
  isola di traffico e «file parallele» è un solo termine, «parallel lines of traffic». È corretto il Perché italiano
  sui tricicli a motore e il divieto di transito agli autoveicoli. Le note di studio aggiungono che gli agenti del
  traffico possono autorizzare la marcia per file parallele.

## 8. UI-SPEC lines (for the integrator)

- Rule name (wherever a rule is named: debrief rows, Progress, Stats, same-rule card): IT interface, the IT display
  name; EN interface, "EN gloss (IT name)"; a `null` name shows the topic name, as today.
