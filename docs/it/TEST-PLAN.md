[English](../TEST-PLAN.md) · **Italiano**

# Piano di test

Responsabile: Tester. Vale per ogni milestone da v0.0 a v1.0. Le decisioni citate come D-nn sono in `DECISIONS.md`.

## 1. Strategia: test in base al rischio

| Area | Cosa può andare storto | Profondità |
|---|---|---|
| Backup, ripristino, migrazioni | Chi studia perde i progressi. È il guasto peggiore; non si può annullare. | Profonda |
| Motore di apprendimento | Piano sbagliato, un falso "sei pronto", obiettivi irraggiungibili nascosti. | Profonda |
| Pipeline dei contenuti | Chiave di risposta sbagliata, figura mancante, id non valido. | Media (controlli in fase di build) |
| UI | Schermata confusa o rotta. Visibile, facile da correggere. | Leggera (6 percorsi + controlli di layout) |
| Shell Windows, updater | Installazione o aggiornamento non riusciti. | Leggera (`windows-smoke` su ogni tag Windows; `update-rehearsal` sui tag `-rc` e finché nessuna versione della minor è pubblicata; `update-proof` sulla patch successiva, D-54, D-59) |

Regole:
- La logica si testa in `src/model` e `src/store`, mai attraverso la UI.
- Ogni correzione di bug arriva con un test che falliva prima della correzione.
- I dati di test sono sintetici. Il `db.json` del proprietario si usa solo in locale per l'esecuzione sullo storico del proprietario di v0.1 e non viene mai committato. Nessun file di `patente-src` con dati personali (`deck.psv`, `progress.json`) entra nelle fixture.
- Ogni elemento casuale usa un seed. Un seed che fallisce viene stampato e aggiunto come caso fisso.

## 2. Livelli e strumenti

| Livello | Strumento | Dove | Copre |
|---|---|---|---|
| Statico | `tsc --noEmit`, ESLint (la regola contro le stringhe scritte nel codice è un avviso da v0.1, un errore da v0.4) | `src/**` | Tipi, i18n |
| Test unitari | Vitest | `tests/model/` | Ogni modulo di `src/model` |
| Proprietà | Vitest + `fast-check` | `tests/model/`, `tests/store/` | Invarianti qui sotto |
| Bench | Vitest bench, fixture da 20.000 eventi | `tests/model/bench/` | Budget di calcolo (D-10) |
| Store | Vitest + `fake-indexeddb` | `tests/store/` | Schema Dexie, backup, migrazioni |
| Calibrazione | Vitest + `tools/simulate` | `tests/calibration/` | Soglie della sezione 5 |
| Contenuti | `content:check` | CI | 6.984 righe, 25 capitoli, somma delle quote 30, 3.504 vere, nessun id duplicato, ogni figura esiste; `meaning`, `why.en`, `why.it` coprono il 100% degli id e nessun altro id; ogni sottoargomento ha una valutazione (D-01, D-14, D-19) |
| Token | Vitest | `tests/ui/` | Coppie di contrasto da `tokens.css`; ogni codice motivo ha stringhe IT ed EN |
| E2E | Playwright 1.48.2 | `tests/e2e/` | 6 percorsi, controlli di layout, screenshot |

