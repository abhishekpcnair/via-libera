[English](../PRD.md) · **Italiano**

# Via Libera: requisiti di prodotto (v1)

Responsabile: PO. Fonte del perimetro: `docs/PLAN.md`. Questioni risolte: `docs/DECISIONS.md` (D-nn sotto).

## 1. Visione
Un allenatore gratuito per l'esame di teoria della patente B, che anche chi non ha competenze tecniche può avviare in pochi clic, senza account e, una volta installato o caricato, senza internet.
Trova dove l'allievo sbaglia, investe i suoi minuti dove si concentrano gli errori d'esame e gli dice con onestà se la data dell'esame è raggiungibile.

L'esame: 30 domande a risposta vero o falso in italiano, 20 minuti; si passa con al massimo 3 errori.

Priorità, in ordine: onesto (le previsioni corrispondono ai risultati delle simulazioni; l'asticella non si abbassa mai di nascosto), raggiungibile, privato, semplice.

**Pronto** (D-05): errori d'esame attesi (E) non superiori a 1,8. "Prenota l'esame" richiede anche che il limite superiore dell'intervallo sia al massimo 3,0 e che le ultime 3 simulazioni, svolte in 3 giorni diversi, abbiano ciascuna al massimo 2 errori. Ogni numero mostrato dall'app è una stima ed è formulato come tale.

## 2. Personas
| # | Persona | Bisogni |
|---|---|---|
| P1 | **Giulia, 18 anni**, italiana, primo tentativo, 8 settimane all'esame, usa il portatile di famiglia | Un piano giornaliero che riesce a portare a termine; sapere quando è pronta |
| P2 | **Arjun, 31 anni**, vive in Italia, italiano B1, guida bene, sbaglia per come sono formulate le domande | Significato in inglese e Perché, parole trappola, un elenco di parole |
| P3 | **Marco, 44 anni**, bocciato due volte, poca fiducia, poche competenze digitali, vecchio portatile Windows | Nessuna configurazione, testo grande, nessun rimprovero, piccoli successi |
| P4 | **Elena, 27 anni**, ipovedente, usa la tastiera e un ingranditore dello schermo | Uso completo senza mouse, con zoom al 200%; esito e timer annunciati |

Il giro di usabilità (US-17) ne usa sei: queste quattro, più un allievo che riprende dopo una pausa e un allievo di lingua inglese al primo tentativo.

## 3. Perimetro
**Nella v1**
- Web app (PWA installabile, GitHub Pages) e installer per Windows (Tauri 2, non firmato).
- Interfaccia in italiano o inglese; le domande sono sempre in italiano.
- Banca dati: il listato ministeriale 2021, 6.984 domande. Conteggi ed esclusioni: `EXAM-AND-CONTENT.md` sezione 4.
- Primo avvio: lingua, data e minuti, verifica iniziale adattiva di 60 domande (si può chiudere prima; nell'app si chiama "Test iniziale"), risultato, Oggi.
- Piano giornaliero, esercitazione, simulazione d'esame a tempo, riepilogo, errori, parole, progressi, regole di un argomento, impostazioni.
- Motore di apprendimento sul dispositivo: abilità per sottoargomento, ripetizione spaziata, errori d'esame attesi, criterio di selezione, pianificatore dell'obiettivo.
- Backup e ripristino su file.
- Aiuto e Informazioni: attribuzione, "non affiliato al Ministero", privacy, come ottenere l'app per Windows.

**Fuori dalla v1**
- Account, sincronizzazione tra dispositivi, qualsiasi server, statistiche d'uso (analytics), pubblicità, pagamenti.
- Qualsiasi IA in funzione dentro l'app.
- App per macOS, Linux, Android e iOS negli store. Sui telefoni la web app è "usabile, non ottimizzata" (D-11).
- Altre categorie di patente (AM, A, C, D, CQC) e il listato 2024.
- Altre lingue oltre a IT ed EN; un glossario in italiano semplice.
- Firma del codice; le 146 domande non verificate.
- Figure descritte per i lettori di schermo e lettura ad alta voce (backlog dopo la v1, D-12).
- I contenuti personali dell'app di origine: schede dei mazzi, etichette K/C/L/R/D, importazione SIDA, la dicitura "Revenge", incolla immagine e qualsiasi importazione del vecchio `db.json` dentro l'app.

## 4. User stories
Ogni storia è una PR. I criteri sono verificabili con Vitest, Playwright o una revisione indicata.

### v0.1 Port
Perimetro (D-36): il modello, lo store e le schermate che servono a queste tre storie.

**US-01 Esercitarmi con la banca dati.**
- Una sessione di esercitazione di 10 domande va dall'inizio al riepilogo su un profilo nuovo.
- Ogni risposta viene salvata con id della domanda, risposta, correttezza, tempo e id della sessione.
- Tutti i controlli di `modeltest.js` e `guidecheck.js` passano come casi Vitest; la PR del port associa ogni vecchio controllo al suo caso.

**US-02 Fare una simulazione d'esame.**
- Una simulazione ha 30 domande secondo la tabella delle quote e un timer di 20 minuti.
- Prima della consegna non compare alcun riscontro né aiuto in inglese.
- A 0:00 la simulazione si consegna da sola; le domande senza risposta contano come errori.
- Non c'è pausa. "Abbandona la simulazione" chiede conferma una volta; una simulazione abbandonata non compare nel grafico delle simulazioni, ma le sue risposte alimentano comunque il motore.
- Chiusa a metà: se riaperta prima della scadenza riprende, ma il tempo nel frattempo ha continuato a scorrere; dopo la scadenza la simulazione non viene conteggiata (D-34).

**US-03 Conservare i miei progressi.**
- Chiudere e riaprire l'app ripristina tutta la cronologia e una sessione non finita.
- La sequenza esporta, cancella, importa restituisce lo stesso piano di Oggi alla stessa ora e lo stesso E (D-21, D-23).
- Importare due volte lo stesso file non aggiunge risposte duplicate. L'importazione unisce, non sostituisce mai.
- Un file che non è un backup, o che viene da una versione più recente, viene rifiutato e nulla cambia.
- Parità: il port corrisponde agli output di riferimento dell'app di origine su 20 cronologie sintetiche in CI; la cronologia del proprietario si verifica solo in locale (D-36).
- In Oggi compare un promemoria di backup (D-25, D-29).

### v0.2 Motore di apprendimento
Definizioni e valori dei gate si trovano solo in `TEST-PLAN.md` sezione 5 (D-07).

**US-04 Un piano mirato ai miei argomenti deboli.**
- Il gate "guadagno del motore" passa.
- In ogni blocco: i ripassi sono al massimo il 40%; le domande nuove provengono al massimo da 2 sottoargomenti, o da un capitolo.
- Ogni blocco ha un codice motivo e un argomento; ogni codice ha una frase IT e una EN (D-32).

**US-05 Una stima onesta della preparazione.**
- I gate di calibrazione e di E passano.
- La stima è `{mid, lo, hi}`; viene mostrato un intervallo ogni volta che `hi − lo > 2`.
- "Non lo so" non peggiora la stima più di quanto farebbe una risposta tirata a caso (D-06).

**US-06 Un obiettivo raggiungibile.**
- Quando la data non è raggiungibile, l'app lo dice chiaramente e propone una o due opzioni (aggiungere minuti fino a 120 al giorno; chiedere di spostare l'esame verso la data X) più "Mantieni il mio piano". Mai zero opzioni, mai un'asticella più bassa.
- La raggiungibilità usa i minuti che l'allievo studia davvero, appena esistono 5 giorni di studio (D-09). Caso unitario: pianificati 30, misurati 12, raggiungibile solo con 30 → non raggiungibile.
- I gate "data non raggiungibile" e "obiettivi giornalieri" passano.
- Se la data d'esame è già passata, l'app chiede una nuova data.

**US-07 Ripassi al momento giusto.**
- Ogni errore riceve una stabilità e una scadenza; le domande in scadenza compaiono nel piano successivo.
- Una risposta corretta a una domanda sbagliata in passato allontana la scadenza; una risposta sbagliata la avvicina.
- Lo stato del motore dopo esportazione e importazione è uguale a una riesecuzione delle stesse risposte (tolleranza 1e-9).

### v0.3 Nuovo design e primo avvio
**US-08 Primo avvio.**
- Al massimo 4 azioni dall'avvio alla prima domanda della verifica. Valori predefiniti: 30 minuti, nessuna data.
- La verifica ha 60 domande con VERO / FALSO / "Non lo so", mostra "12 di 60" e non dà riscontri.
- Da 25 risposte in poi l'allievo può chiudere la verifica e vedere un Risultato con un intervallo. Prima di 25, "Basta per ora" porta a Oggi.
- Dopo qualsiasi uscita dalla verifica esiste un piano; il suo primo passo è "Finisci la verifica" finché la verifica non è completata (D-03).
- La schermata di benvenuto ha "Ho una copia salvata"; un ripristino porta a Oggi (D-25).

**US-09 Un risultato che capisco.**
- Il risultato mostra la stima come in D-04, fino a 3 probabili argomenti deboli (capitoli), la riga delle ore e la frase dell'obiettivo.
- Sullo schermo non compaiono percentuali, codici, decimali o termini del modello.
- Un solo pulsante principale porta a Oggi.

**US-10 Il percorso di Oggi.**
- Oggi mostra passi numerati con solo il successivo aperto.
- Ogni passo completato termina con un solo pulsante "avanti".
- Durante una sessione la navigazione è nascosta. "Pausa" esce dall'esercitazione e dalla verifica, e la sessione riprende più tardi.
- Tre suggerimenti in linea compaiono alla prima visita e si possono rivedere da Aiuto (D-30).
- Si mostra al massimo un avviso alla volta (D-29).

**US-11 Errori, parole e progressi.**
- Errori elenca gli errori aperti per argomento, con gli argomenti ordinati per peso nell'esame × errori aperti; Parole è una sezione di questa schermata.
- Progressi mostra la strada delle tappe, i risultati delle simulazioni, le barre per argomento e lo stato dell'obiettivo.
- Ognuna di queste schermate ha uno stato vuoto con un'azione.

**US-22 Regole di un argomento.**
- Un passo di Oggi o una barra argomento in Progressi apre "Regole di questo argomento": una regola per scheda, un pulsante "Avanti" (D-33).
- Le regole sono mostrate nella lingua dell'interfaccia e segnalate come aiuto.

### v0.4 Due lingue
**US-12 Cambiare lingua.**
- Passare tra IT ed EN in Impostazioni conserva tutti i progressi e il piano corrente.
- Una regola di lint fa fallire la build su qualsiasi stringa d'interfaccia scritta direttamente nel codice.
- Le domande hanno `lang="it"` in entrambe le lingue d'interfaccia.

**US-13 Aiuto nella mia lingua.**
- Gli utenti EN vedono significato in inglese, glossario e Perché dopo aver risposto; niente di tutto ciò nelle simulazioni o nella verifica. I nomi dei capitoli appaiono in inglese con il nome italiano.
- Gli utenti IT vedono il Perché in italiano semplice e le spiegazioni in italiano delle parole trappola.
- Ogni Perché, significato e nota riporta la riga "scritto per questa app"; la risposta ufficiale è mostrata a parte (D-15).
- I controlli passano come in `EXAM-AND-CONTENT.md` sezione 8: il campione di 300 per file, più ogni Perché di una domanda con figura (D-13).
- `meaning`, `why.en` e `why.it` coprono ogni domanda. Un Perché nascosto o ritirato mostra solo la risposta ufficiale (D-14).
- "Questa spiegazione sembra sbagliata" offre per prima cosa "Nascondi questa spiegazione per me"; la segnalazione su GitHub è facoltativa e dice cosa invia (D-16).

### v0.5 Web
**US-14 Installare e usare offline.**
- Prove di installazione: manifest valido, service worker attivo, evento `beforeinstallprompt` generato, più un'installazione manuale da Edge o Chrome annotata nel rapporto di test.
- Una volta mostrato "Pronta per l'uso senza internet", tutti i percorsi, figure comprese, funzionano offline.
- Il registro di rete mostra solo host consentiti (D-27).

**US-15 Sapere cos'è.**
- Informazioni mostra l'attribuzione delle fonti, le licenze, "non affiliato al Ministero", la data dell'ultimo controllo del listato d'esame e una riga di contatto.
- La pagina sulla privacy dichiara in meno di 150 parole che nessun dato di studio lascia il dispositivo e cita il controllo degli aggiornamenti di Windows.
- "Scarica l'app per Windows" in Aiuto della web app mostra prima l'installazione dal browser, poi il pulsante dell'installer, ed entrambi gli avvisi di download come testo con immagini disegnate (D-28).

### v0.6 Windows
**US-16 Installare su Windows.**
- L'installer funziona per singolo utente senza privilegi elevati: file sotto `%LOCALAPPDATA%`, nulla a livello di macchina.
- L'app installata supera il percorso 1 (breve), il percorso 3 e un blocco di esercitazione offline sul runner Windows della CI.
- Un aggiornamento alla versione successiva si installa e conserva 50 risposte precaricate e lo stesso E; dimostrato dal workflow di aggiornamento manuale alla v0.6 e alla RC (D-08).

### v0.9 RC
**US-17 Usabile dalle personas.**
- 6 agenti persona completano ciascuno il primo avvio, un blocco di esercitazione e una simulazione, e rispondono alle domande del compito in `TEST-PLAN.md` sezione 8.
- Ogni problema valutato "bloccato" viene risolto; i primi 5 problemi "confuso" vengono risolti o registrati in DECISIONS.

**US-18 Accessibile.**
- Tutti i percorsi si completano solo con la tastiera (Tab e Invio); il focus è sempre visibile.
- L'esito viene annunciato una volta per risposta; il timer a 5 minuti e a 1 minuto dalla fine.
- I tasti lettera funzionano solo dentro il gruppo delle risposte e si possono disattivare (D-35).
- Tutto funziona con zoom al 200%; nulla è tagliato o coperto.
- I controlli automatici axe mostrano zero problemi gravi o critici su ogni schermata.

### v1.0
**US-19 Ottenere l'app.**
- Il README rimanda alla web app e alla sua pagina "Scarica l'app per Windows"; entrambi funzionano.
- L'installer si raggiunge dall'interno della web app in 2 clic.
- L'URL di Pages carica l'app; la GitHub Release contiene l'installer e le note.

### Trasversali alle milestone
**US-20 Impostazioni e azzeramento** (v0.3).
- Lingua, dimensione del testo (3 livelli), tema (Come il sistema, Chiaro, Scuro), minuti (da 10 a 120 a passi di 5), data dell'esame, scorciatoie da tastiera, backup, Aiuto e Informazioni, azzeramento.
- Le modifiche si applicano subito.
- L'azzeramento propone "Salva prima una copia" e richiede in ogni caso di digitare una parola.

**US-21 Aggiornamenti e inviti all'installazione** (v0.5, v0.6).
- "Nuova versione pronta" compare nello spazio avvisi di Oggi, mai durante una sessione.
- La scheda di installazione compare solo dopo 3 giorni di studio; "Non ora" la chiude per sempre.
- Un aggiornamento può portare un avviso sui contenuti, mostrato una sola volta (D-17).

## 5. Requisiti non funzionali
Questa tabella è l'unico gate di budget (D-10). `TECH-DESIGN-FE.md` contiene obiettivi di team più stretti.

| Area | Requisito |
|---|---|
| **Offline** | Pienamente usabile offline dopo il primo caricamento completo (web) o dopo l'installazione (Windows; l'installer può scaricare una volta un componente di Windows). Solo il controllo degli aggiornamenti e il link "segnala" usano la rete. |
| **Privacy** | Nessun account, nessuna telemetria, font ospitati in locale. Host consentiti: l'origine dell'app stessa e, nell'app per Windows, l'host delle GitHub Releases per il controllo degli aggiornamenti. I dati risiedono in IndexedDB; il backup è un file locale. I dati del proprietario non sono mai nel repository. |
| **Portatile vecchio** | Riferimento: 2 core, 4 GB di RAM, Windows 10, 1366×768. Avvio a freddo fino a una schermata interattiva in 3 s; dalla risposta all'esito in 100 ms. Misurato con rallentamento CPU 4×, mediana di 5 esecuzioni; riportato a ogni milestone, vincolante alla RC e alla v1.0. |
| **Calcolo** | Con 20.000 risposte salvate: piano di Oggi costruito in 500 ms, una risposta applicata in 50 ms, riesecuzione completa in 2 s. Benchmark Vitest con margine 5×, in CI. |
| **Accessibilità** | Contrasto WCAG 2.1 AA (verificato dai token); anello di focus da 2px; aree cliccabili da 44px (pulsanti di risposta 56px); 3 dimensioni di testo; preferenza per movimento ridotto rispettata; zoom al 200%; nessuno scorrimento orizzontale a 1024×640 né a 390×844. |
| **Dimensioni** | JS iniziale al massimo 300 KB gzip; cache offline completa al massimo 8 MB; installer Windows al massimo 15 MB. La CI fallisce se si supera un limite. |
| **Sicurezza dei dati** | Le migrazioni dello schema sono testate a partire da ogni versione pubblicata. Un'importazione rifiutata non cambia nulla. Viene richiesto `navigator.storage.persist()`. L'indirizzo web e l'origine desktop sono congelati una volta pubblicati (D-25). Può scrivere una sola finestra alla volta. |
| **Accuratezza dei contenuti** | Fa fede il testo ministeriale. Il testo di aiuto è segnalato come aiuto. Vale il veto dell'SME. |

