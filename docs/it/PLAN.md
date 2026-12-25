[English](../PLAN.md) · **Italiano**

# Nuova app: un coach gratuito e adattivo per la patente B (web + Windows), costruito in autonomia

## Contesto
L'app di studio personale in `abhishekpcnair/Patente` (`patente-web.html` + `server.py`) funziona bene, ma è fatta per una sola persona e ha bisogno di un server. Contiene gli esami passati di quella persona, l'import SIDA e diciture come "Revenge Round".

L'obiettivo è una nuova app gratuita e pubblica che chiunque, anche senza competenze tecniche, di lingua italiana o inglese, possa avviare in un minuto:
1. Scegliere una lingua.
2. Fare una verifica iniziale delle conoscenze.
3. Seguire un piano giornaliero che impara da ogni risposta. Dà più peso agli argomenti deboli, ma mantiene sempre raggiungibile l'obiettivo dell'esame nel tempo disponibile.

Cosa hai deciso:
- **Nuovo repo**: il repo Patente è solo materiale di partenza.
- **Gratuita e pubblica.**
- **Web (installabile) più un installer per Windows.** Solo Windows.
- **I progressi restano sul dispositivo.** Nessun account e nessun server.
- **Qualsiasi stack.**
- **SDLC gestito da un team Fable.** I disaccordi si risolvono tra i ruoli.
- **CI selettiva.**
- **Completamente autonomo, fino al rilascio finale.**

## Regole di autonomia (nessun tuo intervento)
- **Chi decide**: il team decide tutto. In caso di parità decide il PO. L'SME ha diritto di veto sulle regole d'esame e sull'accuratezza dei contenuti. Il Tester ha diritto di veto sui problemi bloccanti per il rilascio.
- **Registri**: ogni disaccordo e ogni decisione vanno in `docs/DECISIONS.md`. Niente viene riportato a te; ricevi un resoconto a ogni milestone e alla fine.
- **Scelte predefinite, così nessun passaggio richiede il tuo account, denaro o una firma:**
  - **Repo**: un repo pubblico `via-libera` sul tuo account GitHub, creato con `gh` in WSL, dove l'accesso è già stato effettuato. I repo pubblici hanno minuti gratuiti di GitHub Actions, runner Windows compresi.
  - **Hosting web**: GitHub Pages dallo stesso repo. Non serve un nuovo account (Cloudflare lo richiederebbe).
  - **Installer Windows**: creato dalla CI e pubblicato su GitHub Releases, non firmato nella v1.
    - Una pagina di Aiuto e la pagina di download spiegano come superare SmartScreen ("Ulteriori informazioni → Esegui comunque").
    - La firma del codice è indicata come miglioramento dopo la v1, perché richiede la tua identità e un pagamento.
  - **Aggiornamenti**: la chiave dell'updater di Tauri viene generata durante la configurazione della CI e salvata come secret del repo, con una copia di riserva nella tua cartella di handoff locale.
  - **Aspetti legali**:
    - About e README riportano l'attribuzione delle fonti (edizione del listato ministeriale, `Ed0ardo/QuizPatenteB` MIT), la frase "non affiliato al Ministero" e una riga per richieste di rimozione e contatti (GitHub issues).
    - Non si chiede un parere legale. Questo è registrato come rischio noto.
  - **Nome**: "Via Libera", a meno che la revisione di PO/UX/SME non trovi un conflitto con una rapida ricerca sul web. In caso di conflitto il team sceglie un altro nome.