### Motore di apprendimento (test approfonditi)
- **Controlli portati**: tutti i controlli di `tools/modeltest.js` e `tools/guidecheck.js` diventano casi Vitest e restano verdi da v0.1 in poi. La PR del porting associa ogni vecchio nome di controllo al suo caso; il report di test ne riporta il numero.
- **Parità golden** (D-36): il codice originale della pagina gira in locale in una `vm` di Node su 20 storici sintetici. Gli input sintetici e gli output (id dei blocchi, modalità, dimensioni, E, milestone) sono committati in `tests/model/golden/` e confrontati con il porting nella CI delle PR. Le estrazioni casuali si confrontano come insiemi nel rispetto delle quote. L'esecuzione sullo storico del proprietario è locale; il suo hash di output va nel report di v0.1.
- **Test unitari**: `ability`, `fsrs`, `expected`, `select`, `goals`, `milestones`, `marks`, `draw`, ciascuno con casi calcolati a mano. Due casi di E calcolati a mano si scrivono prima del codice.
- **Invarianti di proprietà**:
  - P(corretta) resta in [0,02, 0,98]; nessun NaN o Infinity per qualsiasi storico di risposte, anche vuoto.
  - A parità di orologio, una risposta corretta che non è un ripasso non abbassa la media a posteriori di g + ch + sub per quel sottoargomento; una sbagliata non la alza.
  - E è compreso tra 0 e 30; la probabilità di superare l'esame tra 0 e 1. Abbassare P(sbagliata) in un capitolo, con gli altri fissi, abbassa E e non abbassa la probabilità di superamento.
  - L'estrazione della scheda d'esame è sempre di 30 domande secondo la tabella delle quote, senza ripetizioni; in un capitolo con quota 2 le due domande hanno sottoargomenti diversi e figure diverse.
  - I limiti di selezione valgono in ogni blocco: al massimo 40% di ripassi; domande nuove da non più di 2 sottoargomenti, oppure da un solo capitolo; 10 domande.
  - Le date di scadenza FSRS non sono mai nel passato al momento della pianificazione; la stabilità è positiva; un tempo trascorso negativo vale 0.
  - Il pianificatore degli obiettivi non abbassa mai il traguardo. Una data irraggiungibile restituisce una o due opzioni, mai zero. Se minuti effettivi × giorni rimasti è inferiore alle ore necessarie, lo stato è irraggiungibile.
  - Stesso seed, orologio e storico danno lo stesso piano. Lo stato incrementale del motore è uguale a `replay` dello stesso log.
- **Confronto v0.2**: nuovo motore contro il pianificatore portato sugli stessi studenti simulati (sezione 5), più la tabella di ablazione.

### Backup, ripristino, migrazioni (test approfonditi)
- **Andata e ritorno**: esporta, svuota, importa. Uguali: eventi per (sid, seq), sessioni, test, preferenze, parole, e abilità, stato delle domande ed E dopo il replay allo stesso orologio (tolleranza 1e-9). Il piano di Oggi è lo stesso allo stesso orologio.
- **Backup golden**: una fixture con un evento "Non lo so" di v0.1.
- **Unione**: importare due volte lo stesso file non cambia nulla. Le sessioni si deduplicano per id. Le preferenze si uniscono chiave per chiave (le regole di `server.py`). L'importazione non sostituisce mai.
- **Ripristino sopra dati esistenti**: nulla di ciò che è già sul dispositivo va perso.
- **File non validi**: troncato, non JSON, forma sbagliata, vuoto, 0 byte, un file di una versione dell'app più recente. Ognuno viene rifiutato per intero con un messaggio semplice e il database resta invariato. Un file con una sola sessione non valida importa il resto, e il report indica cosa è stato saltato.
- **Ispezione**: `inspectBackup` non scrive nulla.
- **Migrazioni**: un database fixture congelato e un file di backup per ogni versione dello schema stanno in `tests/store/fixtures/`, a partire dalla prima versione distribuita. Ogni release deve aprire e importare tutte le fixture precedenti e arrivare allo schema attuale con lo stesso numero di eventi e la stessa E. Coperti anche: un aggiornamento bloccato (scheda vecchia aperta) e un database più recente dell'app.
- **Regola**: una PR che cambia lo schema Dexie o il formato di backup senza una nuova fixture e un test di migrazione viene respinta.
- **Scritture interrotte**: una sessione chiusa a metà conserva le risposte già date. Una scrittura fallita ripristina lo snapshot precedente.
- **Due finestre**: la seconda finestra riceve lo stato "già aperta" e non scrive nulla.