## 6. Metriche di successo (senza analytics)
- **Gate del motore** (guadagno del motore, calibrazione, E, data non raggiungibile, obiettivi giornalieri, "Prenota l'esame"): come definiti in `TEST-PLAN.md` sezione 5.
- **Giro di usabilità**: zero problemi "bloccato" aperti.
- **Contenuti**: i controlli passano come in `EXAM-AND-CONTENT.md` sezione 8.
- **Parità**: parità con gli output di riferimento verde in CI.

## 7. Criteri di rilascio v1.0
Devono valere tutti; il Tester può porre il veto.
1. Ogni storia da US-01 a US-22 è accettata dal PO.
2. Tutti i gate in `TEST-PLAN.md` sezione 5 passano sul commit di rilascio (eseguiti da `release.yml`).
3. Suite e2e completa verde sulla web app compilata; smoke test Windows verde sull'app installata.
4. Nessun problema bloccante aperto nel rapporto go/no-go del Tester; nessun veto SME aperto; la riga dell'SME sul listato d'esame è compilata.
5. I budget di dimensioni e di calcolo passano in CI; i budget di tempo passano nei rapporti RC e v1.0.
6. Il tag `v1.0.0`, la GitHub Release con installer e manifest dell'updater e il sito Pages sono online e scaricabili.
7. Le note di rilascio elencano i rischi noti (installer non firmato, licenze delle figure, testi di aiuto scritti dall'IA, stime verificate solo su allievi simulati, domande con figura non utilizzabili con il solo lettore di schermo) e il backlog dopo la v1 (firma del codice, listato 2024, figure descritte e lettura ad alta voce, glossario in italiano semplice, altre lingue).