- **Beta con utenti reali**: sostituita da un giro di usabilità simulato.
  - 6 agenti Fable nel ruolo di persona (IT ed EN, poche competenze digitali, scarsa conoscenza dell'italiano, chi riprende lo studio, chi usa solo la tastiera) percorrono l'app tramite screenshot di Playwright e segnalano i punti poco chiari.
  - Il team corregge i problemi principali prima della v1.
- **Unico vero blocco**: se GitHub rifiuta la creazione del repo o un push, il lavoro prosegue in locale e il blocco viene riportato nel resoconto finale.
- **Privacy**:
  - I dati degli utenti non lasciano mai il dispositivo.
  - Il `db.json` del laboratorio del proprietario viene solo letto, e soltanto per il test di parità. Non viene mai inserito nel nuovo repo.

## Team e SDLC
Ogni ruolo è un agente Fable separato, con il proprio brief e i documenti come memoria condivisa. Io coordino, eseguo i comandi e tengo aggiornato l'handoff.

| Ruolo | Responsabile di |
|---|---|
| **PO** | `docs/PRD.md`, il backlog e i criteri di accettazione; approva ogni milestone e il rilascio |
| **SME** (istruttore di guida ed esperto d'esame) | Regole e pesi dell'esame, le difficoltà a priori, l'accuratezza dei contenuti (perché, note, trappole, spiegazioni in italiano), audit a campione |
| **UX designer** | `docs/UI-SPEC.md`, flussi, testi, accessibilità |
| **Ingegnere front-end** | `src/ui`, `src/i18n`, PWA, la shell Tauri |
| **Ingegnere back-end** | `src/model` (motore di apprendimento), `src/store` (Dexie, backup, migrazioni), la pipeline dei contenuti, CI e rilascio |
| **Tester** | `docs/TEST-PLAN.md`, progettazione ed esecuzione dei test, il rapporto go/no-go |

**Ogni milestone segue lo stesso ciclo:**
1. **Requisiti**: PO e SME scrivono le storie e i criteri di accettazione.
2. **Design**: la UX prepara schermate e testi; FE e BE scrivono le note tecniche.
3. **Revisione**: tutti e sei i ruoli rivedono in parallelo e scrivono le loro obiezioni.
4. **Accordo**: le obiezioni vengono risolte in DECISIONS, con ogni ruolo che risponde agli altri.
5. **Sviluppo**: una PR per ogni storia.
6. **Test**: il rapporto del tester.
7. **Approvazione**: il PO approva, poi si crea il tag della milestone.

I commit sono una riga convenzionale, senza attribuzione all'IA. Il log di handoff, la pagina dello sprint e gli elementi di Vikunja sono tenuti secondo il RULEBOOK.

## Motore di apprendimento (statistica sul dispositivo; IA solo in fase di build)
**Principio**: nessuna chiamata all'IA durante l'uso. L'app resta offline, privata e gratuita. L'IA (Fable) aiuta solo in fase di build, per creare e controllare i contenuti e le difficoltà a priori, che vengono distribuiti come dati.

**Fasi:**
1. **Abilità per argomento: un modello logistico bayesiano (in stile Elo/IRT).**
   - **Ogni studente ha** un'abilità θ per ogni sottoargomento, avvicinata a quella del suo capitolo, e quella del capitolo all'abilità generale dello studente. Riprende l'idea di shrinkage già presente in `buildModel`.
   - **Ogni domanda ha** una difficoltà b. Il valore a priori viene da caratteristiche calcolate in fase di build: parole trappola (classi di `markSplit`), lunghezza, presenza o meno di una figura, vero o falso, e una valutazione SME/LLM per sottoargomento. Poi viene aggiornato con le risposte dello studente.
   - **P(corretta)** = σ(θ_sub − b_item). Il modello si aggiorna dopo ogni risposta, con un termine di incertezza, così gli argomenti nuovi vengono esplorati e non ignorati.
   - **Errori di lettura**: il segnale L/D esistente (risposte cambiate, parole trappola) alimenta un'abilità di "lettura" separata, che corregge P sulle domande con parole trappola.
2. **Memoria: ripetizione dilazionata in stile FSRS.** Sostituisce la scala fissa `LADDER` di 1/3/7/14 giorni.
   - Ogni errore e ogni sottoargomento debole riceve una stabilità e una data di ripasso, dai parametri predefiniti di FSRS.
   - Dopo circa 300 ripassi dello studente, i parametri vengono ricalcolati sul dispositivo.
3. **Errori attesi all'esame**: E = Σ sui capitoli della quota ministeriale × P(errata) media sulle domande di quel capitolo. Usa la vera tabella delle quote (capitoli `DOUBLE` ×2). La probabilità di superare l'esame viene dalla Poisson-binomiale già presente nel codice.
4. **Scelta delle domande, la regola di selezione per ogni blocco del giorno:**
   - Ogni domanda candidata riceve un punteggio in base alla riduzione attesa di E al minuto: peso della quota × P(errata) × guadagno di apprendimento, più un bonus di informazione finché l'incertezza è alta.
   - Il Thompson sampling su θ mantiene un po' di varietà. Valgono dei limiti: al massimo 40% di ripassi, al massimo 2 sottoargomenti per blocco, e alcune domande vere di "contrasto" accanto a quelle false sulla stessa regola.
   - Ogni blocco viene mostrato con un motivo di una riga in parole semplici ("Precedenza: circa 0,4 dei tuoi errori d'esame").
5. **Obiettivi raggiungibili**:
   - Il piano calcola le ore necessarie: le risposte che servono per portare E all'obiettivo, al ritmo misurato dello studente, con una curva di apprendimento stimata dopo 5 giorni di studio.
   - Se è fissata una data d'esame e i minuti al giorno non bastano, l'app lo dice chiaramente. Offre due scelte, aggiungere N minuti al giorno o spostare la data verso X, e non abbassa mai l'asticella di nascosto.
   - Senza una data, fornisce una stima di quando si sarà pronti (come oggi).
   - Gli obiettivi giornalieri sono dimensionati in modo che circa l'80% dei giorni sia pienamente raggiungibile, per tenere alta la motivazione.
   - Le tappe (Verifica → Basi → Tutti gli argomenti → Errori sotto controllo → Pronto per le simulazioni → Prenota l'esame) mantengono le soglie attuali, con nomi in parole semplici.
6. **Controllo di calibrazione (tester)**: le previsioni del modello vengono confrontate con i risultati.
   - Dati: un generatore di studenti simulati, più lo storico reale del proprietario, usato solo in locale.
   - Metriche: log-loss e un grafico di affidabilità di P(corretta); E confrontato con gli errori reali nelle simulazioni.
   - Soglie: un errore di calibrazione di al massimo 0,05 e un errore medio assoluto tra E e simulazioni di al massimo 1,5 errori prima del rilascio.
7. **Contenuti creati dall'IA in fase di build (Fable, controllati dall'SME)**:
   - Difficoltà a priori per sottoargomento.
   - `why.it` in italiano semplice, ricavato dal `why.json` già controllato (che resta in inglese per gli utenti EN).
   - Spiegazioni in italiano delle parole trappola.
   - Un audit a campione di circa 300 domande per file più tutti i capitoli sui segnali.

## Stack
| Esigenza | Scelta |
|---|---|
| App | Vite + React 18 + TypeScript |
| Motore di apprendimento | `src/model/` in TS puro: `bank`, `ability` (IRT bayesiano), `fsrs`, `expected` (E e probabilità di superamento), `select` (regola di selezione), `goals`, `milestones`, `marks`, `draw` |
| Archiviazione | IndexedDB tramite Dexie: `events`, `sessions`, `tests`, `prefs`, `words`, `itemState` (b, stato FSRS); `navigator.storage.persist()` |
| Backup | Export/import JSON con versione (`src/store/backup.ts`) con le regole di unione e deduplica di `server.py` |
| i18n | `t()` proprio con `src/i18n/{it,en}.json`; pacchetti di contenuti in `content/lang/<code>/` |
| Offline / web | `vite-plugin-pwa` mette in cache l'app, la banca dati e le figure (~6 MB); font e React ospitati in proprio; nessuna chiamata a terze parti |
| Hosting | GitHub Pages |
| Windows | Tauri 2: installer NSIS per utente con il bootstrapper WebView2, updater Tauri su GitHub Releases, finestra 1200×760 (min 960×600), senza barra dei menu |
| Test | Vitest per modello, store e motore; e2e e screenshot con Playwright, eseguiti in locale in WSL |

## Test: metodici e selettivi
- **Piano basato sul rischio (`docs/TEST-PLAN.md`)**:
  - In profondità: il motore di apprendimento (test unitari e di proprietà, calibrazione su studenti simulati), e backup, ripristino e migrazioni, perché la perdita di dati è il problema più grave.
  - In modo leggero: la UI, con 6 percorsi e2e.
- **In locale in WSL (gratis)**:
  - L'intera suite Vitest, tutti i percorsi Playwright e una revisione degli screenshot a 1280×800 e 1024×640.
  - Il tester allega i risultati a ogni PR.
- **CI sulle PR** (Linux): typecheck, lint e solo le suite Vitest di modello e store.
  - Parte solo quando cambiano `src/**`, `content/**` o `package*.json`, tramite filtri sui percorsi.
  - La concorrenza annulla le esecuzioni più vecchie; si usa la cache di npm. Obiettivo: circa 2 minuti.
- **CI su main**: gli stessi controlli, più la build web e il deploy su Pages.
- **CI su un tag di versione**: uno smoke test Playwright (3 percorsi), poi la build Windows di Tauri (l'unico job su runner Windows), poi la Release con l'installer e il manifest dell'updater.
- **`workflow_dispatch` manuale**: l'intera suite e2e prima della RC e del rilascio.
- **Modifiche solo alla documentazione**: niente CI.

## Nuovo design della UI (guida UX, revisione FE e HCI)
La specifica completa è in `docs/UI-SPEC.md`. La bozza di Fable è il punto di partenza e viene rivista prima di costruire qualsiasi schermata.
- **Direzione e token**:
  - Un istruttore di guida calmo al tuo fianco; caldo e semplice; senza aria ufficiale (niente blu ministeriale, stemma o tricolore). La striscia stradale è il marchio.
  - I token caldi attuali. Archivo per l'interfaccia, Source Serif 4 per le domande (ospitati in proprio).
  - Base di 17px. Testo delle domande a 29px, o 24px nelle finestre basse. Impostazione della dimensione del testo con 3 livelli.
- **Regole sui colori**:
  - VERO e FALSO sono neutri e alla pari; verde e rosso compaiono solo nell'esito.
  - Il blu indica sempre l'aiuto.
- **Navigazione**:
  - Oggi · Esercizi · Errori · Progressi, più un ingranaggio per le Impostazioni, con dentro Aiuto e informazioni.
  - Parole è una sezione di Errori.
  - La navigazione è nascosta durante una sessione; "Pausa" è l'uscita.
- **Schermate**: ognuna è una colonna di 720px con un solo pulsante principale pieno, e ha stati vuoto, di caricamento e di errore.
  - **Benvenuto/lingua** e **data + minuti**: "Salta" significa 30 minuti e nessuna data.
  - **Verifica**:
    - 60 domande, adattiva: parte pesata sulle quote d'esame e poi punta ai sottoargomenti in cui θ è più incerta.
    - VERO / FALSO / "Non lo so", "12 di 60", nessun esito mostrato dopo le risposte.
  - **Risultato**: "Oggi faresti circa N errori; si passa con al massimo 3 errori", i 3 argomenti più deboli, ore e intervallo, e il controllo dell'obiettivo.
  - **Oggi**: il percorso numerato, con solo il passo successivo aperto, e il motivo di ogni blocco.
  - **Esercizi**: l'esito compare sotto i pulsanti. Il perché è aperto quando la risposta è sbagliata e chiuso quando è giusta. L'aiuto EN è visibile solo agli utenti EN. Le parole si possono toccare solo dopo la risposta.
  - **Simulazione d'esame**: una schermata di conferma, poi la griglia di 30 pallini, il timer e "Consegna" con il numero di domande senza risposta.
  - **Riepilogo**: superato o non superato a parole, le risposte sbagliate con il perché, e un solo passo successivo.
  - **Errori | Parole**.
  - **Progressi**: la strada con le tappe, il grafico delle simulazioni, le barre per argomento e lo stato dell'obiettivo.
  - **Impostazioni**: Lingua, Dimensione del testo, Tema, Minuti, Data dell'esame, Salva/ripristina backup, Aiuto e informazioni, e per ultimo Azzera (scrivere una parola per confermare).
- **Guida all'uso**:
  - Un tour di 3 passi dopo il risultato.
  - Niente codici né gergo.
  - Ogni passo concluso termina con un solo pulsante "avanti".
  - Un promemoria discreto per il backup dopo la prima settimana, poi ogni mese.
- **Animazioni e accessibilità**:
  - Dissolvenze di 150–200 ms solo per l'esito e i cambi di passo; con movimento ridotto, tutto istantaneo.
  - Contrasto AA, anello di focus di 2px, aree cliccabili di 44px (pulsanti di risposta almeno 56px).
  - `lang="it"` sulle domande, una live region per l'esito, il timer annunciato a 5 e a 1 minuto.
- **Eliminati**: le schede del mazzo (Drill/Fix/Cards/Chapters/Add), le etichette K/C/L/R/D, il pallino di stato, i messaggi di sincronizzazione, il testo Revenge/SIDA, l'incolla immagine, i filtri del drill e la percentuale di superamento in evidenza.

## Lingue
- **Interfaccia**: italiano o inglese, modificabile in qualsiasi momento; i progressi sono legati all'id della domanda, quindi cambiare lingua non li fa mai perdere.
- **Domande**: sempre in italiano.
- **Utenti EN**: il significato in inglese, il glossario e il perché. L'inglese è disattivato nelle simulazioni e nella verifica.
- **Utenti IT**: il perché in italiano semplice, spiegazioni in italiano delle trappole, e "Parole che non conosco" con le proprie note.
- **Altre lingue in futuro**: come semplice aggiunta di dati in `content/lang/<code>/`.
- **"Questa spiegazione sembra sbagliata"**: apre una issue GitHub precompilata, solo se l'utente fa clic.

## Struttura del repo (`via-libera`)
```
docs/        PRD UI-SPEC TECH-DESIGN DECISIONS TEST-PLAN RELEASE-NOTES PRIVACY
src/model/   bank ability fsrs expected select goals milestones marks draw (pure TS)
src/store/   db backup migrate
src/ui/      Welcome Setup Check Result Today Session Verdict Debrief Mistakes Words Progress Revision Settings About
src/i18n/    it.json en.json
content/     quiz.json img/ priors.json lang/en/{meaning,why,gloss,notes}.json lang/it/{why,notes,traps}.json
tools/       build-content (bank → content, priors, checks), simulate (synthetic learners)
src-tauri/   Tauri 2 config, icons
tests/       model/ store/ calibration/ e2e/
.github/workflows/  pr.yml main.yml release.yml e2e-manual.yml
```

## Milestone e rilascio finale
| Versione | Contenuto | Completata quando |
|---|---|---|
| **v0.0 Avvio** | PRD, UI-SPEC, TECH-DESIGN, TEST-PLAN; il giro di revisione; il registro DECISIONS; repo `via-libera` (pubblico) con lo scheletro della CI e i filtri sui percorsi | Tutti e sei i ruoli hanno firmato i documenti; la CI è verde su un'app vuota. |
| **v0.1 Port** | Il modello e le schermate portati da `patente-web.html` così come sono; store Dexie; backup | I 44 controlli del modello e i controlli della guida sono verdi in Vitest; il `db.json` del proprietario (solo in locale) produce lo stesso piano di Oggi dell'app di laboratorio. |
| **v0.2 Motore di apprendimento** | Abilità bayesiana, difficoltà a priori (in fase di build), FSRS, errori attesi, regola di selezione, pianificatore dell'obiettivo, simulatore | Sugli studenti simulati il motore batte il pianificatore del port (v0.1): E più basso a parità di minuti. Errore di calibrazione ≤ 0,05. Il pianificatore segnala le date non raggiungibili. |
| **v0.3 Nuovo design e primo avvio** | Nuovi token e navigazione; Benvenuto → Impostazione → Verifica adattiva → Risultato → Oggi secondo la specifica; contenuti personali rimossi; tour | Gli screenshot Playwright di ogni schermata in entrambe le dimensioni superano la revisione UX e HCI; un profilo nuovo ottiene un piano sensato entro 2 minuti dall'apertura. |
| **v0.4 Due lingue** | Tutti i testi estratti; `why.it`, `notes.it`, `traps.it`; cambio lingua | Audit SME di circa 300 domande per file con ≤ 2% di errori dopo le correzioni; nessun testo scritto direttamente nel codice (regola di lint). |
| **v0.5 Web** | PWA su GitHub Pages; About, licenze, privacy, pagina di aiuto per SmartScreen | Installabile da Edge/Chrome; funziona offline dopo il primo caricamento; nessuna richiesta a terze parti (log di rete). |
| **v0.6 Windows** | Installer e updater Tauri tramite il workflow di rilascio | Si installa senza richiedere i privilegi di amministratore sul runner Windows della CI; lo smoke test passa; un aggiornamento da 0.6.0 a 0.6.1 è dimostrato. |
| **v0.9 RC** | Giro di usabilità simulato (6 agenti persona); e2e completi; nuovo controllo di calibrazione; nuovo audit dei contenuti; verifica di accessibilità | Nessun problema bloccante aperto nel rapporto del tester; il PO approva. |
| **v1.0 Rilascio finale** | Tag `v1.0.0`; GitHub Release con l'installer Windows e le note; sito Pages online; README con i link al download e al web | Gli asset della release si scaricano; l'app web si carica all'URL di Pages; un resoconto finale per te con link, rischi noti (installer non firmato, licenza delle figure, aiuto generato dall'IA) e un backlog dopo la v1 (firma del codice, il listato ministeriale 2024, un glossario in italiano semplice, altre lingue). |

## Rischi noti (monitorati, non bloccanti)
- **Licenza delle figure ministeriali**: non chiara. Mitigato con l'attribuzione e un contatto per le richieste di rimozione.
- **Installer non firmato**: SmartScreen avviserà gli utenti. Mitigato con una pagina di aiuto; la firma arriva dopo la v1.
- **Testi di aiuto generati dall'IA**: possono contenere errori. Mitigato con gli audit dell'SME, il pulsante di segnalazione e il testo ministeriale come riferimento ufficiale.
- **Domande non abbinate**: le 146 domande non abbinate al PDF del 2021 (186 al primo passaggio; vedi DECISIONS D-01) sono escluse dalla v1, a meno che lo Step 0 non venga completato durante la v0.2.
- **Il listato 2024**: ancora senza data di entrata in vigore. È previsto come seconda banca dati legata a `qid`, attivata con un aggiornamento.
- **Dati del browser cancellati dall'utente**: mitigato con `persist()`, il promemoria di backup e l'app desktop separata.

## File sorgente fondamentali (repo Patente, sola lettura)
- **`patente-web.html`**:
  - il modello, ≈ righe 1704–2255 (`buildModel`, `todayPlan`, `examDraw`, `markSplit`, `readingCause`, Poisson-binomiale);
  - gli store, ≈ righe 1185–1250;
  - le schermate, da ≈ riga 2256;
  - i token CSS, all'inizio.
- **`tools/modeltest.js`, `tools/guidecheck.js`**: diventano i controlli obbligatori in Vitest.
- **`server.py`**: `merge_prefs` e le regole di deduplica in `append_log`.
- **`bank/`**: `quiz.json`, `img/`, `en.json`, `gloss.json`, `why.json`, `notes.json`, `sources/`, `LICENSE-QuizPatenteB`.

## Verifica
- **Test unitari e del motore**: `npm test` copre modello, motore, store e calibrazione. Le soglie di calibrazione devono essere superate.
- **E2E** (Playwright, WSL), guidando un profilo nuovo attraverso:
  - lingua → verifica → risultato → Oggi → esercizi → simulazione → riepilogo;
  - backup, cancellazione, ripristino;
  - il cambio lingua;
  - funzionamento offline dopo il primo caricamento;
  - una data d'esame non raggiungibile, che deve produrre l'avviso in parole semplici.
- **Parità**: lo storico reale del proprietario (solo in locale) con la v0.1 produce lo stesso piano di Oggi dell'app di laboratorio.
- **Rilascio**: il workflow del tag produce l'installer e il manifest dell'updater; l'URL di Pages serve l'app; i percorsi di smoke test passano sugli artefatti creati.

## Modifiche concordate dopo l'approvazione (vedi `docs/DECISIONS.md`)
Il team ha cambiato questi punti nel giro di revisione 1. Dove questo piano e DECISIONS differiscono, vale DECISIONS.

| Il piano dice | Ora | Decisione |
|---|---|---|
| 186 domande non abbinate | 146 non verificate più 9 righe duplicate; banca dati v1 di 6.984 | D-01 |
| "Un piano sensato entro 2 minuti" (v0.3) | Al massimo 4 azioni fino alla prima domanda della verifica; esiste un piano dopo qualsiasi uscita dalla verifica; la verifica si può concludere da 25 risposte | D-03 |
| Risultato: "Oggi faresti circa N errori", i 3 argomenti più deboli | Un intervallo finché è ampio; fino a 3 capitoli probabilmente deboli | D-04 |
| Soglie di calibrazione e del motore (fase 6, v0.2) | Un'unica tabella nella sezione 5 di TEST-PLAN | D-07 |
| v0.6: nessuna richiesta di amministratore; aggiornamento da 0.6.0 a 0.6.1 dimostrato | Installazione per utente senza elevazione, smoke test sull'app installata, prova manuale dell'aggiornamento alla v0.6 e alla RC | D-08 |
| Due scelte per una data non raggiungibile | Una o due, più "Mantieni il mio piano"; minuti fino a 120; raggiungibilità calcolata sui minuti realmente studiati | D-09 |
| Finestra 1200x760, min 960x600; cache di ~6 MB | Finestra 1100x680, min 1024x640; limiti nella sezione 5 del PRD | D-10, D-11 |
| Audit di circa 300 domande per file più i capitoli sui segnali | Più ogni perché di una domanda con figura; zero errori che contraddicono la risposta | D-13 |
| Nomi delle tappe e "soglie attuali" | La tappa 2 è "Parole trappola"; soglie di M0 e M2 cambiate; intervallo tra simulazioni di 7/3/2 giorni | D-20 |
| Ricalcolo FSRS sul dispositivo; stabilità per sottoargomento debole | Disattivato salvo un guadagno dimostrato dal simulatore; monitoraggio per singola domanda | D-22 |
| La CI su main fa il deploy su Pages; risultati allegati a ogni PR | Pages fa il deploy dai tag di versione a partire da v0.5.0; riepilogo e2e locale per ogni milestone | D-26 |
| Motivo del blocco "circa 0,4 dei tuoi errori d'esame" | Un elenco chiuso di codici motivo con frasi semplici, senza decimali | D-32 |
| Un tour di 3 passi | Tre suggerimenti in pagina | D-30 |
| La v0.1 porta tutte le schermate così come sono; i 44 controlli del modello; parità con il `db.json` del proprietario | Solo le schermate per US-01 a US-03; tutti i controlli portati; parità golden in CI, esecuzione del proprietario in locale | D-36 |
| "Salta" nell'impostazione; "Non lo so" sempre in italiano | Niente Salta (stessi valori predefiniti); l'etichetta segue la lingua dell'interfaccia | D-38, D-06 |
| Pagina di download con i passaggi per SmartScreen | "Scarica l'app per Windows" dentro l'Aiuto dell'app web | D-28 |
| v0.6, prova di aggiornamento: `update-proof.yml` manuale (D-08) | Una prova generale sul tag v0.6.0, poi l'aggiornamento reale della 0.6.0 pubblicata alla 0.6.1 sul tag v0.6.1; job Windows solo sui tag | D-54 |
| Perimetro della v0.6 | Windows più le voci #1-#6 della decisione (con #11/#12 per quanto serve); la fedeltà (#13) passa alla v0.9 | D-53 |
| Piano di rilascio della v0.6: prova generale sulla v0.6.0, prova reale sulla v0.6.1 (D-54) | Il primo tag Windows è v0.6.0-rc.1; la prova generale gira finché non c'è una release pubblicata della minor, la prova reale sul primo tag dopo | D-59 |
| Prova di aggiornamento solo dentro una minor (D-59) | Il primo rilascio di una minor nuova (v1.0.0) prova anche l'aggiornamento dalla release pubblicata più recente della minor precedente (0.9.1) | D-87 |