### UI (test leggeri): i 6 percorsi
Ognuno parte da un profilo del browser nuovo.
1. **Primo avvio**: lingua → data e minuti → test iniziale (60) → risultato → Oggi. Inoltre: fermarsi prima di 25 risposte → Oggi con "Finisci il test iniziale"; fermarsi dopo 25 → Risultato con un intervallo; al massimo 4 azioni fino alla prima domanda. Smoke (forma breve: interruzione a 25).
2. **Studio e simulazione**: blocco di esercizi con esito e Perché, pausa e ripresa, un cambio di dimensione del testo → simulazione d'esame (30, timer, conferma della consegna, tempo scaduto con `page.clock`, "Esci dalla simulazione", riapertura prima e dopo la scadenza) → riepilogo. Eseguito solo con la tastiera (Tab e Invio).
3. **Backup**: salva → azzera → Benvenuto → "Ho una copia salvata" → ripristina → Oggi; progressi e piano sono tornati. Smoke.
4. **Cambio lingua**: IT ↔ EN durante lo studio; progressi conservati; le domande restano in italiano; nessun testo inglese nella simulazione o nel test iniziale. "Questa spiegazione sembra sbagliata" nasconde il Perché e non invia nulla.
5. **Offline**: attendere "Pronta per l'uso senza internet", andare offline, ricaricare, finire un blocco di esercizi. Il log di rete contiene solo host consentiti (vedi sotto). Un'esecuzione con rete rallentata verifica che "Comincia" del test iniziale aspetti le figure. Smoke.
6. **Data irraggiungibile**: data d'esame troppo vicina per i minuti impostati → avviso semplice con le sue opzioni; il traguardo non viene abbassato; "Studia N minuti" cambia i minuti; "Tieni il mio piano" lascia la riga di stato su Progressi; una data passata ne chiede una nuova.

I percorsi verificano ruoli e testo visibile, non classi CSS. Il test iniziale è guidato da uno script di risposte con seed, così un'esecuzione dura pochi secondi.

**Verifiche sull'albero di accessibilità** (nei percorsi 1 e 2): testo dell'esito nella live region una volta per risposta; timer annunciato a 5:00 e 1:00; nomi dei pallini della simulazione; focus su "Avanti" dopo una risposta; i tasti delle lettere non fanno nulla fuori dal gruppo di risposta.

**Host consentiti** (D-27): l'origine dell'app stessa; nell'app Windows, l'host di GitHub Releases solo per il controllo degli aggiornamenti. Qualsiasi altra richiesta è un difetto S1. La issue precompilata contiene solo id della domanda, nome del pacchetto, lingua e versione dell'app (verificato).

### Configurazione di Playwright
- Gira solo in WSL, contro `vite preview` sul loopback di WSL. Non su Windows (il TCP di loopback non funziona su questo PC).
- `@playwright/test` è fissato a **1.48.2**, che corrisponde al Chromium già presente in `~/.cache/ms-playwright` (`chromium-1140`), quindi in locale non si scarica nulla. La CI installa il proprio Chromium (`npx playwright install --with-deps chromium`), in cache per versione di Playwright.
- Il percorso 5 richiede il service worker, quindi gli e2e girano sempre sull'app compilata.
- L'app Windows installata viene pilotata solo in CI (`windows-smoke`, D-08). Le sue schermate di aggiornamento e l'helper di
  Informazioni (`tests/windows/about.ts`) girano anche nel browser su un ponte Tauri finto (`tests/e2e/windows-app.spec.ts`),
  così ogni passo di aggiornamento è provato su Linux prima di un tag.

### Passi del rilascio Windows (dalla v0.6.0; D-08, D-54, D-59)

Una riga per ogni nome di passo in `release.yml`. Un passo fallito fa fallire il suo job; `publish` richiede `windows`,
`windows-smoke` e la prova generale (quando gira), quindi la Release resta in bozza. Il Tester legge l'esecuzione del tag
contro questa tabella per il GO. I nomi dei passi restano in inglese, come nel workflow.
Il commit di rilascio imposta la versione in `package.json`, `package-lock.json` e `src-tauri/Cargo.toml` (`Cargo.lock` non è
nel repo); `tauri.conf.json` legge `package.json` (D-61).

