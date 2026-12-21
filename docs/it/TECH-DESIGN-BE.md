[English](../TECH-DESIGN-BE.md) · **Italiano**

# Progetto tecnico: back end (modello, store, contenuti, CI)

Responsabile: ingegnere back-end. Copre `src/model`, `src/store`, `tools/`, `.github/workflows`. Le decisioni citate come D-nn sono in `DECISIONS.md`.

## 1. Regole di base
- `src/model` è TS puro: niente DOM, niente Dexie, niente `Date.now()`, niente `Math.random()`. Ogni punto di ingresso riceve `clock: {now: number; tzOffsetMin: number}` e `rng: () => number` (con seed nei test e nel simulatore). `dayOf(ts, clock)` è l'unica funzione sulle date. Il tempo trascorso non scende mai sotto 0, quindi un orologio del dispositivo spostato all'indietro non può dare un intervallo negativo.
- Il modello restituisce codici e numeri, mai frasi. Esempio: `{reason: "share", chapter: 13, rank: 1}`. La UI li trasforma in testo tramite `t()`.
- Il log delle risposte è l'unica fonte di verità. `replay(B, priors, events, clock)`, con gli eventi ordinati per (ts, sid, seq), è l'unica definizione dello stato del motore. Lo stato live si aggiorna una risposta alla volta e deve coincidere con un replay (property test). `itemState` è una cache.
- I progressi sono indicizzati per `qid`. Un evento con un `qid` sconosciuto o una modalità sconosciuta viene conservato e ignorato.

## 2. Tipi condivisi (`src/model/types.ts`)
```ts
type Qid = string;                       // 10 hex chars
type Row = [ch: number, text: string, ans: 0|1, fig: number, sub: number, qid: Qid];
type Mode = "c"|"d"|"p"|"w"|"g"|"f"|"x"|"r"|"s";   // "c" = knowledge check (new). Old codes v, k, t, sd are not written.
interface Ev { sid: string; seq: number; qid: Qid; ok: 0|1; ms: number; changed: 0|1|2; mode: Mode; ts: number; dk?: 1 }  // dk = "Non lo so"
// Session {id, day, mode, activeMs, n, testId?, startedAt?, deadline?, abandoned?}
// Test {id, date, errors, secs?, aided?, order?}
interface Gauss { mu: number; v: number }
interface Clock { now: number; tzOffsetMin: number }
```

## 3. Port della v0.1 (`src/model/legacy/` più moduli condivisi)
Portato uno a uno da `patente-web.html`. Congelato dopo la v0.1: è il riferimento di parità e la base che il nuovo motore deve superare.

| Modulo | Funzioni |
|---|---|
| `bank.ts` | `indexBank(raw): Bank`, `subKey(c, s)` |
| `marks.ts` | `markSplit(text, lang)`, `markUnits(text)`, `readingCause(row, B)` |
| `draw.ts` | `examDraw(B, rng)`, `pickFrom`, `siblings`, `smartDraw(B, m, ci, n, rng)` |
| `legacy/rates.ts` | `chapterRates(B, ev, now)`, `passChance(B, pc)`, `theilSen(pts)` |
| `legacy/mistakes.ts` | `buildMistakes(B, ev, cards, prefs, now)` (`LADDER` = 1/3/7/14/30 giorni resta qui; `cards` viene passato solo dal test di parità) |
| `legacy/model.ts` | `buildModel(B, ev, sessions, cards, tests, prefs, now): LegacyModel` |
| `legacy/plan.ts` | `todayPlan(B, m, rng)`, `dayState`, `revisionSuggestions(B, m)`, `timeLeft(B, m)` |
| `milestones.ts` | `milestones(B, input): Mile[]`, `currentMile(miles)` |

