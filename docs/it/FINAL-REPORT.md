[English](../FINAL-REPORT.md) · **Italiano**

# Rapporto finale: Via Libera v1.0.0 (25/12/2026)

Responsabile: PO, con il Tester (veto sui blocchi di rilascio), lo SME (veto sui contenuti), UX, FE e BE. Piano:
`docs/it/PLAN.md`; ogni decisione: `docs/it/DECISIONS.md` (da D-01 a D-87).

## 1. Link

| Cosa | Dove |
|---|---|
| App web (GitHub Pages) | https://abhishekpcnair.github.io/via-libera/ |
| Installer per Windows, sempre l'ultimo | https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe |
| Release v1.0.0 | https://github.com/abhishekpcnair/via-libera/releases/tag/v1.0.0 |
| Note di rilascio (EN e IT) | `docs/RELEASE-NOTES.md` |
| Codice | https://github.com/abhishekpcnair/via-libera |
| Problemi e richieste di rimozione | https://github.com/abhishekpcnair/via-libera/issues |

## 2. Il rilascio v1.0.0

Rilasciata il 25/12/2026 come le v0.6.x (`docs/test-reports/wave-5-po.md`, procedura di rilascio). **Tester: GO.
SME: nessun veto (nessuna modifica ai contenuti). PO: v1.0 approvata.**

- PR #5 (README e note di rilascio in inglese e in italiano, prova di aggiornamento tra minor, D-87): controlli
  della PR run 51782016920 verdi, unita come `bec8c8e`, `Main` verde (run 51782340190). Controlli locali sul ramo:
  vedi la sezione 4.
- Il commit di rilascio `158c859` "chore: release v1.0.0" cambia solo `package.json`, `package-lock.json` e
  `src-tauri/Cargo.toml`. `Main` verde (run 51782670328), poi il tag annotato `v1.0.0`. Nessun tag è stato spostato.
- Run di rilascio 51783112122, tutti i job verdi: piano di rilascio, gate del motore (esecuzione completa), build
  web e `@smoke`, installer Windows (Release in bozza), `windows-smoke` sull'app installata, prova generale di
  aggiornamento (endpoint locale, 1.0.0 → 1.0.1), pubblicazione, Pages e la **prova di aggiornamento dalla 0.9.1
  pubblicata** (job 160104853724).
- Release pubblicata il 25/12/2026 alle 12:58 UTC come Latest: `Via.Libera_1.0.0_x64-setup.exe` (3.582.907 byte,
  sha256 `d209f6b68ed0ce1c50fc2b2645f2b35c05e75bf067d9c7a587641d99ac160511`), il suo `.sig`, `latest.json`
  (`1.0.0`), `ViaLibera-setup.exe` (stessi byte) e `SHA256SUMS`.
- Il link stabile `releases/latest/download/ViaLibera-setup.exe` risponde 200 con 3.582.907 byte; il `latest.json`
  stabile dice `1.0.0`.
- Pages: l'URL pubblico risponde 200 e il suo bundle porta `1.0.0`. `@smoke` dal vivo con i test del tag (worktree
  su `v1.0.0`): **8 su 8 superati**.
- **Prova di aggiornamento (D-87)**: l'installer pubblicato della 0.9.1, con lo SHA-256 controllato sul `SHA256SUMS`
  della v0.9.1, è stato installato per utente (HKCU `DisplayVersion` 0.9.1) con 50 risposte. Il `latest.json` della
  1.0.0 si verifica con la chiave pubblica della v0.9.1 e un byte cambiato viene rifiutato. Dopo un riavvio
  Informazioni ha proposto "Version 1.0.0 is ready."; "Update" l'ha installata e l'app si è riaperta da sola:
  Informazioni 1.0.0, HKCU `DisplayVersion` e ProductVersion 1.0.0, le stesse 50 risposte e lo stesso testo di
  Progressi, sempre per utente.