| Job | Passo | Accettazione | Passa quando |
|---|---|---|---|
| `windows` | Tag matches tauri.conf.json version; Installer size check (15 MB) | W1 | Le versioni coincidono; l'installer NSIS è al massimo 15 MB |
| `windows-smoke` | W2.2 W2.3 manifest asInvoker, WebView2 bootstrapper, size | W2.2, W2.3 | `mt.exe` legge `asInvoker`; lo script o le stringhe dell'installer contengono `MicrosoftEdgeWebview2Setup`, altrimenti il plugin di download NSISdl è in `$PLUGINSDIR` (D-62); sotto i 15 MB |
| `windows-smoke` | W2.1 silent install (setup.exe /S); W2.1 per user, nothing in Program Files or HKLM | W2.1 | Uscita 0; l'exe in `%LOCALAPPDATA%\Via Libera` con la versione del tag; voce di disinstallazione in HKCU; niente di nuovo in Program Files o nelle chiavi HKLM |
| `windows-smoke` | W2.4 journey 1 short | W2.4 | Lingua, test iniziale chiuso a 25, Risultato, Oggi, un blocco di esercizi; finestra almeno 1024×640 (la misura di partenza 1100×680 è in `tauri-conf.test.ts`) |
| `windows-smoke` | W2.5 journey 3 with the native dialogs (5 runs) | W2.5 | Gira dopo W2.9, così un'esecuzione fallita non trascina gli altri passi W2 (D-61). Salva una copia, Cancella tutti i progressi, ripristina con le finestre Salva e Apri; numero di risposte e piano uguali. 5 esecuzioni; il riepilogo dà quante passano. 2 o più errori su 5 fanno fallire il job (scatta la regola di ripiego D-08). 1 errore è un avviso e un difetto; le righe D-08 sotto coprono la parte dei dati |
| `windows-smoke` | D-08 reinstall, record the answers | D-08 | Si salvano il numero di risposte (più di 0) e il piano di Oggi; se W2.5 ha lasciato l'app sul Benvenuto, prima si danno di nuovo delle risposte |
| `windows-smoke` | W2.6 offline practice block, the launch check runs and fails silently | W2.6 | Con la regola del firewall e `updateCheckedOn` cancellato, il controllo all'avvio parte (il giorno viene salvato di nuovo), Informazioni dice "Controllo non riuscito", un blocco finisce, Oggi senza avvisi né alert |
| `windows-smoke` | W3.3 About, Check for updates (real endpoint) | W3.3 | Il passo interroga prima l'indirizzo. HTTP 200: "Hai già l'ultima versione."; altrimenti solo "Controllo non riuscito" (riepilogo: indirizzo reale non provabile prima del primo rilascio). Nessun alert |
| `windows-smoke` | W2.8 window title and single instance | W2.8 | Titolo "Via Libera"; un secondo avvio lascia un solo processo (il primo piano non è provato) |
| `windows-smoke` | W2.9 frozen origin | W2.9 | L'origine della pagina è `http://tauri.localhost` |
| `windows-smoke` | W2.7 allowed hosts over the whole run | W2.7 | Ogni richiesta registrata è l'origine dell'app, l'IPC di Tauri, `data:` o `blob:`. Ogni passo ricarica l'app a registro acceso, quindi ogni avvio è registrato |
| `windows-smoke` | Silent uninstall keeps the data | W2.1 | Exe e voce di disinstallazione spariti; `%LOCALAPPDATA%\it.vialibera.app` ancora presente |
| `windows-smoke` | D-08 reinstall, install again; D-08 reinstall, the same answers and plan | D-08 | Lo stesso installer reinstalla per utente; numero di risposte e piano di Oggi uguali a quelli salvati |
| `update-rehearsal` | Build A and B; Serve the update folder; Install A | W4a | Le due build esistono (cambiano solo indirizzo, flag di trasporto e versione); A si installa per utente |
| `update-rehearsal` | Seed 50 answers in A | W4a | 50 eventi; testo di Progressi ed esito del controllo all'avvio salvati in `state.json` |
| `update-rehearsal` | Negative control (another file's signature) | W4a | Informazioni offre B; "Aggiorna" finisce in "L'aggiornamento non è riuscito"; versione, 50 risposte e Progressi invariati; A ancora installata |
| `update-rehearsal` | The update A to B; B is installed per user | W4a | A viene riavviata, Informazioni offre B dal ritrovamento del giorno ("Aggiorna", niente "Cerca aggiornamenti"); "Aggiorna" chiede di nuovo e installa B; Informazioni mostra B con le stesse 50 risposte e Progressi; HKCU ed exe dicono B |
| `update-rehearsal` | Rehearsal summary | W4a | Stampa A verso B, eventi ed esito del controllo all'avvio |
| `publish` | Required assets; latest.json matches the tag and its signature verifies | W1 | Installer, `.sig` e `latest.json` nella bozza; la firma si verifica con la chiave pubblica di questo tag |
| `publish` | Stable installer name ViaLibera-setup.exe, byte-equal; Undraft; The stable link reaches the installer (W5) | W1, W5 | SHA-256 uguali; Release pubblicata (`-rc`: pre-release); il link fisso risponde 200 con la dimensione dell'installer (non su `-rc`) |
| `publish` | SHA256SUMS on the Release | W4b, D-61 | `SHA256SUMS` (installer con versione e installer fisso) è un asset della Release e coincide con il file scritto nel passo prima |
| `update-proof` | Download the published installer of the previous release and check its SHA-256 | W4b | L'hash coincide con quello dell'asset `SHA256SUMS` della versione precedente; per una versione senza quell'asset, con quello dell'artefatto `release-hashes` della sua ultima esecuzione completata che lo ha (D-61) |
| `update-proof` | This release's latest.json verifies against the previous release's pubkey; a flipped byte does not | W4b | Si verifica; la copia con un byte cambiato no |
| `update-proof` | Install the previous release; Seed 50 answers | W4b | La versione precedente si installa per utente; 50 eventi; esito del controllo all'avvio salvato (di norma ha già trovato questa versione) |
| `update-proof` | About, Update (real endpoint); The new version is installed per user | W4b | La versione precedente viene riavviata, Informazioni offre questa versione, "Aggiorna" la installa; stesse 50 risposte e Progressi; HKCU ed exe dicono la nuova versione |
| `update-proof` | Proof summary | W4b | Stampa da e a, eventi ed esito del controllo all'avvio |

## 3. Cosa gira dove

| Quando | Cosa | Tempo previsto |
|---|---|---|
| In locale (WSL), dal tester | Vitest completo con calibrazione, tutti i 6 percorsi, controlli di layout, screenshot. Eseguito per ogni PR che tocca `src/model`, `src/store` o `src/ui`; il riepilogo si allega a ogni tag di milestone. | 6–8 min |
| CI su PR (Linux) | Job `gate` (status obbligatorio): passa subito con modifiche solo alla documentazione, altrimenti richiede `check`: typecheck, lint, Vitest `model` + `store` + bench, `content:check`, `vite build`, controllo delle dimensioni. Percorsi: `src/**`, `content/**`, `tools/**`, `tests/**`, `package*.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.*`, `index.html`, `public/**`, `src-tauri/**`, i file dei workflow. Un'esecuzione rapida di calibrazione con 40 studenti, solo report, quando cambiano `src/model/**`, `content/priors.json` o `tools/simulate/**`. Esecuzioni precedenti annullate; cache npm. | ~3 min |
| CI su main | Stessi controlli, build web, controllo delle dimensioni, sito caricato come artifact. **Nessun deploy.** | ~4 min |
| CI su tag di versione | `verify` (controlli + esecuzione delle soglie della sezione 5, tabella nel riepilogo del job) → `smoke` (percorsi 1, 3, 5 sull'artifact compilato); dalla v0.6.0 (D-26) anche build `windows` (una Release in bozza) → `windows-smoke` → `update-rehearsal` (se il piano lo prevede) → `publish` → `update-proof` (se il piano lo prevede). `meta` legge il piano da `.github/scripts/release-plan.mjs` (D-59). Deploy su Pages per i tag da v0.5.0 che non sono `-rc`, dopo `publish` sui tag Windows. Righe in "Passi del rilascio Windows" qui sotto. | ~30 min; ~85 min con la prova generale |
| Manuale `e2e-manual.yml` | E2E completo (6 percorsi), controlli di layout ed esecuzione delle soglie. Obbligatorio prima della RC e prima della release. | ~12 min |

I tempi rispetto ai budget del PRD (avvio a freddo, dalla risposta all'esito) si misurano in locale in WSL con CPU rallentata 4×, mediana di 5 esecuzioni, riportati a ogni milestone e vincolanti alla RC e a v1.0.

## 4. Revisione di screenshot e layout
- FE fornisce una rotta solo di sviluppo `#/dev/gallery` che mostra ogni schermata e stato da fixture con seed.
- **Controlli automatici** su ogni voce della galleria a 1280×800, 1024×640, 1366×625 e 390×844, in IT ed EN: nessuno scorrimento orizzontale, il pulsante principale nella finestra visibile, al massimo un pulsante pieno, pulsanti di risposta alti almeno 56px e visibili.
- **Fixture di ingombro** (D-11): la domanda più lunga con la figura più alta, a ciascuna delle 3 dimensioni del testo, a 1280×800 e 1024×640: domanda, figura (almeno 180px) ed entrambi i pulsanti di risposta sono visibili prima di rispondere. A 1024×640 con zoom al 200% nulla è tagliato o coperto.
- **A occhio** (Tester, poi UX), solo stati predefiniti, a **1280×800** e **1024×640**, IT ed EN, tema chiaro; tema scuro per Esercizi, Simulazione e Oggi: nessun testo tagliato o sovrapposto, anello di focus visibile, VERO e FALSO hanno lo stesso aspetto, verde e rosso solo nell'esito. Lo SME giudica una figura di incrocio e una di pannello integrativo a 1024×640 con la dimensione del testo più grande.
- Salvati in `tests/e2e/screens/<milestone>/` (ignorati da git; un foglio provini si allega al report). Nessuna soglia di differenza per pixel in v1. Revisione a ogni milestone da v0.3.
- Accessibilità alla RC: scansione axe su ogni schermata (nessun problema serio o critico), passaggio solo da tastiera (percorso 2), dimensione del testo a tutti e 3 i livelli.

## 5. Soglie di qualità (l'unica definizione, D-07)

PRD e TECH-DESIGN-BE rimandano qui e non riportano numeri propri.

**Dati**: `tools/simulate` con seed fissi, 30 giorni di studio per studente. I veri parametri del simulatore sono nascosti al motore. Il Tester è responsabile di `tests/calibration/personas.ts` e di un insieme di seed tenuto da parte, mai usato per la messa a punto; le soglie girano su questo.

| Insieme | Personas | Studenti | Uso |
|---|---|---|---|
| Soglia | principiante, chi riprende a studiare, chi legge con fatica (italiano debole), debole nei segnali, chi dimentica in fretta, irregolare | 50 ciascuno = 300 | Tutte le soglie |
| Risposte a caso | chi usa molto "Non lo so", chi tira a indovinare e non lo usa mai | 50 ciascuno | ECE ≤ 0,08 ed entrambe le soglie su E |
| Stress | prior sbagliati per una caratteristica; una curva dell'oblio diversa con prior spostati; nessuna gerarchia | 50 ciascuno | Riportato; limite ECE ≤ 0,10 |
| Rapido | le 6 personas della soglia | 40 in tutto | CI delle PR, solo report |

| Soglia | Definizione | Limite |
|---|---|---|
| Errore di calibrazione (ECE) | P(corretta) prevista prima di ogni risposta contro l'esito, 10 classi di uguale numerosità, dalla 61ª risposta in poi | ≤ 0,05 complessivo; ≤ 0,08 per persona; ≤ 0,08 sulle sole domande seguite (ripasso) |
| Log-loss | Contro l'accuratezza cumulata dello studente, e contro i `chapterRates` precedenti | Inferiore a entrambi |
| E vs simulazioni | Media di \|E − media degli errori in 20 simulazioni d'esame generate dal simulatore\| sui punti di controllo | ≤ 1,5 |
| E vs realtà | Media di \|E − vera E simulata\| | ≤ 1,0 |
| Guadagno del motore | Vera E dopo gli stessi minuti, nuovo motore contro il porting | Più bassa in media e in almeno 5 personas su 6 |
| Data irraggiungibile | Verità di riferimento: ai minuti indicati, la vera E dello studente alla data dell'esame è sopra 1,8 | Recall ≥ 0,95, precisione ≥ 0,7; ogni caso che richiede più di 1,5 × le ore disponibili viene segnalato (100%) |
| Obiettivi giornalieri | Quota di giorni di studio in cui l'obiettivo proposto viene completato | 75–90% per persona |
| "Prenota l'esame" | Quota di studenti che vedono questa tappa e superano in quel momento una simulazione d'esame nel simulatore | ≥ 85% |

Note:
- Una sola simulazione da 30 domande con E vicina a 3 ha un errore assoluto di circa 1,3 per puro caso. Il confronto tra E e le singole simulazioni si riporta soltanto, non è vincolante.
- Riportati, non vincolanti: quota di vittorie del motore per esecuzione; recall e precisione sulle date irraggiungibili per persona; quanto spesso il capitolo davvero più debole è tra i 3 mostrati nel Risultato (sotto il 60% il Risultato passa a 6 aree fisse, D-04); la tabella di ablazione a v0.2 (D-22).
- Un avviso di data irraggiungibile mancato in un caso unitario costruito a mano è S1. Un errore statistico entro il limite non è un difetto.
- Lo storico reale del proprietario si esegue in locale e si riporta soltanto.
- Un grafico di affidabilità e la tabella delle soglie vanno in ogni report da v0.2.
- L'esecuzione delle soglie fa parte di `release.yml` (`verify`) e di `e2e-manual.yml`. Una soglia non superata è bloccante.
- La ripetizione simulata dopo una simulazione d'esame (`TUNE.errStep`) è spenta nelle esecuzioni delle soglie di rilascio e accesa in entrambi i bracci dell'ablazione D-57 (D-58). Accesa, la base 1.000.000 non supera due righe dell'insieme obiettivo, e senza di essa la pendenza di calibrazione è circa 1,22-1,26. Le soglie possono quindi essere ottimiste per chi fa la ripetizione (DEF-45). Il job `web` del tag esegue i test unitari con `VL_TIMING_SCALE=3` (D-61); la CI di Main mantiene i tempi normali.
- Le note di rilascio dicono che il motore è stato verificato solo su studenti simulati.

## 6. Report go/no-go

Un file per milestone: `docs/test-reports/<version>.md`.

```
# Test report: <version>  (<date>, commit <sha>)
Verdict: GO / GO with conditions / NO-GO

## "Done when" from PLAN (as changed by DECISIONS)
| Criterion | Evidence | Pass? |

## Results
| Suite | Passed | Failed | Skipped | Time |
(Vitest model, store, benches, calibration; e2e journeys 1–6; content checks; ported-check count)

## Gates (from v0.2)
| Gate | Value | Limit | Pass? |   + reliability plot, link to the CI run

## Budgets
Sizes (CI). Timings: median of 5, 4x throttle (gated at RC and v1.0).

## Screenshots and layout checks (from v0.3)
Sizes and languages reviewed; issues found.

## Windows (from v0.6)
The tag run's Windows jobs, step by step against "Windows release steps" (section 2): `windows-smoke`, `update-rehearsal` (on `-rc` tags and while no release of the minor is published), `update-proof` (on the next patch); one manual PWA install (v0.5).

## Content (SME)
Audit files and results. "MIT list page checked on <date>, source" (every deployed release).

## Defects
| Id | Severity | Title | Status |
Open blockers: <n>   Open majors: <n>

## Not tested, and why
## Risks accepted (who accepted)
## Conditions for GO, if any
```

Regole: un test saltato si elenca con un motivo. La sezione "Not tested, and why" non resta mai vuota: se non c'è nulla da segnalare, lo si scrive. Il PO approva solo con GO, oppure con condizioni che abbiano un responsabile e una milestone. Ogni report elenca "nessun test con studenti reali" tra i rischi.

## 7. Gravità dei difetti

| Gravità | Significato | Esempi |
|---|---|---|
| **S1 Bloccante** | Perdita di dati, informazioni sull'esame sbagliate, violazione della privacy, o l'app non si può usare | Il ripristino perde o corrompe i progressi; una migrazione fallisce; chiave di risposta sbagliata o regola d'esame sbagliata (30 domande, 20 minuti, al massimo 3 errori); un Perché che contraddice la risposta ufficiale o descrive male una figura; una richiesta a un host fuori dalla lista consentita; l'app non si avvia, non si installa o non funziona offline; un percorso non si può completare; una soglia della sezione 5 non è superata; data irraggiungibile non segnalata in un caso unitario, o traguardo abbassato di nascosto; dati personali nel repo |
| **S2 Grave** | Una funzione principale è sbagliata ma c'è un modo per aggirarla, e nessun dato va perso | Il piano ignora un capitolo debole; un Perché scarno o poco chiaro; focus da tastiera intrappolato in una schermata; testo tagliato a 1024×640; scorrimento orizzontale a 390×844; un budget di tempo mancato prima della RC; traduzione mancante in una schermata principale |
| **S3 Minore** | Piccolo, estetico, raro | Spaziature, un refuso, una dissolvenza lenta |

Regole di rilascio:
- **S1**: blocca ogni tag di milestone. Veto del Tester. Nessuna eccezione, nessun "problema noto".
- **S2**: nessuno aperto alla RC o a v1.0. Le milestone precedenti possono portarsi dietro un S2 se il PO lo accetta nel report con una milestone di correzione.
- **S3**: va nel backlog.
- I difetti di accuratezza dei contenuti sono valutati dallo SME; un veto dello SME vale come S1.
- Un test instabile è un difetto (S2). Si corregge o si elimina entro la milestone; non si rilancia finché non diventa verde.
- I difetti sono issue GitHub con etichetta `S1`/`S2`/`S3`, con un titolo che descrive ciò che vede l'utente.

## 8. Giro di usabilità simulato (v0.9)

Sei agenti persona: Giulia (IT), Arjun (EN, italiano debole), Marco (poche competenze digitali), Elena (solo tastiera), uno studente che riprende a studiare, un principiante EN. Ognuno riceve gli screenshot di un percorso Playwright su primo avvio, un blocco di esercizi e una simulazione d'esame.

- Ogni schermata ha un compito con una risposta verificabile dal solo screenshot, per esempio: "Cosa premi adesso?", "Sei pronto per la tua data?", "Dov'è finita la tua copia salvata?", "Questa simulazione è stata conteggiata?".
- Una risposta sbagliata o incerta è un problema "confuso". Un compito che non si può completare è "bloccato".
- Si contano i clic, non i secondi.
- Limiti: gli agenti non si confondono come le persone e non possono giudicare uno screen reader. Il report e le note di rilascio lo chiamano giro simulato, non test con utenti.