- `flatten` e l'outbox spariscono: lo store scrive subito ogni risposta.
- `examDraw`: 30 quesiti secondo la tabella delle quote, come nella scheda d'esame; in un capitolo con quota 2 i due quesiti vengono da sottoargomenti diversi e da figure diverse (D-32).
- Gate: tutti i controlli di `modeltest.js` e `guidecheck.js`, riscritti in Vitest. La PR del port associa ogni vecchio nome di controllo al suo caso; il Tester riporta il conteggio.
- **Parità golden** (D-36): `tools/golden.mjs` esegue il codice originale della pagina in un `vm` di Node (con `Math.random` e `Date.now` sostituiti da stub) su 20 storici sintetici del simulatore e scrive input e output (id dei blocchi, modalità, dimensioni, E, tappa) in `tests/model/golden/`. Nel repo non entrano né il codice sorgente originale né dati personali. La CI confronta il port con questi file; le estrazioni casuali si confrontano come insiemi, nel rispetto delle quote; i blocchi deterministici in modo esatto.
- L'esecuzione sullo storico del proprietario resta locale (`PARITY_DB=<path>`); il Tester registra l'hash del suo output.

## 4. Nuovo motore (v0.2)

### 4.1 `ability.ts`: IRT bayesiano con shrinkage gerarchico
```ts
interface Ability { g: Gauss; ch: Gauss[]; sub: Record<string, Gauss>; read: Gauss; day: string }
initAbility(B): Ability
pCorrect(a: Ability, it: ItemView): number                     // posterior mean, clamped to [0.02, 0.98]
update(a: Ability, item: Gauss, it: ItemView, ev: Ev): { a: Ability; item: Gauss }
decay(a: Ability, days: number): Ability
sampleTheta(a: Ability, rng): Ability                          // for Thompson sampling
replay(B, priors, evs: Ev[], clock): { a: Ability; items: Map<Qid, ItemState> }
```
- L'abilità è una somma di scostamenti: `θ = g + ch[c] + sub[c:s]`. `ch` e `sub` hanno prior gaussiane a media zero (sd 0,7 e 0,5). `g` ha sd 1,0 e una media `g.mu` che porta il livello di base: parte dal valore che dà a un nuovo allievo una P(errore) media di 0,2, e SME e BE la ricalibrano alla v0.2 a partire dalla persona "principiante" del simulatore (D-19).
- `logit P = θ − b_i + trap_i · read`. `trap_i` vale 1 quando `markSplit` trova una parola di negazione, assoluta o limitativa. `read` è l'abilità di lettura; una risposta cambiata da giusta a sbagliata (`changed = 1`) conta doppio per questa abilità.
- Aggiornamento: un passo di Kalman esteso per ogni risposta sulle gaussiane diagonali; si muovono sia le medie sia le varianze.
- Difficoltà del quesito: `b_i = b0_i + δ_i`, con `δ_i ~ N(0, 0.25)` aggiornato nello stesso passo. `δ` viene rilasciato solo se l'ablazione della v0.2 mostra un guadagno (D-22).
- `decay` allarga le varianze per ogni giorno di inattività (con tetto alla prior).
- Le risposte di ripasso (`r`, `s`) aggiornano FSRS e `δ_i`, non θ.
- **"Non lo so"** (`dk`) aggiorna θ come "non lo sa" e non conta mai come svista di lettura. Non è uno sbaglio: il quesito entra nel ripasso con l'etichetta "new to you" ("nuova per te") (D-06).

### 4.2 Prior di difficoltà (`content/priors.json`)
```ts
interface Priors { version: number; items: Record<Qid, [b0: number, trap: 0|1]> }
```
- Formula, caratteristiche e pesi sono in `EXAM-AND-CONTENT.md` sezione 6, che è l'unica specifica. `b0` è centrato su 0 e limitato a ±1,5.
- Fonte delle valutazioni: `content-src/sme-ratings.json`, `{"c:s": {r, why}}`, 656 voci, `r` da 1 a 5, di proprietà dello SME.
- `trap` vale 1 per le classi neg, abs e lim.