- **Una 0.9.0 installata**: la 0.9.0 non è mai stata pubblicata, quindi nessun utente ce l'ha (D-86). Aggiornamento,
  endpoint e chiave pubblica sono gli stessi della 0.9.1 (nessuna modifica all'app tra i due tag), e il `latest.json`
  e la firma dell'installer della 1.0.0 si verificano con la chiave in `v0.9.0:src-tauri/tauri.conf.json`
  (`check-latest-json.mjs manifest`, eseguito in locale). Quindi anche una 0.9.0 riceve la proposta della 1.0.0.
- Informazioni e Aiuto mostrano la versione della build: il bundle web e l'app installata dicono 1.0.0.
- Nessuna impostazione, segreto o variabile del repository è stata cambiata.

## 3. Cosa è uscito, per milestone

| Milestone | Tag | Cosa è uscito | Registro |
|---|---|---|---|
| v0.0 Avvio | nessuno | PRD, UI-SPEC, TECH-DESIGN FE e BE, TEST-PLAN, EXAM-AND-CONTENT, un giro di revisione dei sei ruoli, il registro DECISIONS, il repository pubblico con CI filtrata per percorso | `docs/test-reports/v0.0-po.md` |
| v0.1 Porting | nessuno (confluita nella v0.2) | modello e prime schermate portati dall'app di laboratorio, salvataggio sul dispositivo e copia, i controlli portati come gate Vitest | `docs/test-reports/wave-1-qa.md` |
| v0.2 Motore di apprendimento | `v0.2.0` | modello di abilità e difficoltà, ripasso distanziato, errori attesi, pianificatore dell'obiettivo, simulatore e gate di calibrazione (TEST-PLAN sezione 5) | da `wave-2.md` a `wave-4-po.md`, `engine-audit.md` |
| v0.3 Nuovo design e primo avvio | `v0.3.0` | nuovo design e navigazione; Benvenuto, Impostazione, test adattivo, Risultato e Oggi; contenuti personali rimossi | `wave-4-po.md` |
| v0.4 Due lingue | `v0.4.0` | ogni testo in inglese e in italiano, spiegazioni, note e parole trabocchetto nelle due lingue, cambio lingua; revisioni SME in `docs/audits/` | `wave-4-po.md` |
| v0.5 Web | `v0.5.0`, `v0.5.1` | PWA installabile su Pages, offline dopo la prima visita, nessuna richiesta a terzi; Informazioni, Licenze, Privacy e aiuto per SmartScreen | `v0.5-po.md`, `v0.5-live.md`, `wave-4-po.md` |
| v0.6 Windows | da `v0.6.0` a `v0.6.3` | installer Tauri per utente senza richiesta di amministratore, aggiornamento firmato, smoke sull'app installata, aggiornamento 0.6.1 → 0.6.2 provato sull'endpoint vero; la v0.6.3 porta la barra di avanzamento della prima visita dalla segnalazione di un utente | `wave-5.md`, `wave-5-po.md`, `figures-phone.md` |
| v0.9 RC | `v0.9.1` (`v0.9.0` resta una bozza, D-86) | il lavoro delle ondate 6-8 (Statistiche, Indietro, passi sulle regole, tasti nella simulazione, un solo stato dell'obiettivo) e le correzioni della RC: giro di usabilità con 3 persona simulate (ridotte da 6 dal proprietario), e2e completo, ricontrollo della calibrazione, nuova revisione dei contenuti, accessibilità; DEF-07 chiuso | `v0.9-rc-triage.md`, `v0.9-rc.md`, `docs/reviews/w9-*.md` |
| v1.0 Finale | `v1.0.0` | l'app della v0.9.1 come versione stabile; README in inglese e in italiano con i due link, SmartScreen, privacy e fonti; prova di aggiornamento tra minor (D-87) | questo rapporto |

## 4. Prove di test e di calibrazione

- **Unità e motore**: `npm test` sull'albero del rilascio: 59 file, 958 superati, 8 saltati. `tsc -b` ed `eslint .`
  puliti, `check-i18n --strict` 822 chiavi, 0 errori, 0 avvisi.
- **End to end**: l'intera suite Playwright sulla build `VL_RELEASE=1` (un proprio `vite preview`): 66 superati,
  2 saltati (i casi telefono del sito pubblicato). Il job `web` del rilascio esegue i test del tag (tutti tranne
  `@full`) sulla build di rilascio.
- **Gate di calibrazione** (TEST-PLAN sezione 5, D-49): l'esecuzione completa sui seed tenuti da parte gira in ogni
  rilascio e lo ferma se una riga fallisce. Per la v0.9 ogni riga non di tempo è passata su tutte le 12 basi, uguale
  all'esecuzione del motore congelato (`v0.9-rc.md` sezione 4). Errore di calibrazione (ECE) da 0,014 a 0,016 con
  limite 0,05; il motore batte il pianificatore portato su ogni base (errori attesi veri circa 4,9 contro 5,3 sulla
  base 1000). DEF-07 (date irraggiungibili mostrate in linea) è 0 su ogni base, chiuso in D-85. Nessun limite è mai
  stato abbassato per passare.
- **Riga dei tempi**: `tests/calibration/stress.test.ts` e la riga dei tempi dei gate falliscono solo con la macchina
  carica; da sole passano (replay circa 210 ms su 500).
- **Contenuti**: revisioni SME di spiegazioni, note e parole trabocchetto nelle due lingue, senza errori aperti che
  contraddicono la risposta (D-13, `docs/audits/`), e la nuova revisione della v0.9 (D-84).
- **Windows**: installazione per utente senza richiesta di amministratore, smoke sull'app installata e prova generale
  di aggiornamento in ogni rilascio Windows; aggiornamento vero provato 0.6.1 → 0.6.2 (v0.6) e l'aggiornamento vero 0.9.1 → 1.0.0 sull'endpoint pubblicato (v1.0.0,
  D-87).
- **Accessibilità**: il passaggio della v0.9 RC (tasti V, F e N, focus visibile, aree di tocco, testo grande sul
  telefono), correzioni in D-82 e D-83.

## 5. Rischi noti

| Rischio | Mitigazione attuale |
|---|---|
| **Installer non firmato**: Edge e SmartScreen avvisano, e qualcuno si fermerà lì. Il titolo italiano di SmartScreen non è mai stato visto su un Windows italiano, e nessuna persona ha ancora installato l'app su un PC vero (solo i runner della CI). | Aiuto, README e note di rilascio danno i passi («Ulteriori informazioni», poi «Esegui comunque»). La firma del codice è dopo la v1: richiede identità e pagamento del proprietario. |
| **Figure**: sono disegni originali fatti con l'aiuto dell'IA, non quelle del Ministero. Non si rivendica alcuna licenza o diritto d'autore su di esse, e la loro posizione legale non è stata verificata da un avvocato. | Attribuzione in Informazioni e nel README, una riga per le richieste di rimozione (issue su GitHub). |
| **Testi di aiuto scritti con l'IA**: significati, spiegazioni, note e aiuto sulle parole sono stati scritti con l'aiuto dell'IA e controllati a campione; possono essere sbagliati. | Revisioni SME, la segnalazione «Segnalacelo su GitHub» su ogni spiegazione, e il testo del Ministero indicato come unica autorità. |
| **Dati del browser cancellati dall'utente**: nell'app web, cancellare i dati del sito cancella tutti i progressi. | `persist()`, il promemoria della copia in Oggi, l'avviso in Impostazioni, Aiuto e README, e l'app per Windows come archivio separato. |
| **Il listato delle domande**: l'app usa il listato ministeriale del 2021; esiste un listato del 2024 che all'ultimo controllo non era in uso. | Informazioni lo dice e invita a chiedere alla scuola guida. |
| **Stime provate solo su utenti simulati**: nessuna beta con utenti veri; il giro di usabilità ha usato 3 persona simulate. | Informazioni dice che ogni numero è una stima; nelle prime settimane la scheda è prudente (D-81). |
| **Difetti aperti**: DEF-50 (nessun `cargo check` nella CI delle PR), DEF-54 (lo `@smoke` dal vivo subito dopo un deploy può fallire il primo caricamento; la procedura aspetta il bundle), DEF-56 (la ricerca dell'artefatto nel job Pages può richiedere un nuovo tentativo). Nessuno tocca gli utenti. | Registrati in `wave-5-po.md`; aggirati nella procedura di rilascio. |
| **Effetti noti dalla RC**: chi inizia ed è indietro riceve di rado «Chiedi di spostare» (D-81, D-85); la pendenza del confusore è sotto 0,8 su 6 basi su 12 (solo rapporto). | Accettati da UX e PO; nella lista dopo la v1. |
| **Nessun parere legale** sull'uso del testo ministeriale delle domande. | Attribuzione, "non affiliata al Ministero", contatto per le rimozioni. |

## 6. Backlog dopo la v1

1. **Firma del codice** dell'installer per Windows (richiede l'identità del proprietario e un certificato).
2. **App Android con Tauri**, in attesa dei riscontri dal post su Reddit; fino ad allora sul telefono si usa l'app web.
3. **Il listato 2024** come secondo archivio per `qid`, attivato da un aggiornamento quando gli esami lo usano.
4. **Un glossario in italiano semplice** dei termini tecnici più comuni (triage P1 M4).
5. **Altre lingue dell'interfaccia**.
6. **Un'installazione manuale su un PC vero** da parte di una persona, e il titolo italiano di SmartScreen.
7. **Il giro di usabilità della v1** con la lista di osservazione della RC (un primo blocco interrotto mostrato come
   fatto, una scheda di fine argomento che sembrava ferma, chi inizia e «Chiedi di spostare»).
8. **CI**: DEF-50, DEF-54, DEF-56; un precache della prima visita più veloce (qualche richiesta in parallelo, un
   nuovo tentativo, D-65 "Later").
9. **Testi**: un'etichetta migliore per l'indicazione «continua» nella simulazione (serve una nuova chiave); nomi
   italiani naturali per tutte le 656 regole.
10. **Compiti sul modello**, ciascuno con la propria base tenuta da parte: la pendenza del confusore, il margine
    sottile del richiamo "non raggiungibile" e la previsione per chi dimentica in fretta, l'isteresi dello stato
    dell'obiettivo, le voci «Non lo so» del test e la distribuzione delle scadenze, i punti aperti del replay (peso
    degli errori importati, errori ripetuti, minuti del piano nei giorni senza simulazione).
11. **Piccole voci UX** rinviate nella sezione 4 del triage v0.9 (una nota sull'ordine degli argomenti in Oggi, un
    segno «tenuto» in Impostazione, l'aiuto sui tasti sotto la prima domanda del test, la riga del test nel Risultato
    dopo un riavvio).
12. **Pulizia**: il proprietario può cancellare a mano la bozza non pubblicata della Release v0.9.0 (il tag resta);
    vecchi worktree in `~/vl-wt/`.