### 4.3 `fsrs.ts`
```ts
interface Mem { s: number; d: number; last: number; due: number; reps: number; lapses: number }
grade(ev: Ev, pace: Pace): 1|2|3                // wrong = Again; right but changed or slow = Hard; right = Good
review(m: Mem | null, g: 1|2|3, clock, p: FsrsParams): Mem
retrievability(m: Mem, clock): number
refit(reviews: ReviewLog[], p: FsrsParams): FsrsParams
```
- Scheduler: `ts-fsrs` (MIT, versione fissata) dietro questo wrapper, pesi predefiniti, ritenzione obiettivo 0,9. Resta solo se aggiunge meno di 15 KB gzip; altrimenti le due formule vengono portate insieme ai suoi vettori di test.
- "Lento" confronta il tempo per carattere con la mediana dell'allievo, e non si usa mai nelle prime 100 risposte dell'allievo.
- Tracciati: ogni quesito sbagliato almeno una volta (più i quesiti con l'etichetta "nuova per te"). Il tracciamento è per quesito; `decay` copre i sottoargomenti.
- Un quesito si chiude con stabilità ≥ 21 giorni e risposte giuste in 3 giorni diversi, oppure 2 risposte giuste più 1 risposta giusta su un quesito gemello con risposta opposta.
- `refit` è spento nella v1 a meno che l'ablazione non mostri un guadagno di log-loss per la persona "dimentica in fretta". Se viene rilasciato, gira dentro `replay` a conteggi fissi di eventi (300, poi ogni 100), così lo stato resta una funzione pura del log.
- Il richiamo del quesito si combina con l'abilità. La formula si sceglie sul simulatore tra `R + (1 − R)·σ(θ − b)` e `max(σ(θ − b), 0.5 + 0.5·R)`; decide il gate sui quesiti tracciati in TEST-PLAN sezione 5.

### 4.4 `expected.ts`
```ts
chapterPWrong(B, a, items, clock): number[]     // mean over ALL bank items of each chapter
expectedErrors(pw: number[], quota: number[]): number            // E = Σ quota_c · pw_c
errorDist(pw, quota): number[]                  // Poisson-binomial over 30 draws
passChance(pw, quota, max = 3): number
expected(B, a, items, clock, rng, n = 200): { mid: number; lo: number; hi: number }   // 10th–90th percentile over sampled θ
```
- Le 30 estrazioni seguono esattamente le quote. Il `passChance` legacy, con i suoi 5 quesiti extra pesati per dimensione, resta solo in `legacy/`.
- In E e nella probabilità di superamento, P(corretta) ha un minimo di 0,5: all'esame di teoria il candidato deve rispondere comunque, e una risposta data a caso è giusta una volta su due.
- La UI mostra un intervallo ogni volta che `hi − lo > 2` (D-04). `expected` si calcola solo per Risultato, Oggi e Progressi.

### 4.5 `select.ts`
```ts
score(c: Candidate, ctx): number
buildPlan(B, st: EngineState, prefs, clock, rng, available?: (q: Qid) => boolean): Plan
nextCheckItem(B, a, asked: Qid[], rng, available?): Qid
type Reason = "share" | "due" | "explore" | "contrast" | "mock" | "rules" | "check";   // closed list
interface Block { id: string; mode: Mode; items: Qid[]; minutes: number; reason: Reason; chapter?: number; rank?: number; exam?: true }
```
- Punteggio = calo atteso di E per minuto:
  `quota_c × share_sub × P(wrong) × gain(p) / seconds_i + β · sd(θ_sub)`.
  - `gain(p)` ha il massimo a P(corretta) ≈ 0,7 e scala con il ritmo di apprendimento stimato dell'allievo.
  - Un ripasso in scadenza vale `quota_c × (1 − R) / n_c / seconds_i`.
  - `seconds_i` deriva dal tempo mediano dell'allievo, corretto per figura e lunghezza.
- La `reason` del blocco è il termine più grande del suo punteggio (`share`, `due`, `explore`, `contrast`); `rank` è la posizione del capitolo per quota di E.
- Thompson sampling: un'estrazione `sampleTheta` per blocco; i punteggi usano quell'estrazione.
- Limiti: 10 quesiti per blocco; ripassi ≤ 40% degli slot; quesiti nuovi da al massimo 2 sottoargomenti (quando un sottoargomento si esaurisce il blocco si completa con lo stesso capitolo); un quesito `siblings` vero per ogni falso (fino al 20% del blocco); nessuna figura due volte nello stesso blocco; nessun qid ripetuto entro 3 giorni se non è in scadenza.
- I blocchi di simulazione d'esame usano `examDraw`. Intervallo tra le simulazioni: 7 giorni fino a M2, 3 dopo M2, 2 da M4.
- I blocchi `rules` vengono da `revisionSuggestions`. Un blocco `check` ("Finish the check") è il passo 1 finché il test iniziale è parziale.
- `nextCheckItem` (60 quesiti): prima uno per capitolo in ordine di quota, poi il sottoargomento con il `quota × variance` più grande, e il quesito con `b` più vicino a θ.
- **Il piano del giorno si costruisce una volta sola** e si salva in `kv.plan` con il suo giorno e il suo seed (hash del giorno e del numero di eventi al momento della costruzione). Si ricostruisce solo con un nuovo giorno, un passo completato, un cambio di minuti o di data, o un ripristino (D-21). Le risposte del test iniziale contano per il primo giorno.

### 4.6 `goals.ts`
```ts
learningCurve(series: [answers: number, E: number][]): Curve     // E(n) = floor + (E0 − floor)·exp(−n/N0)
hoursNeeded(st, curve, targetE = 1.8): { lo: number; mid: number; hi: number; firstGuess: boolean }
planGoal(st, prefs, clock): GoalStatus
dailyTarget(dayMinutes: number[], budget: number, secs: number): { answers: number; minutes: number }
type GoalStatus =
  | { kind: "noDate"; lo: string; hi: string }
  | { kind: "onTrack"; date: string }
  | { kind: "unreachable"; date: string; planned: number; effective: number; addMinutes?: number; moveTo: string }
  | { kind: "past"; date: string }
```
- `targetE` è una costante: l'asticella non si sposta mai. "Pronto" e "Prenota l'esame" sono definiti in D-05.
- `N0` è un valore predefinito preso dal simulatore finché non ci sono 5 giorni di studio (`firstGuess: true`: la UI mostra l'intervallo ampio e nessuna data singola), poi si stima con `theilSen` su log(E − floor).
- **Minuti effettivi** (D-09): quando ci sono 5 giorni di studio, il minore tra l'impostazione e la media giornaliera misurata negli ultimi 14 giorni di calendario (i giorni saltati contano 0). `planGoal` valuta la raggiungibilità sui minuti effettivi e restituisce entrambi i numeri.
- `unreachable` quando le ore `hi` non stanno in giorni rimasti × minuti effettivi. `addMinutes` è arrotondato per eccesso a 5 e omesso quando il nuovo totale supererebbe 120. `moveTo` è sempre presente. Quindi le opzioni sono una o due, mai zero.
- `prefs.goalKeptAt` registra "Mantieni il mio piano"; lo stato resta `unreachable`.
- `dailyTarget`: il 20° percentile degli ultimi 14 giorni attivi, mai sopra il budget (0,8 × budget prima dei 5 giorni).

### 4.7 `milestones.ts`
Id `M0`–`M5`; i nomi sono chiavi i18n. E e i tassi per capitolo vengono da `expected.ts`. Soglie (D-20):
- `M0` Test iniziale: il test è finito, oppure interrotto prima con almeno 25 risposte.
- `M1` Parole trappola: la regola portata dalla v0.1.
- `M2` Tutti gli argomenti: 7% per i cinque capitoli con quota 2, 10% altrove.
- `M3`, `M4`: come nel port.
- `M5` Prenota l'esame: E ≤ 1,8, `hi` ≤ 3,0, e le ultime 3 simulazioni, in 3 giorni diversi, ciascuna con al massimo 2 errori.

### 4.8 `view.ts`: cosa legge la UI
Selettori tipizzati sullo stato del motore, concordati con il FE prima della v0.3: `resultView`, `todayView`, `debriefNext`, `mistakesView`, `progressView`, `hasWhy(qid, lang)`. La UI non chiama mai `replay` né `buildPlan`.

## 5. Store (`src/store`, Dexie)
| Tabella | Chiave e indici | Riga |
|---|---|---|
| `events` | `++id, &[sid+seq], qid, ts, day` | `Ev` + `day` |
| `sessions` | `&id, day` | `Session` + `done` |
| `tests` | `&id, date` | `Test` |
| `prefs` | `&key` | `{ key, value, ts }` |
| `words` | `&word` | `{ word, n, q, d, own, ts }` |
| `itemState` | `&qid, due` | `{ qid, delta: Gauss, mem }` (cache) |
| `kv` | `&key` | `schema, engine, ability, plan, checkState, liveSession, lastBackupAt, persist, bank` |

Nessuna tabella `cards` e nessun `deviceId` (D-22, D-24).

### Contratto con la UI (D-21)
```ts
openStore(): Promise<Engine>
engine.getState(): Snapshot            // immutable; { version, events, sessions, tests, prefs, words, ability, items, plan, checkState }
engine.subscribe(cb: () => void): () => void
engine.answer(ev: Ev): void            // sync swap of the snapshot, then one Dexie transaction
engine.amendLastCheckAnswer(ev: Ev)    // the check's "Change my last answer", live check session only
inspectBackup(file: unknown): BackupInfo    // answers, last date, new sessions, problems; no writes
importBackup(file: unknown): Promise<ImportReport>   // merge only
exportBackup(): Promise<BackupV1>
resetAll(): Promise<void>              // Dexie and the localStorage mirrors
```
- `openStore()` carica tutto in memoria una volta. `answer` applica un passo di `update()` all'abilità in cache, sostituisce lo snapshot, poi scrive una transazione (evento, sessione, `itemState`, `kv.ability`). Una scrittura fallita riporta indietro lo snapshot e solleva un errore dello store.
- Replay completo solo dopo un cambio del motore o della banca dati, o dopo un'importazione.
- **Un solo scrittore**: all'avvio si prende un Web Lock. Una seconda finestra riceve lo stato "locked" e non scrive nulla. Su `versionchange` la vecchia scheda chiude il database e segnala "ricaricamento necessario".
- `checkState` vale `none`, `partial` o `done`.
- `navigator.storage.persist()` viene chiamato dal FE (`platform/`), una volta, quando si mostra il Risultato; la risposta si salva in `kv.persist`.

### Migrazioni (`src/store/migrate.ts`)
- `db.version(n).stores(...).upgrade(tx => ...)`. Solo additive dal primo tag rilasciato (v0.5.0); prima di allora lo schema può essere azzerato.
- Un cambio di `kv.engine` o della versione della banca dati (hash del manifest di `quiz.json` più `priors.json`) svuota `itemState` e `kv.ability`, poi esegue `replay`.
- Ogni versione di schema rilasciata ha un database di fixture in `tests/store/fixtures/`; ogni percorso di aggiornamento è testato con `fake-indexeddb`, compresi un aggiornamento bloccato e un database più recente dell'app.

## 6. Backup (`src/store/backup.ts`)
```json
{ "format": "via-libera-backup", "version": 1, "app": "0.2.0", "exportedAt": 0, "bank": "ab-2021",
  "sessions": [], "events": [["sid", 0, "qid", 1, 4200, 0, "p", 1766000000000, 0]],
  "tests": [], "prefs": { "minutes": { "v": 30, "ts": 0 } }, "words": {} }
```
- Tupla dell'evento: `[sid, seq, qid, ok, ms, changed, mode, ts, dk]` (9 campi). `day` sta sulla sessione.
- Nessun dato derivato, nessun id del dispositivo, nessuna card. `migrateBackup(file)` è una catena di passi puri v(n) → v(n+1).
- **Errori a livello di file** (non è JSON, formato sbagliato, file troncato, `version` più recente) fanno rifiutare l'intero file; non si scrive nulla.
- **Errori a livello di sessione**: una sessione con un evento non valido viene saltata e contata; il report lo dice in parole semplici.
- Regole di unione, copiate da `server.py`:
  - **`append_log`**: un id di sessione già presente nello store viene saltato per intero, quindi importare due volte non cambia nulla. Un'eccezione: se la copia in arrivo ha più risposte (un crash ha troncato quella locale), sostituisce quella sessione.
  - **Validazione**: `qid` 1–40 caratteri, `ok` 0/1, `ms` ≥ 0, `changed` 0/1/2, `dk` 0/1, `mode` nella lista `Mode` oppure conservato come sconosciuto, `ts` > 0, `day` della sessione una data reale.
  - **`merge_prefs`**: chiave per chiave. Un valore di tipo mappa (`hidden`, `revised`, `whyFlag`, `noteHide`) si unisce chiave per chiave; `null` rimuove; qualsiasi altro valore sostituisce. Una chiave si applica solo quando il suo `ts` è più recente.
  - **`tests`, `words`**: upsert per id; vince il `ts` più recente.
- Non esiste una modalità "sostituisci": Reset seguito da Ripristino copre quel caso.
- Dopo l'importazione le cache si ricostruiscono con `replay`, poi si ricostruisce il piano.
- Un backup golden con un evento `dk` è in `tests/store/fixtures/` dalla v0.1.

### `db.json` legacy
`tools/legacy-to-backup.mjs` (Node, non nell'app) trasforma il `db.json` del proprietario in un normale file di backup. Si usa solo per l'esecuzione locale sullo storico del proprietario.

## 7. Pipeline dei contenuti
`npm run content:build -- --src ../patente-src/bank` scrive `content/`, che viene committato. `npm run content:check` valida i file committati e non ha bisogno della cartella sorgente (lo esegue la CI). Copiare e calcolare gli hash di `content/` in `dist/content/` è un passo della build Vite che legge solo `content/`.
1. **Banca dati**: legge `quiz.json`; scarta le 146 righe non riconducibili al listato ministeriale 2021; elimina i duplicati secondo `content-src/dedupe.json` (qid → `chapter:subtopic` tenuto, scelto dallo SME). Fallisce con un qid duplicato non elencato o con testo o risposta diversi, una risposta non valida, una figura mancante, un numero di capitoli diverso da 25, una somma delle quote diversa da 30, o un numero di righe diverso da 6.984 (3.504 vere).
2. **Output**: `quiz.json`, `img/` (senza perdita), `manifest.json` (versione della banca dati, i tre conteggi, `listCheckedOn`, i pacchetti richiesti da ogni tappa, sha256 per file).
3. **Pacchetti lingua**: `lang/en/{meaning,why,gloss,topics}.json` dalla banca dati e da `content-src/`; `lang/it/{why,notes,traps}.json` e `lang/en/notes.json` da `content-src/` (verificati dallo SME). `bank/notes.json` non viene mai letto. `meaning`, `why.en` e `why.it` devono coprire il 100% dei 6.984 id e nessun altro id; `gloss` è esente. Un pacchetto non ancora richiesto dal manifest viene saltato.
4. **Prior**: caratteristiche più `content-src/sme-ratings.json` → `priors.json`. Fallisce se un sottoargomento non ha valutazione.
5. **Controllo di polarità**: segnala ogni Perché la cui formulazione contraddice la chiave di risposta, per la revisione dello SME.
6. **Protezione della privacy**: non legge mai `deck.psv`, `progress.json` né `data/`. Il job `check` scansiona l'intero albero del repo e fallisce su "SIDA", "Revenge" o "Past mock" fuori da `docs/`.
7. Chiavi ordinate: lo stesso input dà un output identico byte per byte.

## 8. Allievi simulati (`tools/simulate`)
```ts
simulate(opts: { seed: number; persona: Persona; days: number; minutes: number; policy: "legacy" | "engine" }): { events: Ev[]; tests: Test[]; truth: Truth }
```
- Verità: θ* gerarchico; quesito `b* = b0 + N(0, 0.5)`, quindi le prior rilasciate sono imperfette; un tasso di errori di lettura; risposte tirate a indovinare sui quesiti vero/falso; un guadagno per ogni esposizione; oblio a legge di potenza (non la curva FSRS); giorni saltati; tempi di risposta lognormali. Il test iniziale conta per il primo giorno.
- Personas, numero di allievi, metriche, limiti e dove girano: **`TEST-PLAN.md` sezione 5** è l'unica definizione. Il Tester è responsabile di `tests/calibration/personas.ts` e dei seed tenuti da parte (non usati per la messa a punto).
- La v0.2 consegna una tabella di ablazione (motore completo, poi ogni parte spenta: δ del quesito, refit FSRS, Thompson sampling, abilità di lettura, decadimento per inattività). Una parte senza guadagno oltre il rumore del seed viene spenta per la v1.
- Benchmark Vitest su una fixture da 20.000 eventi: `replay`, `buildPlan`, un `update`, `expected` (budget in PRD sezione 5).

## 9. CI (`.github/workflows`)
| File | Trigger | Concorrenza | Job |
|---|---|---|---|
| `pr.yml` | `pull_request` (tutte) | `pr-${{ github.ref }}`, annulla le precedenti | `changes` (filtro sui percorsi) → `check` su ubuntu quando cambiano percorsi di codice: `npm ci` (setup-node 22, cache npm), typecheck, lint, progetti Vitest `model` e `store` e benchmark, `content:check`, `vite build`, controllo dimensioni; `calibration-quick` (40 allievi, solo report) quando cambiano `src/model/**`, `content/priors.json` o `tools/simulate/**` → `gate` (gira sempre; passa subito con modifiche solo alla documentazione) |
| `main.yml` | `push` su `main`, percorsi di codice | per ref, annulla le precedenti | `check` → `build` → controllo dimensioni → caricamento del sito come artifact. Nessun deploy. |
| `release.yml` | `push` di tag `v*.*.*` | `release-${{ github.ref }}`, nessun annullamento | `verify` → `smoke` → `windows` → `windows-smoke` → `publish` → `pages` |
| `e2e-manual.yml` | `workflow_dispatch` | per ref | tutti i percorsi Playwright, controlli di layout, l'esecuzione del gate; report come artifact |
| `update-proof.yml` | `workflow_dispatch` | per ref | prova di aggiornamento su Windows (D-08) |

- Percorsi di codice: `src/**`, `content/**`, `tools/**`, `tests/**`, `package*.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.*`, `index.html`, `public/**`, `src-tauri/**`, i file dei workflow.
- `gate` è lo stato obbligatorio nella protezione del branch.
- Permessi predefiniti `contents: read`; solo `release.yml` ha la scrittura (contents, pages). Le action di terze parti sono fissate per SHA del commit.
- Il Chromium di Playwright è in cache sotto `~/.cache/ms-playwright`, con chiave la versione di Playwright.

### `release.yml`
1. `verify` (ubuntu): i controlli; tag = versione di `package.json` = versione di `tauri.conf.json`; l'esecuzione completa del gate di TEST-PLAN sezione 5, con la tabella del gate scritta nel riepilogo del job.
2. `smoke` (ubuntu): Playwright, solo Chromium, percorsi 1, 3 e 5 contro `vite preview`.
3. `windows` (windows-latest): cache Rust, poi `tauri-apps/tauri-action` con `--bundles nsis` e `releaseDraft: true`. Carica il `.exe` di installazione, il suo `.sig` e `latest.json`. Controllo della dimensione dell'installer (15 MB).
4. `windows-smoke` (windows-latest): installazione silenziosa (`setup.exe /S`); verifica che i file siano sotto `%LOCALAPPDATA%`, nulla in HKLM o Program Files, manifest dell'installer `asInvoker`; avvia l'app con `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`; Playwright `connectOverCDP`; percorso 1 (breve), percorso 3 e un blocco di esercitazione con il traffico in uscita bloccato.
5. `publish` (ubuntu): richiede `windows-smoke`; verifica che i tre asset esistano, poi pubblica la bozza. I tag con `-rc.N` sono marcati come pre-release, così l'endpoint dell'updater (`releases/latest/download/latest.json`) non li offre mai.
6. `pages` (ubuntu): pubblica la build web su GitHub Pages per i tag dalla v0.5.0 che non sono `-rc`. È l'unico deploy.

### `update-proof.yml`
Compila la versione del tag e una seconda build con versione +0.0.1 il cui endpoint dell'updater viene da una variabile di build ed è servito da una cartella locale. Installa la prima, inserisce 50 risposte, applica l'aggiornamento e verifica la versione, le 50 risposte e lo stesso E. Si esegue alla v0.6 e alla RC; il log va nel report dei test.

### Chiave dell'updater
- Creata una volta durante la configurazione della CI, sulla macchina del proprietario in WSL (un workflow non può scrivere i secret del repo): `npx tauri signer generate -w ~/.tauri/via-libera.key`, con una password casuale.
- `gh secret set TAURI_SIGNING_PRIVATE_KEY` e `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. La chiave pubblica è committata in `src-tauri/tauri.conf.json`.
- Chiave e password vengono copiate nella cartella di handoff locale del proprietario prima del primo tag di release. Una chiave persa significa che le app installate non possono più aggiornarsi.
- `*.key` è in `.gitignore`. Il job `check` fallisce se un file dell'albero contiene un'intestazione di chiave segreta minisign.
- I secret arrivano solo a `release.yml` e `update-proof.yml`; le PR dai fork non li vedono mai.

### Regole di release
- L'origine web, il percorso base (`/via-libera/`) e il nome del database Dexie sono congelati dal primo tag rilasciato (v0.5.0); l'origine Tauri e il bundle identifier dalla 0.6.0. Uno spostamento richiede una release sul vecchio indirizzo che chieda prima di fare un backup (D-25).
