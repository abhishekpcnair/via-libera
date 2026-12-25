[English](../DECISIONS.md) · **Italiano**

# Decisioni

Responsabile: PO. Una voce per ogni questione chiusa. Regole: l'SME ha il veto sull'esattezza dell'esame e dei contenuti, il Tester ha il veto sui blocchi di rilascio; negli altri casi decide il PO, scegliendo l'opzione più semplice che rispetta `PLAN.md`.

Id delle obiezioni: `po` B/M/m, `sme` S-nn, `ux` B/M/m, `qa` QA-nn; le obiezioni FE e BE sono indicate per argomento.
Quando una decisione modifica `PLAN.md`, la modifica è riportata anche nell'ultima sezione di PLAN.

Nota: le frasi dell'interfaccia tra virgolette restano nella lingua originale (sono la specifica del testo); dove la decisione dà anche la versione italiana, sono riportate entrambe.

## Round 1 (20/12/2026)

### D-01 Dimensione del database e id duplicati
- **Problema**: tre dimensioni diverse del database (6.953 / 186 esclusi; 6.984 / 146 + 9 duplicati) e una regola di build che fallisce sul database reale.
- **Pareri**: po B1, sme S-01/S-02/S-23, ux B2, qa QA-01, FE e BE hanno ricontato e concordano con l'SME. BE aggiunge che "tenere la prima riga" sceglie in silenzio il capitolo della coppia presente nei capitoli 15 e 16.
- **Decisione**: il database v1 ha **6.984** affermazioni = 7.139 − 146 non verificate − 9 righe duplicate. Ricontato dal PO: 3.504 vere, 2.856 nei capitoli sui segnali, 3.919 con figura. `build-content` elimina i duplicati in base a un file versionato `content-src/dedupe.json` (qid → `chapter:subtopic` mantenuto, scelto dall'SME; la coppia 15/16 resta nel capitolo 15). Fallisce su un duplicato non elencato lì o su uno con testo o risposta diversi. `content:check` verifica 6.984 righe, 25 capitoli, somma delle quote 30, 3.504 vere e nessun id duplicato. `manifest.json` registra i tre conteggi. Le Info non mostrano alcun conteggio. Il "186" di PLAN è superato.
- **Motivo**: veto dell'SME; un solo numero, contato sul file.

### D-02 Prove per la tabella delle quote
- **Problema**: la tabella delle quote è ripresa dalla circolare sul listato 2024, che la v1 non usa; 25 delle 1.830 affermazioni raccolte dalle simulazioni non corrispondono al database.
- **Pareri**: po M8, sme S-03 (bloccante), S-04.
- **Decisione**: prima della v0.2 l'SME conta le affermazioni per capitolo nelle 61 schede d'esame raccolte e scrive `docs/audits/quota-<date>.md`. La tabella è accettata se almeno il 95% delle schede ha esattamente 2 affermazioni in ciascuno dei cinque capitoli e 1 negli altri; altrimenti l'SME ricava la tabella dai conteggi e la registra qui. Lo stesso file classifica le 25 affermazioni senza corrispondenza; se più di 5 sono righe escluse, lo Step 0 (ricostruzione dal PDF) diventa obbligatorio nella v0.2. L'SME conferma anche che i 25 capitoli corrispondono uno a uno agli argomenti ministeriali. Le Info indicano la fonte della tabella.
- **Motivo**: veto dell'SME. La stima E, l'estrazione della simulazione e la selezione delle domande si basano tutte su questa tabella.
- **Modifica (22/12/2026, DEF-05)**, da `docs/audits/quota-2026-12-21.md` sezione 7, proposta dall'SME e chiesta dal Tester:
  - La tabella è accettata su prove documentali: la tabella della DG Motorizzazione per l'esame a 30 domande dal 20/12/2021, come pubblicata da SIDA, e la scheda di sintesi del MIT allegata alla circolare 19281 del 05/07/2024. Entrambe danno le stesse 25 righe: 2 nei capitoli ministeriali 5, 12, 13, 17 e 22, 1 negli altri, totale 30. Nessuna modifica al codice. Il veto S-03 dell'SME sulla tabella è ritirato.
  - Il conteggio sulle 61 schede raccolte non è più dovuto prima della v0.2 e non blocca più un tag. Si farà quando i dati saranno disponibili: le schede sono su un'altra macchina, non nella cartella sorgente presente qui. Resta dovuto come conferma. Responsabile: SME, con BE per l'abbinamento. Il proprietario del repo fornisce l'esportazione; l'SME aggiunge il risultato all'audit nella wave in cui arriva. Fino ad allora è indicato come aperto a ogni approvazione di rilascio.
  - La regola di accettazione non cambia: almeno il 95% delle schede con esattamente 2 affermazioni in ciascuno dei cinque capitoli e 1 negli altri. Se il conteggio non la rispetta, l'SME ricava la tabella dai conteggi e la registra qui.
  - Le 25 affermazioni senza corrispondenza vengono classificate nella stessa occasione. "Più di 5 righe escluse rende obbligatorio lo Step 0" resta valida, per la versione aperta in quel momento invece che per la v0.2.
  - Le schede sono dati personali di un solo studente. Nell'audit entrano solo i conteggi per capitolo; nessuna scheda e nessun elenco di affermazioni tratto da esse entra nel repo.
  - Già fatto per D-02: il file di audit e la conferma che i 25 capitoli corrispondono uno a uno agli argomenti ministeriali. L'osservazione a livello di riga (459 righe, 6,8%, sotto il titolo di un capitolo vicino nell'estrazione del 2021) resta aperta come Minore, per lo Step 0. Responsabili: SME e BE.
  - Testo: i conteggi prudenti di D-42 ("About N questions in the exam", "Usually 1 question in the exam") restano finché non c'è il conteggio sulle schede; poi diventano affermazioni semplici. Le Info indicano la fonte come "the ministry's table for the 30-statement exam in use since 20 December 2021" / "la tabella ministeriale per l'esame a 30 domande in uso dal 20 dicembre 2021" e mantengono "ancora in verifica su esami reali" finché non c'è il conteggio (FE). EXAM-AND-CONTENT sezione 2 cita prima la tabella di dicembre 2021, poi la scheda di sintesi del 2024 (SME).
  - A ogni rilascio l'SME rilegge la scheda di sintesi del MIT e la pagina del listato sul sito del MIT. Una data di avvio del listato 2024 non cambia la tabella.
  - Sostituisce l'ultima frase del punto sui conteggi d'esame di D-42: l'audit esiste e non blocca più il rilascio.
  - Motivo: due documenti indipendenti concordano su tutte le 25 righe e uno è del ministero. I dati per il conteggio oggi non sono raggiungibili, e una regola che non si può applicare non deve fermare ogni tag. Il rischio resta scritto: i conteggi poggiano su due documenti, non su schede contate.

### D-03 Primo avvio e uscita anticipata dal test iniziale
- **Problema**: un test iniziale di 60 affermazioni non può rispettare "piano entro 2 minuti"; non c'è un'uscita anticipata; la protezione delle route blocca chi studia dentro il test.
- **Pareri**: po B2, ux B1, FE, qa QA-10 vogliono tutti un'uscita dopo 25 risposte. Divergono prima delle 25: il PO va a Oggi, UX mostra una scheda "continua" con un link per saltare, FE e QA riprendono il test. sme S-19: 15 minuti sono troppo pochi per chi legge con difficoltà. SME: nessun test da 30 affermazioni.
- **Decisione**:
  - Nessun test breve separato (chiude OQ8). Lo stato del test è `none`, `partial` o `done`.
  - Da 25 risposte (una per capitolo) il pannello Pausa offre "See my result now": un Risultato con un intervallo, etichettato "A first guess".
  - Prima delle 25, "Stop for now" porta a Oggi con un piano predefinito pesato sulle quote.
  - In entrambi i casi il primo passo di Oggi è "Finish the check (12 of 60)" finché il test non è completato.
  - Le risposte del test contano per il primo giorno; Oggi mostra solo quello che manca (ux M5).
  - Testo introduttivo: "about 15 to 25 minutes; you can pause". Il test non mostra mai un orologio.
  - Criteri: al massimo 4 azioni dall'avvio alla prima affermazione del test; dopo qualsiasi uscita dal test esiste un piano. I criteri "2 minuti" e "1 minuto" sono eliminati (modifiche a PLAN v0.3).
- **Motivo**: decisione del PO: chi studia non resta mai bloccato, e una sola regola copre ogni uscita.

### D-04 Risultato: intervallo, argomenti più deboli, formulazione
- **Problema**: un solo numero dopo 60 risposte su 656 sottoargomenti promette troppo; "i 3 argomenti più deboli" è in gran parte frutto del caso; "About 7 errors today" si legge come errori fatti oggi.
- **Pareri**: sme S-06, ux M6, BE, po B2, qa QA-24. Regola dell'intervallo: "più largo di 2" (PO, UX, BE) oppure "3 o meno è un numero singolo" (SME, QA).
- **Decisione**:
  - `expected` restituisce `{mid, lo, hi}` (dal 10° al 90° percentile). L'interfaccia mostra un intervallo ogni volta che `hi − lo > 2`, qualunque sia il numero di risposte.
  - Titolo: "If you took the exam today: about 6 to 9 errors. You pass with 3 at most." / "Oggi faresti circa 6-9 errori. Si passa con al massimo 3." Oltre 10: "More than 10 errors. That is normal at the start."
  - Gli argomenti deboli nel Risultato sono capitoli, formulati come "likely weak so far", mostrati solo con almeno 3 risposte e 2 errori. La v0.2 riporta quanto spesso il capitolo davvero più debole è tra i 3 mostrati; sotto il 60% il Risultato usa 6 aree fisse.
  - Nessuna scheda di avviso sull'obiettivo nel primo Risultato; la riga dell'obiettivo è una frase semplice. La scheda può comparire in Oggi dal secondo giorno.
  - Nessun numero di errori viene mostrato prima che il test sia completato o chiuso in anticipo.
- **Motivo**: veto dell'SME contro le promesse eccessive; la regola più rigida sull'intervallo è anche la più semplice da testare.

### D-05 Cosa significa "pronto"
- **Problema**: il pianificatore punta a E = 1,8, le schermate dicono "3 o meno", e nessun documento definisce "pronto".
- **Pareri**: po M1 (E ≤ 1,8 e ultime 3 simulazioni con 3 errori o meno), qa QA-24 (E ≤ 1,8, estremo superiore della fascia ≤ 3,0, 2 simulazioni su 3 superate, soglia 85%), sme S-07 (mantenere la regola della fonte per "Book the exam": 3 simulazioni di fila con 2 errori o meno in 3 giorni; dire "punta a 2").
- **Decisione**:
  - Obiettivo del pianificatore: E ≤ 1,8 (`targetE`, costante). "Ore per essere pronto" significa ore per raggiungerlo.
  - "Book the exam" si raggiunge quando E ≤ 1,8, l'estremo superiore dell'intervallo è ≤ 3,0 e le ultime 3 simulazioni, in 3 giorni diversi, hanno avuto ciascuna 2 errori o meno.
  - Ovunque si mostri la preparazione: "To be safe, aim for about 2 errors or fewer in your mocks." / "Per stare tranquillo, punta a circa 2 errori o meno nelle simulazioni."
  - Prima di 5 giorni di studio la riga delle ore è etichettata "a first guess", con l'intervallo largo e nessuna data singola.
  - Soglia: almeno l'85% degli studenti simulati a cui viene mostrato "Book the exam" supera una simulazione simulata.
- **Motivo**: veto dell'SME sulla regola delle simulazioni; il Tester ha bisogno di una definizione per testare un falso "pronto".

### D-06 "Non lo so" e risposte date a caso
- **Problema**: "Non lo so" viene contato come errore, ma all'esame quella persona tirerebbe a indovinare e risponderebbe giusto una volta su due; le risposte azzeccate per caso chiudono gli errori; E è distorto.
- **Pareri**: sme S-05/S-14/S-22, BE, ux m4, po m9, qa QA-17. BE voleva "Non lo so" anche nell'esercitazione; SME e PO: solo nel test iniziale.
- **Decisione**:
  - "Non lo so" aggiorna l'abilità come "non sa" e non conta mai come svista di lettura. In E e nella probabilità di superamento, P(corretta) ha un minimo di 0,5. P è limitata a [0,02, 0,98].
  - Offerto solo nel test iniziale (chiude OQ4, OQ7). L'etichetta segue la lingua dell'interfaccia ("I don't know"); non è una dicitura dell'esame.
  - La scheda introduttiva e il Risultato dicono: "At the exam, a blank answer counts as an error."
  - Un errore tracciato si chiude dopo risposte giuste in 3 giorni diversi, oppure 2 giuste più 1 giusta su un'affermazione gemella con risposta opposta (e stabilità ≥ 21 giorni).
  - Le voci "Non lo so" del test entrano nel ripasso etichettate "new to you", non come errori.
  - Le risposte lente si valutano sul tempo per carattere; mai classificate "Hard" solo in base al tempo nelle prime 100 risposte.
  - La formula del ricordo si sceglie nella v0.2 sul simulatore tra `R + (1−R)·σ` e `max(σ, 0.5 + 0.5·R)`, con una soglia sulle voci tracciate (D-07).
  - La verità del simulatore include le risposte date a caso, una persona-tipo con molti "Non lo so" e una che tira a indovinare.
- **Motivo**: veto dell'SME. L'onestà non deve essere penalizzata, ed E non deve essere ottimista sulle voci sbagliate.

### D-07 Un'unica definizione delle soglie di qualità
- **Problema**: studenti, personas, bin, guadagno del motore, data irraggiungibile e obiettivi giornalieri sono definiti in tre o quattro modi.
- **Pareri**: po B3, sme S-15, ux M20, qa QA-03/QA-05/QA-12/QA-21, FE, BE. Tutti d'accordo su una sola tabella nella sezione 5 di TEST-PLAN. I numeri divergono (300, 500, 600 studenti; recall per la data irraggiungibile da 0,8 a "zero casi mancati").
- **Decisione**: la sezione 5 di TEST-PLAN è l'unica definizione; PRD e TECH-DESIGN-BE vi rimandano e non riportano numeri.
  - Personas di soglia (6): principiante, chi ritorna, chi legge con difficoltà (italiano debole), debole sui segnali, chi dimentica in fretta, irregolare. 50 studenti ciascuna (300), 30 giorni, seed fissi. Due personas che tirano a indovinare (molti "Non lo so", chi indovina) hanno come soglia ECE ≤ 0,08 e le soglie su E. Le personas di stress (prior sbagliati per una caratteristica, curva dell'oblio diversa, nessuna gerarchia) sono riportate con un limite di ECE 0,10.
  - Il Tester è responsabile di `tests/calibration/personas.ts` e di un insieme di seed tenuto da parte e non usato per la taratura.
  - ECE: 10 bin a massa uguale, previsioni fatte prima di ogni risposta, dalla 61ª risposta in poi: ≤ 0,05 complessivo, ≤ 0,08 per persona, ≤ 0,08 sulle sole voci tracciate. Log-loss sotto la baseline dell'accuratezza progressiva e sotto il vecchio `chapterRates`.
  - E: |E − media di 20 simulazioni simulate| ≤ 1,5 in media; |E − E vero simulato| ≤ 1,0 in media. Le singole simulazioni sono solo riportate.
  - Guadagno del motore: E vero più basso rispetto al port a parità di minuti, in media e in 5 personas su 6. La quota per esecuzione è riportata.
  - Data irraggiungibile: verità = lo studente simulato, ai minuti indicati, ha un E vero sopra 1,8 alla data dell'esame. Recall ≥ 0,95, precisione ≥ 0,7, riportati per persona. Ogni caso che richiede più di 1,5 × le ore disponibili è segnalato (100%). Un mancato rilevamento in un caso unitario costruito a mano è S1.
  - Obiettivi giornalieri: raggiunti nel 75–90% dei giorni per persona.
  - "Book the exam": D-05.
  - Dove: l'esecuzione delle soglie è in `release.yml` `verify` a ogni tag e in `e2e-manual.yml`; la tabella va nel riepilogo del job. La CI delle PR esegue 40 studenti, solo report, quando cambiano `src/model/**`, `content/priors.json` o `tools/simulate/**`.
  - La v0.2 include una tabella di ablazione (motore completo, poi ogni parte disattivata). Una parte senza guadagno oltre il rumore dei seed viene disattivata per la v1 (D-22).
- **Motivo**: veto del Tester: una soglia deve passare o fallire senza discussioni. "Zero casi mancati" non si può testare su una previsione rumorosa, quindi i casi chiari hanno la regola del 100% e gli altri un limite sul recall.

### D-08 Installazione su Windows, smoke test e prova di aggiornamento
- **Problema**: PLAN v0.6 e PRD richiedono prove di installazione, smoke test e aggiornamento su Windows; nulla installa o pilota l'app.
- **Pareri**: po B4, qa QA-04, FE, BE d'accordo su un job Windows con installazione silenziosa e Playwright via CDP. Prova di aggiornamento: in ogni rilascio (QA), manuale alla v0.6 (BE), una coppia `-rc` (PO).
- **Decisione**:
  - `release.yml` riceve `windows-smoke` dopo la build Windows; `publish` dipende da esso. Passi: installazione silenziosa (`/S`); verificare i file in `%LOCALAPPDATA%`, nulla in HKLM o Program Files, manifest dell'installer `asInvoker`; avvio con `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`; Playwright `connectOverCDP`; percorso 1 (breve), percorso 3 e un blocco di esercitazione con il traffico in uscita bloccato.
  - Prova di aggiornamento: un workflow manuale `update-proof.yml`, eseguito alla v0.6 e di nuovo alla RC. Compila la versione +0.0.1 con l'endpoint dell'updater da una variabile di build, la serve da una cartella locale e verifica che 50 risposte predefinite e lo stesso E sopravvivano. Il log è allegato al report dei test.
  - "Nessuna richiesta di amministratore" diventa "installazione per utente senza elevazione" (ciò che viene testato).
  - Ripiego se l'aggancio CDP fallisce: si installa, si avvia, il titolo della finestra è presente, i dati sopravvivono a una reinstallazione; US-16 viene riformulata così e la lacuna è un rischio noto.
- **Motivo**: veto del Tester. Una build Windows in più per ogni rilascio raddoppierebbe il job più lento per una prova che serve due volte.

### D-09 Avviso sull'obiettivo e minuti effettivi
- **Problema**: "esattamente due opzioni" (PRD) contro due più "mantieni" (UI) contro una sopra i 180 minuti (BE); i minuti non possono memorizzare "50"; l'obiettivo giornaliero si riduce in silenzio; l'avviso compare su quattro schermate per sempre; "sposta la data" fa pensare che sia l'app a spostare l'esame.
- **Pareri**: po M2/m3/m4/m5, ux M3/M4, sme S-12, qa QA-05, FE, BE.
- **Decisione**:
  - Minuti: la Configurazione offre 15/30/45/60; le Impostazioni hanno un selettore da 10 a 120 a passi di 5.
  - Dopo 5 giorni di studio `planGoal` usa i minuti effettivi = il minore tra l'impostazione e la media giornaliera misurata negli ultimi 14 giorni di calendario (i giorni saltati contano 0). Lo stato riporta entrambi. Oggi lo dice una volta: "You planned 30 minutes a day and study about 12. At this pace you are ready around 20 April."
  - Irraggiungibile: una o due opzioni, mai zero, mai un obiettivo abbassato. "Study N minutes a day" solo quando N ≤ 120; sempre "Ask to move your exam to about 2 April" / "Chiedi di spostare l'esame verso il 2 aprile" con il testo d'aiuto "Your driving school can tell you if this is possible." Il pulsante cambia solo la data salvata nell'app. Link testuale: "Keep my plan".
  - Dopo "Keep my plan" la scheda si riduce a una riga di stato dell'obiettivo in Progressi, che dice sempre la verità. La scheda completa ritorna dopo 7 giorni o quando lo scarto cresce di 10 minuti al giorno o più.
  - Mostrato in Oggi e Progressi (e come frase nel Risultato), non nelle Impostazioni.
  - Una data passata mostra "Your exam date has passed" con un solo pulsante "Set a new date". Senza data si mostra "tra X e Y". `spareMinutes` è eliminato.
- **Motivo**: l'onestà è la prima priorità; l'SME è responsabile della formulazione sulla data d'esame; l'S1 del Tester ("mostrato come raggiungibile") non può verificarsi perché la riga di stato non si nasconde mai.

### D-10 Budget e macchina di riferimento
- **Problema**: due macchine e due insiemi di budget; le soglie sui tempi su runner condivisi daranno risultati instabili.
- **Pareri**: po M3 (200 KB / 7 MB), FE e qa QA-11 (vincono i numeri del PRD), BE (numeri FE), ux M10.
- **Decisione**: la tabella del PRD è l'unica soglia, sulla macchina del PRD (2 core, 4 GB, 1366×768). I numeri FE restano obiettivi del team.
  - Soglie di dimensione in `pr.yml` e `main.yml`: JS iniziale ≤ 300 KB gzip, precache ≤ 8 MB, installer ≤ 15 MB (verificato in `release.yml`).
  - I budget di calcolo sono benchmark Vitest su una fixture di 20.000 eventi con un margine di 5×: costruzione del piano ≤ 500 ms, aggiornamento per una risposta ≤ 50 ms, replay completo ≤ 2 s.
  - I tempi (3 s interattivo, 100 ms per l'esito) sono misurati in WSL con throttling della CPU 4×, mediana di 5 esecuzioni, riportati a ogni milestone e con soglia alla RC e alla v1.0.
- **Motivo**: veto del Tester sulle soglie instabili; due ingegneri su tre e il Tester hanno scelto i numeri del PRD.

### D-11 Dimensione della finestra e schermi stretti
- **Problema**: la finestra 1200×760 non entra nel portatile di riferimento; per i telefoni i documenti danno tre risposte diverse; lo zoom al 200% su 1024×640 dà un viewport di 512×320.
- **Pareri**: po M4, ux M10/M11/M14, FE (bloccante), qa QA-26.
- **Decisione**:
  - Finestra Tauri: 1100×680, limitata all'area di lavoro, dimensione e posizione ricordate, minimo 1024×640. Il layout basso (altezza ≤ 700px) è il layout desktop principale.
  - Un solo ripiego fluido sotto i 720px: colonna singola, margini di 16px, figura sopra l'affermazione, le schede vanno a capo su una seconda riga. Un solo breakpoint (720); quello a 1000 è eliminato. Chiude OQ1 come "funziona su telefono, non ottimizzato". Sotto i 600px il Benvenuto mostra una riga: l'app è pensata per lo schermo di un computer.
  - Controlli automatici a 390×844 su Benvenuto, Test iniziale, Esercitazione, Simulazione, Oggi: il percorso del primo avvio si completa, nessuno scorrimento orizzontale, pulsanti di risposta raggiungibili senza scorrere. Una violazione è S2.
  - La posizione fissa (barra della sessione, risposte, griglia di punti) si applica solo quando il viewport è alto almeno 560px; sotto, la pagina scorre.
  - La regola "senza scorrimento" copre affermazione, figura e pulsanti di risposta prima della risposta, a 1280×800 e 1024×640 con tutte e 3 le dimensioni del testo, testata con una fixture (affermazione più lunga, figura più alta). Dopo la risposta la pagina può scorrere e "Next" resta fisso. Il significato in inglese sta dentro il pannello dell'esito.
- **Motivo**: il layout più semplice che copre un telefono, una finestra piccola e lo zoom con una sola regola.

### D-12 Figure: dimensione, lightbox, testo alternativo, promessa di accessibilità
- **Problema**: le figure possono ridursi a 120px; il database non ha testo alternativo; il 56% delle affermazioni richiede una figura; a P4 è promesso l'uso completo con screen reader.
- **Pareri**: sme S-09/S-24, po M13, ux M13, FE (rilasciare 413 descrizioni verificate).
- **Decisione**:
  - Figura minima 180px. Ogni figura si apre ingrandita con un clic o Invio (Lightbox, Esc chiude) nel test iniziale, nell'esercitazione e nella simulazione. La revisione degli screenshot aggiunge una figura di incrocio e una di pannello a 1024×640 con la dimensione di testo più grande, valutate dall'SME.
  - La v1 promette uso solo da tastiera, zoom al 200%, esito e timer annunciati. P4 diventa un utente che usa la tastiera e l'ingranditore dello schermo. Le figure hanno un'etichetta neutra ("Figure" / "Figura").
  - Figure descritte e lettura ad alta voce vanno nel backlog dopo la v1; le note di rilascio dicono che le affermazioni con figura non sono utilizzabili con il solo screen reader.
- **Motivo**: veto dell'SME sulla leggibilità. Un testo alternativo per 413 figure che non sveli la risposta è un lavoro grande quanto la v1, senza un tester dietro.

### D-13 Verifiche dei contenuti
- **Problema**: il Perché delle affermazioni con figura è stato scritto partendo dalle descrizioni; la soglia del 2% ammette spiegazioni che contraddicono la risposta; un Perché sbagliato è classificato S2.
- **Pareri**: sme S-08/S-18, qa QA-14, po m18.
- **Decisione**:
  - Le 413 descrizioni delle figure vengono verificate per prime, con l'immagine aperta.
  - Ogni Perché di un'affermazione con figura (3.919 nel database v1) è controllato in entrambe le lingue con la figura aperta. Ogni file di verifica indica come il revisore ha visto la figura.
  - Classe A (contraddice la risposta o la regola, o descrive male una figura): zero in ogni campione di 300 e zero sulle affermazioni con figura; S1. Classe B (cambio di significato, suggerimento involontario, spiegazione scarna): al massimo 6 su 300; S2.
  - Un controllo automatico della polarità di ogni Perché rispetto alle risposte ufficiali segnala le voci per la revisione dell'SME.
  - Il PO pianifica la capacità della v0.4 attorno a questo lavoro.
- **Motivo**: veto dell'SME.

### D-14 Copertura dei pacchetti e Perché mancante
- **Problema**: una copertura del 99% lascia circa 70 affermazioni senza Perché; l'interfaccia non ha uno stato per questo caso.
- **Pareri**: sme S-17, qa QA-15, BE, po M6.
- **Decisione**: `meaning`, `why.en` e `why.it` coprono il 100% dei 6.984 id e non contengono altri id, altrimenti la build fallisce. `gloss` è esente. `manifest.json` elenca i pacchetti richiesti da ogni milestone (`lang/it` dalla v0.4). Il modello espone `hasWhy(qid, lang)`. Un Perché nascosto da chi studia o ritirato mostra "No explanation yet" con la risposta ufficiale e il link di segnalazione.
- **Motivo**: SME e Tester d'accordo.

### D-15 Il testo d'aiuto è indicato come tale; percentuali delle parole trappola
- **Problema**: il Perché scritto con l'IA si apre su una risposta sbagliata e sembra un fatto; "sempre: 71% falso" insegna una scorciatoia.
- **Pareri**: ux M7, sme S-16.
- **Decisione**: ogni Perché, significato in inglese e nota riporta la riga "Explanation written for this app. The official answer is above." La risposta ufficiale è mostrata a parte, in inchiostro, non nello stile blu dell'aiuto. Ogni voce sulle parole trappola mostra prima l'esempio vero, presenta la percentuale come "spesso falso, non sempre" e termina con "Non basta la parola: leggi tutta la frase." La verifica delle parole trappola controlla la riga.
- **Motivo**: accettata così com'è.

### D-16 "This explanation looks wrong"
- **Problema**: il link richiede un account GitHub e non dice cosa viene inviato.
- **Pareri**: po m13, ux M8, FE, qa QA-18.
- **Decisione**: il link apre un piccolo pannello. Prima azione: "Hide this explanation for me" (la preferenza `whyFlag`, sul dispositivo). Seconda, facoltativa: "Tell us on GitHub (needs a free account)", che mostra cosa viene inviato: id dell'affermazione, nome del pacchetto, lingua, versione dell'app. Il primo clic non invia nulla; un test verifica i campi della issue.
- **Motivo**: funziona per chi studia senza un account.

### D-17 La frase sul listato 2024
- **Problema**: "non ancora in uso" è un fatto datato congelato in un'app offline.
- **Pareri**: po M9, sme S-11, qa QA-14.
- **Decisione**: la frase nelle Info riporta la data dell'ultimo controllo dell'SME (`listCheckedOn` in `manifest.json`). Il report go/no-go ha una riga dell'SME "Pagina del listato MIT controllata il <date>, fonte", obbligatoria per ogni rilascio pubblicato. Il banner di aggiornamento può contenere un avviso sui contenuti, mostrato una volta in Oggi.
- **Motivo**: veto dell'SME.

### D-18 Nomi degli argomenti e note in inglese
- **Problema**: nessun pacchetto contiene i nomi dei capitoli in inglese; le note in inglese provengono dal file personale di un solo studente.
- **Pareri**: ux M2, SME, BE.
- **Decisione**: `content/lang/en/topics.json` contiene i 25 nomi dei capitoli, scritti dall'SME e verificati per intero. I titoli dei sottoargomenti restano in italiano con `lang="it"`. Le righe EN mostrano entrambi: "Right of way (Precedenza e incroci)". `bank/notes.json` non viene mai rilasciato e `build-content` non lo legge mai; `notes.en` è ricostruito dal nuovo `notes.it` in `content-src/`.
- **Motivo**: decisione dell'SME sui contenuti.

### D-19 Prior di difficoltà ed E
- **Problema**: due formule per i prior; gli array allineati per indice si rompono quando si eliminano righe; "E = 6 per un nuovo studente" è ottimista; E è definito in modo vago.
- **Pareri**: sme S-10, BE, qa QA-17.
- **Decisione**: la sezione 6 di EXAM-AND-CONTENT è l'unica formula. Fonte: `content-src/sme-ratings.json` (`{"c:s": {r, why}}`, 656 voci, r da 1 a 5). Output: `content/priors.json` `{version, items: {qid: [b0, trap]}}`. `trap` vale 1 per neg, abs e lim. La baseline è il prior dello studente (`g.mu`), non un offset della voce; parte da una P(errata) media = 0,2 e SME e BE la ritarano alla v0.2. E è la media su tutte le voci del database di ciascun capitolo. Due casi di E calcolati a mano vengono scritti prima del codice. `content:check` fallisce se un sottoargomento non ha una valutazione.
- **Motivo**: veto dell'SME sulla formula e sui segni.

### D-20 Milestone e intervallo tra le simulazioni
- **Problema**: M0 richiede 120 risposte e il test iniziale ne dà 60; la regola del 7% di M2 si basa sulla vecchia quota; l'M1 della fonte riguarda le parole trappola ma PLAN chiama la fase 2 "Basi"; l'intervallo tra le simulazioni non è fisso a 7 giorni.
- **Pareri**: sme S-13, ux M18, FE, BE, po.
- **Decisione**: M0 = test iniziale completato, o chiuso in anticipo con 25 risposte o più. M1 mantiene la sua regola e si chiama "Trap words" / "Parole trappola". M2: 7% per i cinque capitoli con quota 2, 10% negli altri. Intervallo tra simulazioni: 7 giorni fino a M2, 3 dopo M2, 2 da M4. La regola delle 120 risposte è eliminata.
- **Motivo**: veto dell'SME sulle soglie; il nome di una fase deve dire cosa verifica la regola.

### D-21 Contratto tra store e motore
- **Problema**: l'interfaccia ha bisogno di uno snapshot sincrono e di un Oggi stabile; Dexie è asincrono; il piano è casuale; lo stato del motore dopo un ripristino non è definito; due finestre possono scrivere contemporaneamente.
- **Pareri**: FE (bloccante), BE, qa QA-07/QA-08/QA-19.
- **Decisione**:
  - `openStore()` carica una volta in uno snapshot immutabile con una versione. L'interfaccia usa `engine.getState()`, `engine.subscribe(cb)`, `engine.answer(ev)` e non chiama mai `replay` o `buildPlan`. L'esito è mostrato dalla riga del database senza attendere la scrittura. Una scrittura fallita viene annullata e genera un errore dello store. Nessun Web Worker.
  - Il piano del giorno è salvato in `kv.plan` con il suo giorno e il seed (hash del giorno e del numero di eventi al momento della costruzione). Viene ricostruito solo con un nuovo giorno, un passo completato, una modifica dei minuti o della data, o un ripristino.
  - `replay(events, clock)` con eventi ordinati per (ts, sid, seq) è l'unica definizione dello stato del motore. Test di proprietà: lo stato incrementale è uguale al replay.
  - Ogni punto d'ingresso riceve `clock: {now, tzOffsetMin}`; `dayOf(ts, clock)` è l'unica funzione per le date; il tempo trascorso è limitato a 0.
  - Un solo scrittore tramite un Web Lock; una seconda finestra mostra "Via Libera is already open in another window". Su `versionchange` la vecchia scheda chiude il database e mostra "Reload to continue". Tauri usa il plugin single-instance.
  - `passBand` viene calcolato solo per Risultato, Oggi e Progressi.
- **Motivo**: FE e BE hanno proposto lo stesso contratto; il Tester ha bisogno di una regola fissa per il seed.

### D-22 Perimetro del motore
- **Problema**: la ritaratura FSRS sul dispositivo, gli aggiornamenti della difficoltà per voce e altre parti sono difficili da testare per un guadagno piccolo.
- **Pareri**: po m15, qa QA-20, BE.
- **Decisione**: decide la tabella di ablazione della v0.2. La ritaratura FSRS e il δ per voce vengono rilasciati disattivati a meno che non mostrino un guadagno oltre il rumore dei seed; se la ritaratura viene rilasciata, gira dentro `replay` a numeri di eventi fissi. Il tracciamento resta per voce (il decadimento copre i sottoargomenti). `ts-fsrs` resta solo sotto i 15 KB gzip, altrimenti le due formule vengono portate insieme ai suoi vettori di test. `deviceId` è eliminato.
- **Motivo**: il motore più semplice che i test possono dimostrare. Lo scostamento da PLAN ("ritaratura dopo circa 300 ripassi", "ogni sottoargomento debole ha una stabilità") è registrato qui.

### D-23 Formato del backup e importazione
- **Problema**: la tupla del backup perde "Non lo so"; le regole di importazione si contraddicono; la modalità "sostituisci" non ha una schermata; il test di andata e ritorno non può passare così com'è scritto.
- **Pareri**: BE (bloccante), qa QA-09/QA-28, FE, po M14.
- **Decisione**:
  - Evento del backup v1 = `[sid, seq, qid, ok, ms, changed, mode, ts, dk]`. `day` sta nella sessione. La validazione controlla `dk` e un elenco esplicito delle modalità. Niente `cards`, niente `deviceId`.
  - `inspectBackup(file)` restituisce risposte, ultima data, nuove sessioni e problemi, senza scritture. `importBackup` unisce soltanto. `resetAll()` svuota Dexie e le copie in localStorage.
  - Gli errori a livello di file (non JSON, formato sbagliato, versione più recente, file troncato) rifiutano l'intero file. Una sessione con un evento non valido viene saltata, contata e segnalata in parole semplici.
  - Uguaglianza di andata e ritorno: eventi per (sid, seq), sessioni, test, preferenze, parole, e abilità, stato delle voci ed E dopo il replay allo stesso clock (tolleranza 1e-9).
  - Un backup di riferimento con un evento `dk` si trova in `tests/store/fixtures/` dalla v0.1.
- **Motivo**: US-07 deve essere rispettata; Reset seguito da Ripristino copre "sostituisci" con un solo percorso di codice.

### D-24 Nessun percorso per i dati legacy nell'app
- **Problema**: la tabella `cards`, `store/legacy.ts` e i vecchi codici di modalità esistono per il file di un solo proprietario e verrebbero distribuiti a ogni utente per sempre.
- **Pareri**: po M14, BE, qa QA-20.
- **Decisione**: il convertitore di `db.json` è `tools/legacy-to-backup.mjs` e scrive un normale file di backup. Nessuna tabella `cards`, nessun `legacy.ts` in `src/`. `buildMistakes` riceve le card come argomento solo nel test di parità. `Mode` elenca solo i codici che la nuova app scrive; le modalità sconosciute vengono conservate e ignorate. Il controllo sulla privacy scansiona l'intero albero del repository in `check`.
- **Motivo**: tutti e tre d'accordo.

### D-25 Ripristino, scheda del backup, persist, origine congelata
- **Problema**: il ripristino non è raggiungibile su un profilo nuovo; un file salvato "sparisce"; `persist()` ha due tempistiche; l'origine web non è congelata; i dati web e Windows sono separati.
- **Pareri**: qa QA-02 (bloccante)/QA-19/QA-30, ux M9/M17, FE, BE, po m7.
- **Decisione**:
  - Il Benvenuto ha un link testuale "I have a saved copy" / "Ho una copia salvata". Un ripristino riuscito salta la configurazione e porta a Oggi (il test iniziale è il passo 1 se il file non lo contiene). Il percorso 3 usa questa strada.
  - Il salvataggio usa un nome di file con la data e poi dice dove è finito il file e come ripristinarlo. Il Reset offre "Save a copy first" come pulsante pieno e accetta RESET o CANCELLA, maiuscolo o minuscolo.
  - `persist()` viene richiesto una volta quando si mostra il Risultato (test completato o chiuso in anticipo) e di nuovo dopo l'installazione; ne è responsabile FE in `platform/`. Se rifiutato o non supportato, la scheda del backup compare dopo il primo giorno di studio completato, altrimenti dopo 3 giorni di studio, poi ogni mese.
  - Regola di rilascio: l'origine web, il percorso base e il nome del database sono congelati dal primo tag pubblicato (v0.5.0), come l'origine Tauri dalla 0.6.0. Uno spostamento richiede un rilascio sul vecchio indirizzo che chieda prima un backup.
  - L'Aiuto dice che l'app web e l'app Windows tengono progressi separati e come spostarli.
- **Motivo**: veto del Tester: la perdita di dati è il guasto peggiore.

### D-26 Pages pubblica solo dai tag; dettagli della CI
- **Problema**: `main.yml` pubblica in produzione a ogni push dalla v0.0 senza eseguire i percorsi; i filtri di percorso delle PR divergono; il controllo delle PR non può essere obbligatorio; la versione fissata di Playwright è sbagliata; due strumenti si chiamano `build-content`.
- **Pareri**: BE (bloccante), FE, qa QA-06/QA-29.
- **Decisione**:
  - Pages pubblica solo dentro `release.yml`, dopo il job di smoke, per i tag dalla v0.5.0 che non sono `-rc`. `main.yml` compila, controlla le dimensioni e carica il sito come artifact. Fino al primo tag pubblicato lo schema Dexie può essere azzerato; "solo aggiunte" parte da lì.
  - Percorsi di `pr.yml`: `src/**`, `content/**`, `tools/**`, `tests/**`, `package*.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.*`, `index.html`, `public/**`, `src-tauri/**`, i file dei workflow. Esegue anche `vite build` e il controllo delle dimensioni.
  - Un job `gate` sempre eseguito passa subito sulle modifiche solo alla documentazione e altrimenti dipende da `check`; è lo stato obbligatorio.
  - Il riepilogo e2e locale è allegato per tag di milestone, non per PR.
  - `@playwright/test` è fissato alla 1.48.2 (corrisponde al `chromium-1140` in cache). La CI installa il proprio Chromium, in cache per versione di Playwright.
  - `content:build` (offline, dalla sorgente, output versionato) e `content:check` restano come in BE. La copia e l'hash di `content/` in `dist/content/` sono un passo della build Vite. La versione del database è l'hash del manifest di `quiz.json` più `priors.json`.
  - La regola di lint sulle stringhe scritte nel codice è un avviso dalla v0.1 e un errore dalla v0.4.
  - La chiave dell'updater viene generata una volta in WSL e salvata con `gh secret set` (formulazione BE). L'host dell'updater è tolto dalla CSP (l'updater gira in Rust).
- **Motivo**: Pages è la produzione; una build 0.x non deve creare database degli studenti che poi dovremo migrare per sempre. Gli scostamenti da PLAN (pubblicazione su main, risultati per PR) sono registrati qui.

### D-27 Elenco degli host consentiti e testo sulla privacy
- **Problema**: "nessuna richiesta a terzi" è S1 ma non è definito; l'app Windows contatta GitHub per gli aggiornamenti.
- **Pareri**: po M10, qa QA-18, FE.
- **Decisione**: gli host consentiti sono l'origine dell'app e, nell'app Windows, l'host di GitHub Releases solo per il controllo degli aggiornamenti. Qualsiasi altro host è S1. Il percorso 5 verifica l'elenco. La pagina sulla privacy aggiunge: "The Windows app asks GitHub once a day if there is an update. It sends no study data." Aprire il link di segnalazione è un clic di chi studia, non una richiesta dell'app.
- **Motivo**: una regola che il Tester può verificare.

### D-28 Come ottenere l'app Windows
- **Problema**: l'installer è raggiungibile solo dal README; Edge blocca il download prima che compaia SmartScreen; il bootstrapper di WebView2 richiede internet.
- **Pareri**: po M11/m17, ux M9, FE.
- **Decisione**: Aiuto e Info dell'app web hanno "Get the Windows app": prima "Use it like an app" (installazione dal browser), poi un pulsante per l'installer più recente. Elenca entrambi gli avvisi (quello di download di Edge e SmartScreen) come passaggi testuali con un'immagine disegnata ciascuno, senza testo nell'immagine. Dice che l'installer potrebbe scaricare una volta un componente di Windows. Solo web; il README rimanda lì. L'installer è raggiungibile dall'app web in 2 clic.
- **Motivo**: chi studia incontra l'avviso prima di avere l'app. Le immagini disegnate rispettano la regola bilingue.

### D-29 Un solo avviso in Oggi
- **Problema**: Oggi può accumulare l'avviso sull'obiettivo, la scheda del backup, il banner di aggiornamento, la scheda d'installazione e il tour.
- **Pareri**: po M7/m14, ux M16/m9, FE.
- **Decisione**: un solo spazio per gli avvisi sotto il percorso, un avviso alla volta, con priorità: avviso sull'obiettivo, aggiornamento, backup, installazione. Nessuno il primo giorno o mentre i suggerimenti sono aperti. Una chiusura dura almeno 7 giorni; la scheda d'installazione compare solo dopo 3 giorni di studio e "Not now" la chiude definitivamente. Una riga di stato discreta (non un avviso) dice "Getting ready to work without internet" finché la cache offline non è completa, poi "Ready to use without internet" una volta. Dopo 7 giorni di inattività Oggi si apre con "Welcome back. Your plan is updated for today."
- **Motivo**: una cosa per schermata.

### D-30 Il tour diventa tre suggerimenti in linea
- **Problema**: un tour modale con velo e focus trap è molto codice e una nuova superficie di accessibilità.
- **Pareri**: ux m7 (tre suggerimenti in linea), FE (una scheda di suggerimento).
- **Decisione**: tre suggerimenti in linea in Oggi (il passo aperto, la riga del motivo, la scheda Progressi), ciascuno chiuso con "Got it"; niente velo, niente focus trap; si possono rivedere dall'Aiuto.
- **Motivo**: mantiene i tre passi di PLAN con il minimo codice.

### D-31 Figure al primo avvio
- **Problema**: il test iniziale può partire prima che le figure siano in cache; saltare le affermazioni con figura distorce la stima iniziale.
- **Pareri**: BE, qa QA-23, FE.
- **Decisione**: il pulsante "Begin" del test iniziale si attiva quando la precache delle figure è completa, con una semplice riga di avanzamento. `nextCheckItem` e `buildPlan` accettano un filtro `available(qid)` come ripiego. Se un'immagine non si carica nel test iniziale o nell'esercitazione, l'interfaccia chiede una voce sostitutiva e non scrive alcun evento; in una simulazione resta il segnaposto. Il test di US-14 attende "Ready to use without internet". Un caso e2e gira con una rete rallentata.
- **Motivo**: il modo più semplice per mantenere la prima stima non distorta.

### D-32 Limiti di selezione, motivi dei blocchi, estrazione d'esame
- **Problema**: il limite di 2 sottoargomenti è in conflitto con il 40% di ripassi; la dimensione del blocco è 10 o 20; "circa 0,4 dei tuoi errori d'esame" è gergo e potrebbe non essere il vero motivo; un capitolo con quota 2 può estrarre due affermazioni sulla stessa figura.
- **Pareri**: qa QA-16, ux M1, FE, sme S-21.
- **Decisione**: il limite di 2 sottoargomenti si applica alle voci nuove; i ripassi sono esenti e limitati al 40%. Dimensione del blocco 10. Quando un sottoargomento si esaurisce, il blocco si riempie dallo stesso capitolo. I codici di motivo sono un elenco chiuso: `share`, `due`, `explore`, `contrast`, `mock`, `rules`, `check`; il codice corrisponde al termine più grande del punteggio. BE restituisce `{reason, chapter, rank}`. UX scrive una frase per codice senza decimali ("Right of way: your weakest topic. 2 questions in the exam."). Un controllo Vitest dimostra che ogni codice ha le stringhe IT ed EN. In un capitolo con quota 2 le due affermazioni della simulazione provengono da sottoargomenti diversi e figure diverse.
- **Motivo**: regole testabili e parole semplici. L'esempio di motivo di PLAN è sostituito.

### D-33 Schermata di ripasso delle regole
- **Problema**: il Ripasso ha una route, una funzione del modello e una riga di perimetro, ma nessuna schermata né storia.
- **Pareri**: po M5 e ux B3 (una piccola schermata), FE (eliminarla o specificarla).
- **Decisione**: una schermata "Rules for this topic" / "Regole di questo argomento" in `#/revision/:chapter`: una regola per scheda, un pulsante "Next". Si raggiunge da un passo di Oggi (motivo `rules`) e dalle barre degli argomenti in Progressi. Nessun elenco sotto Esercitazione. Il PRD aggiunge US-22 nella v0.3.
- **Motivo**: `notes.it` è scritto e verificato; qualcosa deve mostrarlo.

### D-34 Regole della simulazione
- **Problema**: pausa, ricaricamento e finestra chiusa non sono definiti per una simulazione a tempo; "Consegna" è a un clic dalla fine dell'esame.
- **Pareri**: po M12, ux B3/M15, sme OQ2, qa QA-22, FE.
- **Decisione**:
  - Nessuna pausa nella simulazione. La sessione salva `startedAt` e `deadline`; il display mostra la scadenza meno l'ora attuale.
  - "Leave the mock" chiede conferma una volta ("The mock ends and is not counted"). Una simulazione abbandonata è salvata come tale: le sue risposte alimentano il motore; non compare nel grafico delle simulazioni né nel confronto tra E e simulazioni.
  - Finestra chiusa o Indietro a metà simulazione: riaprendo prima della scadenza si riprende con il tempo che è continuato a scorrere (Oggi mostra "Continue" con il tempo rimasto). Dopo la scadenza la simulazione è abbandonata con un avviso. Se il tempo scade con l'app aperta, la scheda viene consegnata; le risposte mancanti contano come errori.
  - Una risposta segna il pulsante come scelto e resta. "Next" è il pulsante pieno fino all'ultima affermazione. "Hand in" è a contorno finché non si è risposto a tutte e 30 e chiede sempre conferma.
  - I punti sono numerati da 1 a 30 e formano un'unica tappa di tabulazione con i tasti freccia.
  - Indietro non apre mai una finestra di dialogo: torna a Oggi e la sessione viene salvata.
- **Motivo**: SME: il tempo scorre come all'esame. Una simulazione scaduta con il portatile chiuso sarebbe una falsa bocciatura nel grafico.

### D-35 Tastiera e focus
- **Problema**: i tasti a lettera singola entrano in conflitto con i tasti degli screen reader e violano WCAG 2.1.4; i suggerimenti stanno sui pulsanti in un documento e nell'Aiuto in un altro.
- **Pareri**: ux M12/m5, po m8, FE, qa QA-25.
- **Decisione**: V e F (e N nel test iniziale) funzionano solo quando il focus è dentro il gruppo delle risposte; un interruttore nelle Impostazioni "Keyboard shortcuts" (attivo per impostazione predefinita) li disattiva; i suggerimenti sono solo nell'Aiuto. Nessun Invio globale: dopo una risposta il focus passa a "Next". Nel test iniziale il focus passa al titolo della nuova affermazione; l'affermazione non è una tappa di tabulazione. Il percorso solo da tastiera usa Tab e Invio. Playwright verifica la live region una volta per risposta, gli annunci del timer, i nomi dei punti e il focus su "Next". Nel test iniziale, "Change my last answer" torna indietro di un passo (lo store modifica l'ultimo evento solo della sessione del test in corso).
- **Motivo**: chiude OQ3.

### D-36 Perimetro della v0.1 e parità
- **Problema**: la v0.1 porta ogni vecchia schermata e la v0.3 le riscrive; la parità si basa su un solo file privato su una sola macchina.
- **Pareri**: FE, BE, qa QA-13/QA-27, po m2.
- **Decisione**: la v0.1 porta il modello, lo store e solo le schermate necessarie a US-01–US-03 (Oggi, Sessione per esercitazione e simulazione, Riepilogo, Impostazioni essenziali con backup), a mano, senza codemod. Errori, Parole e Progressi sono costruiti una volta, secondo specifica, nella v0.3. Parità di riferimento: il codice della pagina originale gira in locale in un `vm` di Node su 20 storici sintetici; gli input sintetici e gli output (id dei blocchi, modalità, dimensioni, E, milestone) sono versionati e confrontati nella CI delle PR. Le estrazioni casuali sono confrontate come insiemi sotto quota. L'esecuzione sullo storico del proprietario resta locale; il Tester registra l'hash del suo output. Il numero di controlli portati è "tutti i controlli di `modeltest.js` e `guidecheck.js`"; la PR del port associa ogni vecchio nome al suo caso Vitest e il report dei test riporta il conteggio.
- **Motivo**: soddisfa il "fatto quando" di PLAN con prove che chiunque può ripetere. Lo scostamento da PLAN ("schermate portate così come sono") è registrato qui.

### D-37 Storie del PRD, personas e round di usabilità
- **Problema**: alle storie mancano Impostazioni, reset, aggiornamenti, richieste d'installazione e il caso senza Perché; le 6 personas di usabilità di PLAN non corrispondono alle 4 del PRD; "entro 2 minuti" non si può misurare con gli agenti; Chromium headless non può installare una PWA.
- **Pareri**: po M6/m10/m11/m12, ux M19, qa QA-25, po m16.
- **Decisione**: il PRD aggiunge US-20 (Impostazioni e reset), US-21 (aggiornamenti e richieste d'installazione), US-22 (regole); i suggerimenti confluiscono in US-10 e il promemoria del backup in US-03. Personas di usabilità: Giulia (IT), Arjun (EN, italiano debole), Marco (scarse competenze digitali), Elena (solo tastiera), uno studente che ritorna, un principiante EN. TEST-PLAN descrive il round: ogni persona riceve compiti con una risposta verificabile dallo screenshot; una risposta sbagliata o incerta è un problema di tipo "confuso"; si contano i clic, non i secondi. Prova d'installazione: manifest valido, service worker attivo, `beforeinstallprompt` scattato, più un'installazione manuale annotata nel report. Info, Risultato e note di rilascio dicono che ogni numero è una stima, verificata solo su studenti simulati.
- **Motivo**: criteri che il Tester può eseguire.

### D-38 Piccoli punti di UI e FE
- **Pareri**: ux m1–m3/m6/m8/m10–m13, sme S-20, po m6/m9, qa QA-26, punti minori FE.
- **Decisione**:
  - Risposta selezionata: bordo in inchiostro di 3px, icona di spunta, `aria-pressed`. Esito: "Not right. The answer is FALSO." / "Non è giusto. La risposta è FALSO."
  - L'italiano dice "domande"; l'inglese dice "statements". "Si passa con al massimo 3 errori". "Superato / Non superato", con "(all'esame: idoneo / respinto)" una volta nel riepilogo (chiude OQ9).
  - Configurazione: nessun pulsante Salta (i valori predefiniti sono 30 minuti e nessuna data). Scelte per la data: "No date yet" (preselezionata), "In about 1 / 2 / 3 months", "Pick a date".
  - Errori: raggruppati per argomento, argomenti ordinati per peso all'esame × errori aperti, righe per scadenza; una riga "34 learned".
  - Tema: Come il sistema (predefinito), Chiaro, Scuro. Nessun interruttore per le animazioni; decide l'impostazione di sistema.
  - Le barre degli argomenti riportano "6 of 10 right". L'Aiuto dice: uno studente per profilo del browser.
  - Contrasto: un controllo Vitest legge `tokens.css` e verifica le coppie (4,5:1 per il testo, 3:1 per controlli e grafica). L'avanzamento sulla strada e le mezze barre ricevono un segnale non cromatico o token più scuri.
  - Font: quattro sottoinsiemi latini statici (400 e 600 di ogni famiglia). Un solo bundle, niente `React.lazy`. `Ring` è rimosso. La scheda d'errore ha "Copy details" (versione, route, testo dell'errore; nessuna risposta).
  - Screenshot: FE fornisce una `#/dev/gallery` solo per lo sviluppo con ogni schermata e stato dalle fixture. Playwright verifica: nessun overflow orizzontale, pulsante principale visibile, al massimo un pulsante pieno, pulsanti di risposta di almeno 56px. La revisione a occhio copre solo gli stati predefiniti.
  - I percorsi 1, 2 e 6 ricevono nuovi passi: pausa e ripresa, uscita anticipata dal test iniziale, tempo scaduto nella simulazione, cambio della dimensione del testo, modifica dei minuti dall'avviso sull'obiettivo.
- **Motivo**: accettati; ciascuno è la più semplice delle opzioni proposte. Togliere Salta cambia la formulazione di PLAN, non il risultato.

### D-39 Correzioni al piano di test
- **Pareri**: BE, qa QA-17/QA-28, sme S-18.
- **Decisione**: invarianti riformulate: "abbassare P(errata) in un capitolo con gli altri fissi abbassa E e non abbassa la probabilità di superamento"; "allo stesso clock, una risposta corretta che non è un ripasso non abbassa la media a posteriori di g + ch + sub per quel sottoargomento, e una sbagliata non la alza". Un Perché che contraddice la risposta o descrive male una figura è S1; un Perché scarno è S2. I test dello store coprono un aggiornamento bloccato e un database più recente dell'app.
- **Motivo**: la vecchia formulazione era falsa o non testabile.

### D-40 Correzioni del round di revisione (ripristino, nomi degli argomenti, piano, layout)
- **Pareri**: osservazioni di Tester, UX, PO, SME sulle schermate 04–35.
- **Decisione**:
  - Ripristino: una sessione già presente sul dispositivo è "already here", non un errore. "could not be read" compare solo per le sessioni che non si riescono a leggere (`ImportReport.sessionsUnreadable`). Se nella copia non c'è niente di nuovo: "Everything in this copy is already on this device. Nothing was changed." e nessun pulsante Ripristina. Se l'unione non aggiunge niente: "Nothing new in this copy. Your progress is unchanged." La riga di anteprima è "N of them are new to this device" (nessuna doppia negazione).
  - I nomi inglesi dei capitoli vengono da `content/lang/en/topics.json`, un nome distinto per capitolo, mai dall'etichetta generica `topic`. `build-content` e la build di Vite falliscono se un nome manca o si ripete. I 25 nomi sono una prima bozza di FE; l'SME li conferma (D-18 resta valida).
  - Affermazioni: `build-content` ripristina una prima parola persa dal listato ministeriale 2021 (`bank/sources/official-ab-2021.json`) quando una sola affermazione ufficiale finisce con il testo danneggiato, e mette la maiuscola alla prima lettera. 31 righe corrette (29 parole perse, 2 maiuscole). Un'affermazione che inizia ancora con la minuscola fa fallire entrambe le build.
  - Il piano di oggi è salvato una volta al giorno con i suoi passi e argomenti. Il cambio di lingua ridisegna solo le etichette. Un ripristino nello stesso giorno mantiene il piano. Una ricostruzione nello stesso giorno (minuti, data, stato del test iniziale) lascia i passi già iniziati o fatti esattamente com'erano, dà ai nuovi passi id che non possono coincidere con quelli mantenuti e non mette mai lo stesso argomento (o una seconda simulazione) in due passi dello stesso giorno.
  - Primo giorno: i minuti del test iniziale contano nei minuti della giornata e non è prevista una simulazione completa nel giorno in cui si è risposto al test; la giornata inizia con un blocco breve sull'argomento più debole.
  - Layout: la barra di sessione è su una riga (il conteggio non va mai a capo, il motivo occupa al massimo due righe, Pausa sul bordo destro della colonna; timer centrato solo nella simulazione). Riepilogo: la riga sull'argomento più debole e l'unico passo successivo subito sotto l'esito; righe di revisione compatte (serif a dimensione del testo, miniatura da 88px che apre il lightbox, Perché chiuso); prime 5 risposte sbagliate con "Show all N"; le domande in bianco sotto un unico gruppo chiuso "N not answered". Risultato: il pulsante sta sotto il titolo; le righe fisse sono testo piccolo sotto le schede.
  - Scheda Esercizi: le tre schede di UI-SPEC 5.6 ("What the coach suggests" piena, "Choose a topic", "Full mock exam").
- **Motivo**: blocchi emersi dal round di revisione; ogni correzione è quella proposta dai revisori.

### D-41 Correzioni del round di revisione 2 (piano nel ripristino, simulazione nello schermo, una sola azione, classifica)
- **Pareri**: osservazioni di Tester, UX, PO, SME sulle schermate del round 2 (05-44, 91).
- **Decisione**:
  - Il ripristino mantiene il piano di Oggi salvato. La copia contiene già il piano nelle sue impostazioni. Al ripristino il piano di questo dispositivo vince solo se uno dei suoi passi è stato iniziato qui oggi; altrimenti il piano della copia, per lo stesso giorno e lo stesso motore, torna com'era (passi, argomenti, stato di completamento). Un passo conta come fatto solo quando una sessione ha il suo id e contiene le affermazioni di quel passo; un id da solo ("b1") non spunta mai un passo, quindi una sessione ripristinata non può spuntare un passo di un altro piano.
  - Simulazione nello schermo (UI-SPEC 4, D-11): nessun titolo "Mock exam" visibile nella sessione (resta per gli screen reader); "Statement 11 of 30" nella barra di sessione è l'unico contatore; la figura si riduce da 220px a 180px prima che l'affermazione scorra; se l'affermazione finisce ancora sotto i pulsanti fissi, il blocco fisso mostra un bordo e la riga "The statement continues: scroll down to read it all."
  - Il contatore della barra di sessione mostra la posizione (da 1) nel test iniziale, nell'esercitazione e nella simulazione; la traccia sottile si riempie ancora con le risposte date.
  - Una sola azione per stato (US-11): Errori, quando niente è in scadenza, mostra "Nothing is due today. You can still practise them." e un pulsante pieno "Practise these mistakes (N)" (esercitazione normale, non contata come ripasso in scadenza); "0 learned" è nascosto finché non supera 0. L'elenco Parole vuoto ha un pulsante con contorno "Start a practice block" che avvia il prossimo passo del coach.
  - Una sola classifica: l'elenco dei punti deboli del Risultato e i blocchi per argomento di Oggi seguono entrambi la classifica dei capitoli del motore (quota degli errori attesi). I blocchi per argomento riempiono i loro posti in ordine di classifica; il primo giorno l'argomento in testa viene per primo. Le posizioni 1-3 usano "your weakest topic / one of your weakest topics. N questions in the exam."
  - Suggerimenti: il suggerimento 2 sta subito sotto la riga del motivo; il suggerimento 3 è appeso sotto la scheda Progressi, con la punta rivolta verso di essa, e dice "The Progress tab shows how close you are to the exam."
  - Progressi: la tappa sulle parole trappola dice "Next: learn to spot trap words such as mai, sempre, solo. They change the answer." (IT corrispondente); gli argomenti sono righe compatte in un'unica scheda (nome e punteggio su una riga, barra sottile sotto, la riga apre le Regole); "Go to today's plan" sta sopra il grafico.
  - Data nelle Info (D-17): l'SME scrive `content/list-check.json` (`checkedOn`, `source`); `build-content` lo copia in `manifest.json` come `listCheckedOn` / `listCheckSource` e fallisce con `--strict`; `vite build` fallisce quando `VL_RELEASE=1` e la data manca.
- **Motivo**: blocchi e problemi del round di revisione 2; ogni correzione è quella proposta dai revisori, salvo dove indicato nella tabella qui sotto.

### D-42 Correzioni del round di revisione 3 (live region, esito dell'esercitazione nello schermo, conteggi d'esame)
- **Pareri**: osservazioni di Tester (esecuzione 4, un controllo fallito), UX, PO, SME sulle schermate del round 3.
- **Decisione**:
  - Live region (US-02, US-18, UI-SPEC 11): l'app svuota l'unica live region a ogni cambio di route, in un layout effect che gira prima che la nuova schermata possa annunciare; anche la sessione di esercitazione la svuota a ogni nuova affermazione e alla fine della sessione, e un annuncio in attesa viene scartato. Nessun esito e nessun "Saved" passa mai in una simulazione, nel test iniziale, nel Riepilogo o in Progressi. La regione resta montata in tutta l'app perché la simulazione ne ha bisogno per gli avvisi a 5 e 1 minuto e per il tempo scaduto.
  - Esito dell'esercitazione nello schermo: dopo la risposta la figura diventa una miniatura da 112px accanto all'affermazione (apre ancora il lightbox), i pulsanti di risposta non sono più fissi (resta fisso solo "Next"), il padding del pannello dell'esito è più stretto e, se l'esito finisce ancora sotto "Next", la pagina lo fa scorrere in alto (al massimo finché la riga dell'esito è appena sotto la barra di sessione). Una sfumatura leggera sopra "Next" compare finché una parte della pagina è ancora sotto. Test iniziale, esercitazione e simulazione non hanno un titolo di pagina visibile (l'h1 è solo per gli screen reader) e iniziano 16px sotto la barra di sessione, il che elimina la fascia vuota sopra la figura.
  - Barra di sessione: 48px in tutte e tre le sessioni (strada, una riga da 39px, traccia); il pulsante di uscita è disegnato alto 32px con un'area cliccabile di 44px; il motivo del blocco è su una riga con i puntini di sospensione e la frase intera come tooltip; la barra mostra solo il nome inglese dell'argomento.
  - Conteggi d'esame (D-02, veto SME S-03): finché non esiste `docs/audits/quota-<date>.md`, l'app non presenta mai come un fatto un conteggio per argomento: "About N questions in the exam" / "Usually 1 question in the exam" (IT "Circa N" / "Di solito 1"), e le Info dicono che i conteggi vengono dalla tabella di sintesi del ministero e sono ancora in verifica su esami reali. L'audit è compito di SME e BE e blocca ancora il rilascio.
  - Oggi: la riga del motivo non ripete più l'argomento quando il titolo del passo lo nomina già ("One of your weakest topics. About 2 questions in the exam."). "One of your weakest topics" per le posizioni 2-3 resta (più onesto di "your weakest topic" di UI-SPEC 6); UI-SPEC 6 dovrebbe adottare il testo dell'app.
  - Ripristino da Benvenuto: Oggi mostra "Restored: N answers." una volta (riga discreta sopra il percorso e nella live region), nella lingua ripristinata.
  - Le date inglesi hanno prima il giorno (en-GB): "16 January".
  - Riepilogo: "7 wrong, 20 not answered." sta sotto l'esito quando almeno un'affermazione è rimasta in bianco. "Why?" è una riga apribile con una freccia e un'area cliccabile di 44px nell'esercitazione e nel Riepilogo.
  - Progressi: il grafico delle simulazioni è alto circa 160px (112px nel layout basso); la scala si ferma a 12 e una barra più alta porta il suo numero; la linea a 3 e la sua etichetta sono sempre disegnate. Ogni riga di argomento riserva la colonna della freccia e mette la riga del conteggio sotto il nome.
  - Correzioni minori: il suggerimento sulla scheda Progressi, quando è aperto, spinge in basso la pagina e quindi non copre niente; Benvenuto nasconde il logotipo della barra in alto e il "·" tra i due link di ripristino resta fuori dalla sottolineatura; l'effetto hover della Configurazione vale solo con un vero puntatore; il layout basso riduce il padding inferiore della colonna (Risultato non scorre più); la pagina Esercizi ha spazi di 16px, schede più strette nel layout basso e la scheda del coach nomina il suo prossimo passo; le etichette dei gruppi nelle Impostazioni hanno un solo stile (nessuna linea attraverso una legend) e Backup perde il titolo "Restore from a copy"; il testo di consegna della simulazione non chiede più due volte ("20 not answered. They count as errors.").
- **Motivo**: blocchi e problemi del round di revisione 3; ogni correzione è quella proposta dai revisori, salvo dove indicato nella tabella qui sotto.

### D-43 Correzioni del round di revisione della wave 2 (figura nello schermo, livelli, regole, parole, date)
- **Pareri**: osservazioni di UX, PO, SME e Tester sulle schermate della wave 2 a 1024x640 e 1280x800.
- **Decisione**:
  - Figure: nel layout basso una figura è larga 180px e mai più alta dello spazio libero sopra le risposte, sempre ridotta per intero, mai tagliata. Mantiene dimensione e posizione dopo la risposta (sostituisce la miniatura da 112px di D-42). "The statement continues" compare solo quando una parte del testo dell'affermazione è davvero nascosta.
  - Lightbox: un solo componente condiviso; la figura viene ingrandita fino a circa l'80% della finestra.
  - Esc chiude solo il livello più in alto. Pausa, Esci e Chiudi reagiscono solo quando nessuna finestra di dialogo è aperta.
  - Esercitazione: "Next" è fisso in basso a destra nella colonna nelle finestre alte almeno 560px; la pagina lascia spazio sotto l'esito.
  - Regole per questo argomento (US-22): una regola per scheda, "2 of 3", una riga "written for this app", "Next" e poi "Done", con ritorno al punto da cui lo studente è arrivato. Nell'app non resta alcun testo segnaposto. Per ora l'inglese non offre regole: `content/lang/en/notes.json` contiene ancora gli appunti personali di uno studente, che D-18 tiene fuori. L'inglese le avrà quando `notes.en` sarà ricostruito da `notes.it`.
  - Parole (US-13): dopo la risposta, nell'esercitazione, le parole trappola sono evidenziate (tinta e sottolineatura) e ogni parola apre un piccolo pannello: il significato in inglese oppure, in italiano, il testo sulla parola trappola (prima l'esempio vero, poi quello falso, poi la riga fissa), con "Add to my words". Le parole che `traps.json` elenca con `marked: false` aprono il testo ma non sono evidenziate.
  - Data d'esame: tre elenchi (giorno, mese per nome, anno) nella lingua dell'interfaccia, nella Configurazione e nelle Impostazioni, al posto del campo nativo, che segue la lingua del browser.
  - Configurazione: due colonne uguali; gli elenchi della data stanno accanto a "Pick a date", così il pulsante resta visibile.
  - Strada dei Progressi: token propri per testo e linee sull'asfalto (`--road-ink`, `--road-ink-2`, `--road-line`); si allunga con i nomi lunghi. `tests/ui/tokens.test.ts` controlla il contrasto dei token nei due temi.
  - Riepilogo: le affermazioni senza risposta sono elencate aperte, come quelle sbagliate, con "You did not answer". Se ci sono errori c'è un solo passo successivo, "Practise these N"; le schede riportano a Oggi.
- **Motivo**: blocchi e problemi della revisione; ogni correzione è quella proposta dai revisori, salvo dove indicato nella tabella qui sotto.

### D-44 Correzioni del secondo round di revisione della wave 2 (ripristino, una sola classifica, Larger nello schermo, conteggi)

- Ripristino: la copia ripristinata mantiene il piano salvato. La scrittura di una preferenza ricostruisce il piano solo quando cambiano davvero i minuti, la data d'esame o lo stato del test iniziale, e Benvenuto scrive solo ciò che manca nella copia. "Restored: N answers." compare una volta sopra il percorso e nella live region; i suggerimenti aspettano la visita successiva.
- Una sola classifica: nel giorno del test iniziale Oggi comincia con gli argomenti deboli del Risultato, nell'ordine del Risultato, con "Your weakest topic" per il primo. La dimensione della giornata resta quella del motore. Gli argomenti senza una debolezza chiara vengono dopo e non sono chiamati deboli.
- Simulazione nello schermo: a Large e Larger la figura è da 180px accanto all'affermazione. Se il testo ancora non entra, scorre solo l'affermazione, in un riquadro di righe intere con un bordo sfumato e l'indicazione; la pagina non scorre mai.
- Pallini della simulazione: quello corrente è un quadrato arrotondato con un bordo di 3px, quindi è diverso dall'anello del focus (sostituisce l'anello di UI-SPEC 5.7).
- Esercitazione: dopo una risposta la pagina non scorre mai oltre l'inizio dell'affermazione. La barra di sessione mostra solo la prima frase del motivo, su due righe se serve.
- Il saluto di Oggi perde il "Today:" ripetuto e in quel giorno aggiunge "The check counts toward today."
- Conteggi: un argomento in Errori dice "N to review today" solo per quelli in scadenza, altrimenti "N mistakes". Il Riepilogo dice "Show all N wrong" e "Show all N not answered".
- Benvenuto non ha una barra vuota. "Go to today's plan" sta subito sotto la strada in Progressi. I pulsanti del pannello di segnalazione sono a tutta larghezza e "needs a free account" è nella riga sotto.
- UI-SPEC dovrebbe adottare il saluto, la forma del pallino e la posizione della figura a Large e Larger.

### D-45 Correzioni del terzo round di revisione della wave 2 (focus libero da Next, prima il Perché, barre oneste)

- Esercitazione, focus: finché "Next" è fisso, la pagina ha uno scroll padding pari al blocco fisso più la sua sfumatura più 16px, e un controllo che riceve il focus nel pannello dell'esito viene fatto scorrere fuori da essi. La sfumatura resta una decorazione che non intercetta il puntatore. `tests/e2e/verdict-focus.spec.ts` controlla ogni controllo del pannello che riceve il focus a 1280x800 e 1024x640 e a tutte e tre le dimensioni del testo.
- Esercitazione, Perché dopo una risposta sbagliata: viene prima il Perché e poi il significato in inglese; "English meaning" è una semplice etichetta (nessuna riga da 44px); "Explanation written for this app" compare una volta, alla fine del pannello; l'esito sta 8px sotto i pulsanti di risposta. La pagina scorre finché il Perché aperto finisce sopra la sfumatura. Eccezione a D-44: con una figura la pagina può salire finché la riga dell'esito tocca la barra di sessione, così il Perché si legge per intero. La stessa spec controlla l'ultima riga del Perché alle due dimensioni e a tutte le dimensioni del testo.
- Esercitazione, risposta scelta: quando compare l'esito, il pulsante scelto dice "Your answer" / "La tua risposta" al posto del segno di spunta (una spunta si legge come "giusto"). La simulazione mantiene la spunta, perché non mostra alcun esito. UI-SPEC 2 e 5.6 dovrebbero adottarlo.
- Pagina Esercizi: l'elenco degli argomenti occupa tutta la larghezza della scheda e "Practise this topic" va sotto.
- Righe degli argomenti in Progressi: sotto le 3 risposte la barra è una linea tratteggiata vuota con "Too few answers yet" / "Ancora poche risposte"; il conteggio resta. Il conteggio italiano è "1 giusta su 1" (chiave del plurale).
- Oggi: con 0 risposte il passo del test iniziale è "Take the knowledge check" / "Fai il test iniziale", senza conteggio, e il suo motivo è "Take the check for a better plan."; "Finish the check (N of 60)" da 1 risposta in poi.
- Riepilogo: la nota nei termini dell'esame ("all'esame: respinto") è sempre su una sua riga piccola sotto l'esito.
- Simulazione: ogni pallino mantiene il suo disegno e ha un'area cliccabile di 44px; un pallino con risposta usa i token del pulsante pieno, quindi il suo numero è --btn-fg nei due temi. Il pannello di consegna mette in evidenza "Hand in" quando tutte e 30 hanno una risposta e "Go back" quando alcune sono in bianco.
- La colonna della figura nel layout basso è di 182px, così l'immagine dentro la sua cornice da 1px è di 180px.
- Parole: la riga IT mostra il testo sulla parola trappola quando non c'è una nota propria; una riga "Your note" vuota non compare finché non si possono scrivere note.
- Errori: le righe con una figura mostrano la miniatura da 88px (apre il lightbox); un'affermazione abbreviata finisce con i puntini di sospensione e si apre per intero con un clic o con Invio.
- Regole per questo argomento: la stessa sfumatura leggera sopra il "Next" fisso finché la scheda continua sotto; la riga "written for this app" sta sotto il titolo della scheda, così si vede senza scorrere.
- **Motivo**: blocchi e problemi del terzo round di revisione della wave 2; ogni correzione è quella proposta dai revisori, salvo dove indicato nella tabella qui sotto.

### D-46 Gli appunti dello studente sono fuori dal repo (DEF-18 chiuso)
- **Problema**: `content/lang/en/notes.json` era una copia degli appunti di studio personali di uno studente, presi dall'app sorgente. Era nel repo pubblico e nella build, contro D-18 (DEF-18, S1).
- **Pareri**: Tester (veto, S1), PO, SME; il proprietario del repo per la cronologia git.
- **Decisione**:
  - DEF-18 è chiuso. Gli appunti sono stati tolti dall'albero dei file, dalla build e dall'intera cronologia git.
  - Albero e build: `build-content` non legge mai gli appunti dell'app sorgente e non scrive alcun `lang/en/notes.json`. `tests/model/content.test.ts` fallisce se il file ritorna o contiene quel testo.
  - Cronologia: riscritta e inviata a GitHub con un force-push il 21/12/2026, con l'approvazione del proprietario del repo. Verificato il 22/12/2026: nessun commit raggiungibile da un branch o da un tag contiene il file.
  - Gli id dei commit precedenti alla riscrittura non sono più riferimenti validi. I report che li citano (`a8b3aee`, `ef1e24d`, `581ce7e`) mantengono gli id come sono scritti.
  - Resta: i vecchi id dei commit possono ancora risolversi su GitHub finché non passa la sua pulizia. Un clone fatto prima del push contiene ancora la vecchia cronologia.
  - Sostituisce la frase di D-43 secondo cui il file contiene ancora gli appunti. L'inglese resta senza regole per argomento finché `notes.en` non viene ricostruito da `notes.it` (DEF-21, D-18).
- **Motivo**: veto del Tester; i contenuti personali non stanno in un repo pubblico. La cronologia era una scelta del proprietario, che l'ha fatta.

### D-47 Correzioni del round 1 di revisione della wave 3 (testo delle figure, righe del Riepilogo, ordine degli argomenti, suggerimenti)
- **Problema**: blocco della revisione delle catture `w3-r1`. In 166 figure, 497 testi erano disegnati in `sans-serif` senza larghezza fissa, quindi la loro larghezza seguiva il font di sistema. Con DejaVu Sans Bold gli orari di 960, 964 e 965 passavano sopra la croce dei "giorni festivi" e uscivano dal pannello; 43 riempiva il suo pannello da bordo a bordo (PRD "Content accuracy", D-43).
- **Pareri**: revisori UX, HCI e PO; SME per le figure.
- **Decisione**:
  - Figure: ogni `<text>` in `content/fig` ha `textLength` e `lengthAdjust="spacingAndGlyphs"`, misurati nell'Archivo incluso nell'app (`tools/fit-figure-text.mjs`), così una figura appare uguale con qualsiasi font. 960, 964 e 965 hanno una riga degli orari più stretta, con spazio libero dalla croce e dal bordo del pannello.
  - Test: `tests/e2e/figure-text.spec.ts` fallisce se un testo di una figura non ha larghezza fissa, oppure se in Chromium un testo esce dalla forma più piccola su cui sta o tocca un'altra forma o un altro testo, in Archivo, nel font di sistema e in DejaVu Sans. I casi segnalati da questo controllo grossolano che sono disegnati così di proposito (lettere accanto ai veicoli nelle scene di incrocio, cifre grandi con decimali piccoli) sono elencati con un motivo in `tests/e2e/figure-text-reviewed.json`, 40 voci, ognuna controllata a occhio in Archivo e DejaVu Sans. Un nuovo caso fa fallire il test.
  - Aperto per l'SME: ricontrollare nell'app le 166 figure cambiate. Fino ad allora la riga delle Info e la frase di `SOURCES.md` "checked against every statement" si riferiscono ai disegni di prima di questa modifica.
  - Info: la riga delle figure non nomina più una licenza ("Figures: original drawings for this app."), perché il proprietario non ne ha scelta una. La riga dei contatti dice "see your own content here". "Source code on GitHub" e "Read the licence" sono aree da 44px.
  - Impostazioni, Aiuto e Info: l'ingranaggio è segnato come scheda attiva (inchiostro, sottolineatura di 2px, `aria-current`); Aiuto e Info iniziano con un link "Back to Settings".
  - Righe del Riepilogo: "The answer is FALSO." è in grassetto semplice, colore inchiostro, senza spunta. "Explanation written for this app" sta dentro il Perché, così un Perché chiuso non la ripete; nell'esercitazione in inglese resta una volta alla fine del pannello.
  - Argomenti in Progressi: prima gli argomenti con 3 o più risposte, dal più debole; poi gli altri sotto un piccolo titolo "Too few answers yet", prima quelli già esercitati.
  - Oggi: con 0 risposte il motivo del passo del test iniziale è "It shows where you stand, so the plan fits you." / "Mostra a che punto sei, così il piano è su misura." I suggerimenti aspettano finché il passo del test aperto ha meno risposte di quante ne servono per un Risultato (25), come dice UI-SPEC 8 ("first visit after the Result").
  - Il suggerimento 3 sta sopra la pagina, con il bordo sinistro e la freccia sotto la scheda Progressi; la pagina non si sposta più quando si apre o si chiude. Mantiene l'ombra, perché è sospeso.
  - Scheda di segnalazione: "the version of the explanations" / "la versione delle spiegazioni" al posto di "explanation pack"; la segnalazione precompilata mantiene il nome del campo (D-16).
  - Italiano: "Cosa consiglia l'istruttore", la stessa parola della schermata di Benvenuto.
  - Errori: un'affermazione non abbreviata è testo semplice, quindi "Last answered" la segue subito; una abbreviata ha una freccia da 44px a fine riga ("Show the whole statement") e si apre ancora con un clic.
  - Simulazione: l'area dell'affermazione è alta almeno tre righe, così VERO / FALSO, Next e i pallini restano allo stesso posto per la maggior parte delle affermazioni. Un'affermazione che scorre mantiene il suo riquadro di righe intere (D-44).
  - Impostazioni: l'etichetta disegna l'unico anello di focus; l'anello proprio del pulsante di opzione è nascosto.
- **Motivo**: blocco e problemi del round 1 di revisione della wave 3; ogni correzione è quella proposta dai revisori, salvo dove indicato nella tabella qui sotto.

### D-48 Correzioni del round 2 di revisione della wave 3 (fondo delle figure, Info oneste, parole segnate, striscia della strada)
- **Problema**: quattro blocchi della revisione delle catture `w3-r2`. In Dark le figure stavano su `--panel` (#252D34), quindi i contorni neri e le lettere A/B/C accanto ai pannelli (121-123, 128-130, 146, 152, 159, 160 e altre) scendevano a circa 1,3:1 e non si poteva rispondere alle affermazioni sul "pannello (A)" (UI-SPEC 11, accessibilità nel PRD, US-02). Le Info dicevano che il listato 2024 "non è ancora in uso" senza una data di controllo (US-15, D-17), e che le figure erano "checked against every statement" mentre il ricontrollo dell'SME di D-47 è aperto (PRD "Content accuracy"). L'elenco Parole in italiano mostrava il testo sulle parole trappola senza la riga "scritto per questa app" (UI-SPEC 9, US-13).
- **Pareri**: revisori UX, HCI e PO; SME per il controllo del listato e per le figure.
- **Decisione**:
  - Figure: un nuovo token `--fig-ground` (#FCFAF6), definito una volta in `:root` e mai cambiato dal tema. La cornice della figura, l'immagine della figura, le miniature da 88px (Riepilogo, Errori) e l'immagine del lightbox lo usano nei due temi. `tests/ui/tokens.test.ts` fallisce se un blocco scuro lo ridefinisce o se una regola delle figure smette di usarlo; `tests/e2e/dark-figures.spec.ts` controlla in Dark il fondo calcolato della figura del test iniziale, della sua cornice e del lightbox.
  - Info, listato 2024: senza `content/list-check.json` la riga dice "A new list was published in 2024. This app uses the 2021 list. Ask your driving school which list your exam uses." / "Nel 2024 è stato pubblicato un nuovo listato. Questa app usa quello del 2021. Chiedi alla tua autoscuola quale listato vale per il tuo esame." Non afferma nulla sull'uso agli esami. Ancora aperto per l'SME: controllare la pagina del MIT / Portale dell'Automobilista e scrivere `content/list-check.json`; le build di rilascio falliscono senza. Se il listato 2024 è in uso agli esami, l'SME dà la frase con la data e il PO registra la decisione sul perimetro.
  - Info e `content/SOURCES.md`, figure: "The figures are original drawings made for this app." / "Le figure sono disegni originali fatti per questa app." finché l'SME non ricontrolla le 166 figure cambiate in D-47 e lo registra in `fig/index.json`.
  - Parole: una riga con testo scritto dall'app è segnata nelle due lingue: EN "Meanings written for this app.", IT (testo sulle parole trappola) "Spiegazioni scritte per questa app." Una parola salvata senza significato né nota mostra una sola riga semplice, "No explanation yet." / "Nessuna spiegazione per ora.". Test unitari ed e2e (`dark-figures.spec.ts` in inglese, `layers.spec.ts` in italiano).
  - La scheda di fine esercitazione, le schede di caricamento e di errore della sessione e la scheda di conferma della Simulazione hanno la striscia della strada (UI-SPEC 1), come l'introduzione del test iniziale (`Page strip`).
  - Oggi: "The check counts toward today." sta su una sua riga sotto il conteggio dei passi, sempre, così il suggerimento sospeso di Progressi non la copre mai e la pagina non si sposta quando il suggerimento si apre o si chiude.
  - La sfumatura sopra il Next fisso (esercitazione, schede delle regole) è di 16px, non 32px, e lo scorrimento tiene il testo fuori da essa, così non resta nessuna riga di testo vero sfumata a metà.
  - Italiano: "tappa / tappe" per i passi di Oggi ovunque (etichetta dell'elenco del percorso, suggerimento 1, Aiuto, riga del coach nell'esercitazione).
  - Parole dell'affermazione: 2px di spazio per lato (ripresi con un margine negativo) e uno scostamento del focus di 1px, così l'anello non tocca la parola vicina.
- **Motivo**: blocchi e problemi del round 2 di revisione della wave 3; ogni correzione è quella proposta dai revisori, salvo dove indicato nella tabella qui sotto.

### D-49 Data irraggiungibile: tre stati dell'obiettivo, e che cosa misura la soglia (DEF-07)
- **Problema**: DEF-07, S1 aperto dalla wave 2. Sui seed tenuti da parte il piano segnala 968 date raggiungibili su 987: precisione 0,610 contro il limite 0,7 (D-07). BE ha misurato nove opzioni (`docs/reviews/def-07-options.md`). Nessuna opzione a due stati arriva a 0,7 senza mostrare date irraggiungibili come in linea.
- **Pareri**: BE (opzioni, raccomanda B3); Tester, SME e un terzo revisore (pareri del 22/12/2026). Tutti e tre accettano B3 con k = 1,3 e respingono ogni opzione a due stati e la divisione stimata sul simulatore. Divergono su C1, sul minimo per i casi chiari e sul testo.
- **Decisione**: opzione **B3**. Tre stati dell'obiettivo: **in linea / tempi stretti / non raggiungibile** (on track / tight / not reachable). Dove i pareri divergono vale il più severo per lo studente; la tabella in fondo elenca ogni caso.
  - **Regola** (`planGoal`):
    - In linea: invariato, stessa regola e stesso percorso nel codice di oggi (il massimo dell'intervallo di ore, con il margine per le date lontane, sta nel tempo rimasto). Ogni modifica è una decisione a parte.
    - Non raggiungibile: non in linea, e `hours.mid × 60 > 1.3 × daysLeft × effectiveMinutes` (senza margine per le date lontane).
    - Tempi stretti: ogni altra data che non è in linea. Esattamente 1,3 è tempi stretti.
    - k = 1,3 è fissato. È stato scelto sulle basi di seed 1000 e 5000. La base tenuta da parte 1.000.000 è stata ora letta una volta. Ogni modifica successiva di k, del margine per le date lontane, della divisione o della previsione si tara sui seed di taratura e si giudica su una nuova base tenuta da parte mai guardata, nominata in una voce di DECISIONS prima dell'esecuzione.
  - **Cambia che cosa misura la soglia, non il numero.** Il limite di precisione resta 0,7. Finora contava ogni data non mostrata in linea. D'ora in poi conta solo le date mostrate "non raggiungibile". Non è una soglia più bassa: le righe di sicurezza sono invariate e si aggiungono quattro nuove righe bloccanti.
  - **Verità e caso chiaro, invariati rispetto a D-07**: una data è irraggiungibile quando lo studente simulato, ai minuti indicati, ha un E vero sopra 1,8 alla data dell'esame. Un caso chiaro è una data che richiede più di 1,5 × le ore disponibili, oppure uno studente che non raggiunge mai la soglia. Uno studente che non è mai pronto resta un caso chiaro, per quanto vicino alla soglia finisca (C1 è respinta).
  - **Seed**: insieme degli obiettivi come oggi, `tools/simulate.mjs --sets goal --n 30`, 180 studenti per base di seed, obiettivo letto ai giorni 14 e 35. La soglia si giudica sulla base tenuta da parte 1.000.000. Le basi 1000 e 5000 sono eseguite e riportate insieme.
  - **Righe della soglia, tutte bloccanti** (i valori sui seed tenuti da parte sono di BE, dai prototipi):

    | Riga | Limite | B3, seed tenuti da parte |
    |---|---|---|
    | Date irraggiungibili mostrate in linea | 0 | 0 su 1.515 |
    | Casi chiari non mostrati in linea | 100% | 941 su 941 |
    | Recall di "non in linea" (tempi stretti o non raggiungibile) | ≥ 0,95 | 1,000 |
    | Precisione di "non raggiungibile" | ≥ 0,7 | 0,747 |
    | Recall di "non raggiungibile" | ≥ 0,7 | 0,733 |
    | Casi chiari mostrati "non raggiungibile", tutti i casi chiari | ≥ 0,75 | 719 su 941 = 0,764 |
    | Casi chiari con ore finite (lo studente raggiunge la soglia, la data richiede più di 1,5 × le ore disponibili) mostrati "non raggiungibile" | ≥ 0,95 | circa 0,98, valore esatto aperto |
    | Quota di "tempi stretti" su tutte le letture dell'obiettivo | ≤ 0,45 | 0,40 |

    Un mancato rilevamento in un caso unitario costruito a mano resta S1.
  - **Riportato a ogni esecuzione delle soglie, per persona e per giorno di lettura**: precisione e recall di "non raggiungibile"; la quota di tempi stretti; la quota di date in tempi stretti davvero irraggiungibili (circa il 41% oggi); la quota di casi chiari e di studenti mai pronti mostrati in tempi stretti (222 su 941; 210 su 530); la quota di date raggiungibili mostrate in ciascuno stato (in linea 19, non raggiungibile 384, su 987); lo stesso per le date a 1,4 × il giorno in cui si è pronti o oltre (19 e 91 su 374); i cambi di stato tra due giorni consecutivi per lo stesso studente.
  - **Prima che questa voce abbia effetto** (BE, poi il Tester):
    - I numeri vengono dal repo, non da `~/def07-work`: `tools/simulate.mjs`, `summarizeGoals` e `gates.test.ts` riproducono ogni riga qui sopra esattamente a k = 1,3, sulle basi 1000, 5000 e 1.000.000. La tabella degli stati nel file delle opzioni è stata calcolata con k di circa 1,28 e va rigenerata.
    - Ogni riga bloccante passa su tutte e tre le basi. Se una non passa, non cambia nulla e i numeri tornano al PO, al Tester e all'SME. Nessuna riga viene allentata senza una nuova voce.
    - BE dà il valore esatto per i casi con ore finite. Sotto 0,95 l'accettazione dell'SME è ritirata.
    - Fino ad allora `LIMITS`, `gates.test.ts`, la sezione 5 di TEST-PLAN, le stringhe e il codice restano come sono, e DEF-07 resta un S1 aperto. Il lavoro v0.5 non ancora committato non si tocca.
  - **Sullo schermo** (l'SME è responsabile del testo, UX del layout; en e it hanno lo stesso significato):
    - In linea: `review.goal.onTrack` invariato, mostrato solo quando passa il test "in linea" invariato.
    - Tempi stretti, nuovo: EN "Your date, {date}, is tight. At {minutes} minutes a day you may not be ready in time." IT "Per il {date} i tempi sono stretti. Con {minutes} minuti al giorno potresti non essere pronto in tempo." È un avviso, mai un via libera: niente "reachable", "on track", "fine", "good", "almost", "nearly", "should", "raggiungibile" o "in linea", e niente colore o icona dello stato in linea.
    - Non raggiungibile: `review.goal.behind` invariato (EN "At {minutes} minutes a day you will not be ready by {date}." IT "Con {minutes} minuti al giorno non sarai pronto entro il {date}."). È legato ai minuti, quindi parla del piano, non dello studente. Non dice mai che l'esame non si può superare e non dice mai allo studente di rinunciare alla data.
    - Tempi stretti e non raggiungibile hanno sempre le azioni di D-09, calcolate dal massimo dell'intervallo di ore: "Study N minutes a day" solo quando N ≤ 120; sempre "Ask to move your exam to about {date}" con il testo d'aiuto "Your driving school can tell you if this is possible."; il link testuale "Keep my plan". Mai zero opzioni, mai un obiettivo abbassato. Una scheda in tempi stretti o non raggiungibile senza azione è S1.
    - Tempi stretti non è mai mostrato né contato come in linea: Oggi, Progressi, Risultato, risultato del primo avvio, riepiloghi e report delle soglie. Un risultato del primo avvio in tempi stretti riceve la frase dei tempi stretti, non `first-run.result.goalReachable`. La riga ridotta dopo "Keep my plan" dice ancora tempi stretti. La riga di stato non si nasconde mai (D-09).
    - I tre stati si distinguono per icona e testo, non solo per colore.
  - **Casi unitari, costruiti a mano, ciascuno S1 se fallisce**: una data che richiede più di 1,5 × le ore disponibili mostra non raggiungibile; uno studente mai pronto non è mai in linea; una stima centrale sopra 1,3 × il tempo rimasto è non raggiungibile, pari o appena sotto è tempi stretti; i casi di confine di oggi per "in linea" passano invariati; tempi stretti mostra il testo dei tempi stretti e le opzioni in Oggi, Progressi e Risultato in en e it.
  - **Difetti successivi, aperti insieme a DEF-07 e non chiusi da essa** (il Tester li numera nel prossimo report; responsabile BE, SME informato; per ora solo riportati, ciascuno ha bisogno di un obiettivo misurato prima della v1.0):
    - Le date raggiungibili ricevono ancora un avviso: solo 19 su 987 sono mostrate in linea e 384 sono mostrate non raggiungibili; a 1,4 × il giorno in cui si è pronti o oltre, 19 su 374 in linea e 91 non raggiungibili. La previsione stimata (A2) o una regola migliore per le date lontane resta un compito aperto sul modello, con questi numeri come obiettivo.
    - La precisione di "non raggiungibile" è 0,42 per la persona forte e 0,64 per chi ritorna. BE prova una protezione sui seed di taratura.
    - Se il tasso riportato di cambi tra tempi stretti e non raggiungibile è alto, BE aggiunge una regola di tenuta prima del rilascio.
  - **Accettazione**:
    - Tester: accetta B3 con k = 1,3, con condizioni, tutte riportate qui sopra. Provvisoria finché l'esecuzione delle soglie nel repo non riproduce i numeri.
    - SME: accetta B3 con k = 1,3, con condizioni, tutte riportate qui sopra, e dà il testo dei tempi stretti. L'accettazione ha effetto quando il Tester accetta questa stessa voce.
    - Righe che vanno oltre il parere di un ruolo, da confermare da quel ruolo su questa voce: per il Tester, il minimo di 0,75 sui casi chiari (il Tester aveva indicato 0,70), la riga delle ore finite e il tetto dei tempi stretti; per l'SME, il minimo di 0,75 su tutti i casi chiari.
- **Motivo**: l'onestà è la prima priorità (D-09). B3 è l'unica opzione che protegge lo studente dai due lati: il test "in linea" non è toccato, quindi nessuna data irraggiungibile è mostrata come a posto, e circa 580 date raggiungibili smettono di ricevere "non sarai pronto", un messaggio che era sbagliato più spesso che giusto. Non è un passaggio pulito. Circa 4 date su 10 in tempi stretti non si possono raggiungere e "non raggiungibile" è ancora sbagliato 1 volta su 4, quindi il testo mette prima il rischio, le nuove righe impediscono di usare "tempi stretti" come ripostiglio, e i punti deboli restano aperti come difetti.

## Pianificazione della v0.6 (23/12/2026)

### D-53 Perimetro della v0.6, due tracce e proprietà dei file
- **Problema**: la v0.6 contiene l'app Windows (PLAN) e le prime voci della decisione del team `docs/reviews/parent-model-reuse.md`. Le due tracce devono lavorare in parallelo senza modificare gli stessi file. Dalla wave 4 restavano due cose da fare: lo spostamento di US-15 nel PRD e la riga della Privacy sull'aggiornamento.
- **Pareri**:
  - PO: le storie sono in `docs/stories/v0.6.md`.
  - BE e FE: prima una PR di raccordo, così nessuna traccia ha bisogno dei file dell'altra.
  - Tester: le soglie restano come sono; i documenti condivisi si modificano in un solo punto.
  - SME: nessun contenuto entra senza che il suo testo sia confermato.
- **Decisione**:
  - **Perimetro.** La traccia W comprende l'installer Windows, `windows-smoke`, l'updater, la prova di aggiornamento e il link all'installer. La traccia E comprende le voci #1, #2, #3, #4, #5 e #6 della decisione, più le parti di #11 e #12 che servono alla soglia di rilascio di #4.
  - **Fuori dalla v0.6.** La fedeltà del simulatore e le personas di stress (#13) passano alla v0.9 con la ri-taratura. Aspettano anche: le altre metriche di #11 e #12, l'uso di `fresh` e `missedSubs` per la prenotazione o il ripasso (#7, #9), i nomi delle regole (#8), l'alternanza (#29), l'elenco di pulizia e la firma del codice.
  - **Proprietà**:
    - Traccia W: `src-tauri/**`, `.github/workflows/release.yml`, `.github/scripts/**`, `src/platform/**`, Aiuto, Informazioni e Privacy (`src/ui/screens/Help.tsx`, `Help.module.css`, `About.tsx`, `About.module.css`, `Privacy.tsx`), `tests/windows/**` e `docs/WINDOWS.md`.
    - Traccia E: il resto di `src/` e `tests/`, più `tools/simulate.mjs`.
    - Solo il PO, in una PR di documenti per tag, e nessuna PR di storia li tocca: `package*.json`, `vite.config.ts`, `playwright.config.ts`, i README, le note di rilascio, PLAN, PRD, TEST-PLAN, TECH-DESIGN, UI-SPEC e DECISIONS, con le loro copie italiane.
  - **PR di raccordo S0** (traccia E, rivista da entrambe le tracce, unita per prima):
    - Le funzioni Windows passano da `api.ts` a `src/platform/windows.ts`; `api.ts` le riesporta.
    - Versioni provvisorie di `src/platform/updater.ts` e `UpdateNotice.tsx`.
    - Oggi monta l'avviso con la priorità di D-29.
    - Tutte le stringhe di W entrano in `en.json` e `it.json`.
    - Dopo S0, W chiede a E ogni nuova stringa.
  - **PRD US-15** (in sospeso dalla wave 4): il pulsante dell'installer in "Get the Windows app" e la riga della Privacy sul controllo degli aggiornamenti passano dalla v0.5 alla v0.6. La riga è già scritta (`settings.about.privacyUpdate`) e compare dalla 0.6.0.
  - **Sequenza di rilascio**: v0.6.0, poi v0.6.1. La milestone è chiusa quando la prova di aggiornamento nel run della v0.6.1 è verde (D-54).
  - La copia italiana di D-50, D-51 e D-52 è ancora da fare (PO). Entra nella stessa PR di documenti.
- **Motivo**: due tracce senza file in comune si uniscono in qualsiasi ordine. Un documento condiviso modificato da una sola persona non diverge.

### D-54 Rilascio Windows, comportamento dell'updater e prova di aggiornamento (modifica D-08)
- **Problema**:
  - `release.yml` pubblica la Release prima di qualsiasi test dell'installer.
  - Il `update-proof.yml` manuale di D-08 richiederebbe un job Windows fuori dai tag, che D-26 esclude. Inoltre prova una coppia compilata in locale, non la 0.6.0 distribuita.
  - L'app non controlla ancora gli aggiornamenti (US-21).
  - Il pulsante dell'installer nell'Aiuto apre la pagina di una Release, non l'installer.
- **Pareri**:
  - BE (`be.md`): installare la 0.6.0 pubblicata e prendere la vera 0.6.1.
  - Tester (`qa.md` QA-04, D-08): un endpoint locale è l'unico modo di provare in anticipo, perché `releases/latest` non offre mai le pre-release.
  - FE (TECH-DESIGN-FE sezione 10): endpoint impostato in fase di build, un avviso su Oggi, mai durante una sessione.
  - PO: nessun minuto Windows fuori dai tag.
- **Decisione**:
  - **Pipeline**:
    - `windows` crea una Release in bozza con `latest.json`.
    - `windows-smoke` prova l'installer della bozza.
    - `publish` controlla gli allegati, verifica la firma di `latest.json` con la chiave pubblica di questo tag, carica una copia identica byte per byte `ViaLibera-setup.exe`, toglie la bozza e controlla con `curl` che `releases/latest/download/ViaLibera-setup.exe` risponda 200 con la dimensione dell'installer.
    - Segue `pages`.
    - Uno smoke fallito lascia la bozza e non cambia `latest`.
  - **DEF-37**: lo smoke web gira sulla build `VL_RELEASE` del tag.
  - **Prova generale** (`update-rehearsal`, sulla v0.6.0 e sui tag `-rc`, prima di `publish`):
    - Due build del commit del tag: la versione del tag e +0.0.1.
    - Entrambe usano `tauri build --config`, che imposta solo l'endpoint dell'updater su `http://127.0.0.1:8787/latest.json`, più `dangerousInsecureTransportProtocol`. Nessuna delle due va su una Release.
    - Si installa la prima e si inseriscono 50 risposte dall'interfaccia. Poi un controllo negativo: una firma sbagliata deve finire con "L'aggiornamento non è riuscito", con versione e dati invariati. Poi l'aggiornamento vero, che deve dare la nuova versione in Informazioni, nella voce di disinstallazione HKCU e nell'exe, con gli stessi 50 eventi e lo stesso testo di Progressi.
  - **Prova reale** (`update-proof`, sul tag che segue la prima release Windows di una minor; per la v0.6 è la v0.6.1, dopo `publish`):
    - Si installa l'installer 0.6.0 pubblicato (SHA-256 verificato) e si inseriscono 50 risposte.
    - Si verifica `latest.json` della 0.6.1 con la chiave pubblica della 0.6.0, con un controllo negativo su un byte modificato.
    - Si prende l'aggiornamento da Informazioni nell'app installata. Si verificano la 0.6.1, i 50 eventi, lo stesso testo di Progressi, e nulla in HKLM o in Programmi.
    - Il log va nel report del Tester.
    - Questo sostituisce il `update-proof.yml` manuale di D-08. La prova alla RC è la prova generale sul tag `-rc`; una prova reale tra due RC è impossibile, perché l'updater non offre mai le pre-release.
  - **In caso di errore**:
    - Nessun tag si sposta. La correzione esce come patch successiva.
    - Se il difetto è nell'updater della 0.6.0, l'Aiuto dice a chi ha la 0.6.0 di scaricare di nuovo l'installer, e la prova si ripete dalla prima versione pubblicata il cui updater funziona.
    - La milestone v0.6 resta aperta finché una prova reale non passa.
  - **Nell'app**:
    - L'app controlla all'avvio e al più una volta al giorno. Non controlla né installa mai durante il test, un'esercitazione o una simulazione.
    - Un controllo offline o fallito resta silenzioso.
    - "È pronta una nuova versione." [Aggiorna] [Non ora] sta nello spazio avvisi di Oggi (D-29; "Non ora" vale 7 giorni).
    - Informazioni, nell'app Windows, ha "Cerca aggiornamenti".
    - L'installazione attende le scritture in corso, chiude il database, installa per utente (NSIS passive) e riavvia.
    - L'host degli aggiornamenti resta fuori dalla CSP (D-26).
    - L'origine `http://tauri.localhost` e l'identificatore `it.vialibera.app` sono congelati dalla 0.6.0 (D-25); un test unitario fallisce se uno dei due cambia.
  - **Link all'installer**: `INSTALLER_URL` è l'allegato con nome fisso qui sopra. I passi numerati dell'Aiuto compaiono dalla 0.6.0 (D-28).
  - **Runner Windows**: solo sui tag dalla v0.6.0. Nessun job Windows `workflow_dispatch` (D-26 invariata).
  - **Rischi noti, nel report**: il download di WebView2 non viene provato sul runner. Una 0.6.1 difettosa arriva a chi ha la 0.6.0 prima che la sua prova fallisca; la prova generale serve a renderlo improbabile. Se le finestre di dialogo native del percorso 3 sono instabili, si ripiega sul controllo di reinstallazione di D-08.
- **Motivo**: l'unica prova che conta è il vecchio binario distribuito che prende il nuovo binario distribuito dal suo endpoint reale. La prova generale trova gli stessi difetti prima di pubblicare, al costo di due build su due tipi di tag.

### D-55 Parità di M5 e dati reali delle risposte in simulazione (voci #1, #2)
- **Problema**:
  - L'M5 dell'app è una copia di `goals.bookTheExam`, e le due differiscono sulle simulazioni brevi o abbandonate, quindi le soglie provano codice che non viene distribuito.
  - Le risposte in simulazione sono salvate con `ms` 0 e `changed` 0. Questo falsa il ritmo, i minuti effettivi e M1, e lascia i minuti delle simulazioni fuori dalla giornata.
- **Pareri**: Tester (blocco: le soglie devono provare il codice distribuito), BE, SME (testo della riga nel Riepilogo), PO.
- **Decisione**:
  - **M5** chiama `bookTheExam` tramite un'unica funzione sulle simulazioni contate, con `n` = 30 per ogni simulazione consegnata o scaduta; le abbandonate restano fuori (D-34). Il simulatore usa la stessa regola. Un test di parità su liste casuali di simulazioni, e `LegacyRates` uguale a `chapterRates` entro 1e-9. Per alcuni storici M5 cambia: è una scoperta, che il Tester elenca.
  - **Risposte in simulazione**:
    - Ogni simulazione salva `ms` e `changed`: 1 (da giusta a sbagliata), 2 (altro cambio) o 0.
    - I minuti delle simulazioni contano nella giornata e nei minuti effettivi.
    - La finestra del ritmo salta `ms = 0`, anche nella riproduzione.
    - Le nuove sessioni di simulazione portano `timed: true`. Il conteggio dei cambi di M1, e l'aggiornamento della lettura dagli eventi di simulazione, usano solo simulazioni con `timed`.
    - La riga nel Riepilogo è "Changed answers: {n}, {m} from right to wrong." / "Risposte cambiate: {n}, {m} da giusta a sbagliata.", mostrata solo con n > 0. Lo SME la conferma.
  - **`ENGINE_VERSION`** diventa `v0.6.0`, così il piano si ricostruisce una volta il giorno dell'aggiornamento (D-21).
  - **Soglie**: nessuna riga delle soglie e nessun valore di `LIMITS` cambia. Il set obiettivo di D-49 si ripete sulle basi 1000, 5000 e 1.000.000. Se una riga bloccante fallisce, la parte dei minuti di simulazione resta ferma (i dati salvati escono comunque) e i numeri tornano al PO, al Tester e allo SME.
- **Motivo**: una soglia che prova una copia non prova nulla. I dati delle simulazioni sono un difetto di correttezza, e la decisione li mette al primo posto.

### D-56 Estrazione della simulazione, freschezza, niente ripetizione nello stesso giorno, affermazione vera sulla stessa regola (voci #3, #5, #6)
- **Problema**:
  - L'estrazione della simulazione ignora ciò che lo studente ha visto ieri.
  - Le simulazioni non salvano né la loro freschezza né i sottoargomenti sbagliati.
  - Un errore può tornare lo stesso giorno.
  - Dopo una risposta sbagliata lo studente non vede mai un'affermazione vera della stessa regola.
- **Pareri**: BE e SME (finestra di 14 giorni sulle domande non viste), Tester (le simulazioni "tiepide" non gonfiano l'abilità; il danno è nella prenotazione), SME (didattica della scheda), PO (decisione).
- **Decisione**:
  - **Estrazione**:
    - Le domande con risposta negli ultimi 3 giorni vanno per ultime, poi le meno recenti; quelle mai viste vengono prima.
    - Restano le regole su quote e figure (D-32).
    - La finestra di 14 giorni è solo una variante del simulatore.
  - **Righe delle simulazioni**:
    - `TestRow.fresh` è vero quando almeno 0,7 delle 30 domande non hanno avuto risposta nei 14 giorni prima.
    - `TestRow.missedSubs` contiene i sottoargomenti delle domande sbagliate e senza risposta.
    - Le righe senza questi campi contano come fresche.
    - Nella v0.6 nulla usa `fresh` per la prenotazione. Quella è la voce #9 e richiede una voce propria che modifichi D-05, di competenza dello SME.
  - **Stesso giorno**: una domanda sbagliata non torna più quel giorno, né nei completamenti né nei ripassi. `ItemState.lastWrongDay` garantisce che una risposta giusta nel giorno dell'errore non dia credito per la chiusura. Per il resto la chiusura di D-06 non cambia (veto dello SME nella decisione).
  - **Affermazione vera sulla stessa regola**:
    - Solo in esercitazione, dopo una risposta sbagliata.
    - È un'affermazione VERO dello stesso sottoargomento, dal banco v1, prima quelle non viste.
    - Compare sotto il Perché come "True, on the same rule" / "Vera, sulla stessa regola" (da confermare dallo SME), con l'affermazione in italiano.
    - È una lettura, non una domanda. Non scrive alcun evento di risposta, quindi la riproduzione non cambia.
    - Resta fuori dal piano di quel giorno, e l'estrazione della simulazione la tratta come vista quel giorno.
    - Non compare mai nel test, in una simulazione o nel Riepilogo.
    - **Modificato da D-60**: l'affermazione deve essere sulla stessa regola (stessa figura, o una parola di contenuto in comune) e non è mai un errore aperto né una lettura degli ultimi 14 giorni. Se non ne resta nessuna, la scheda non compare; non c'è ripiego.
- **Motivo**: sono i punti della decisione su igiene delle simulazioni e ripasso degli errori che non cambiano alcuna soglia. La prenotazione resta su D-05 fino alla voce propria dello SME.

### D-57 Ripasso degli errori con domande sorelle e la sua soglia di rilascio (voce #4, con #11 e #12 per quanto serve)
- **Problema**: dopo una simulazione, "Practise these N" ripropone le stesse frasi. La decisione la sostituisce con domande sorelle sulla stessa regola, ma solo se il simulatore mostra un guadagno (veto del Tester). Il giudizio richiede misure che possano fallire.
- **Pareri**:
  - BE: modalità `'w'`.
  - SME: `'s'` o `'w'`, purché dichiarato; chiusura invariata.
  - Tester: l'ablazione deve superare il rumore dei semi, con controlli che mostrino che può dire di no.
  - PO: decisione.
- **Decisione**:
  - **Disegno**: come in `docs/stories/v0.6.md` E6.
    - Per ogni sottoargomento sbagliato, la scheda della regola, poi 3 domande sorelle dal banco: senza risposta negli ultimi 3 giorni, prima quelle non viste, almeno una con la risposta opposta. Si ripiega sul capitolo sotto le 4 domande.
    - Al massimo 5 sottoargomenti o circa 12 minuti. Vengono prima i sottoargomenti sbagliati in 2 delle ultime 5 simulazioni.
    - Lo stesso passo segue un'esercitazione con errori.
    - Modalità `'w'`: si aggiorna il sottoargomento, non il livello.
    - Esente da `dedupeTopics` e `mergeBlocks`.
    - Un nuovo codice di motivo `errors` entra nella lista chiusa di D-32, con la frase "Same rules as your mistakes, new questions." / "Stesse regole degli errori, domande nuove."
  - **Interruttore**: `TUNE.errSiblings`. Spento significa la ripetizione di oggi.
  - **Strumenti**:
    - Il simulatore esegue il passo di ripasso in entrambi i rami, e `--ablate errSiblings` esegue rami appaiati (stessi studenti, semi e minuti).
    - Nuove colonne, solo riportate: AUC entro lo studente, pendenza della calibrazione, `eceFirst`, e scarto di E con segno ai giorni 10, 20 e 30.
    - Controlli: la precisione corrente non supera l'AUC 0,65; un pianificatore casuale perde sull'E vero; un ramo con sorelle finte (da un altro capitolo a caso) non mostra guadagno.
    - Invarianti di `buildPlan` e test della chiusura di D-06.
    - Nessuna delle nuove colonne blocca un rilascio. I loro limiti diventano bloccanti solo con una voce successiva, dopo essere stati misurati sulle basi 1000 e 5000.
  - **Soglia di rilascio**:
    - Taratura sulle basi 1000 e 5000.
    - Giudizio una sola volta sulla base di verifica **2.000.000**, nominata qui e mai eseguita prima: 6 personas di soglia × 50 studenti, 30 giorni, appaiati.
    - `errSiblings` esce acceso solo se ogni riga è rispettata:

    | Riga | Limite |
    |---|---|
    | Differenza media appaiata dell'E vero al giorno 30, acceso meno spento | sotto 0, con l'estremo alto dell'intervallo bootstrap al 95% (2.000 ricampionamenti sugli studenti) sotto 0 |
    | Personas significativamente peggiori (intervallo al 95% della differenza appaiata tutto sopra 0) | 0 su 6 |
    | Tutte le righe delle soglie di rilascio esistenti (TEST-PLAN sezione 5, D-49) con l'interruttore acceso | superate |
    | `eceFirst`, acceso meno spento | al più +0,01 |
    | AUC entro lo studente, acceso meno spento | almeno −0,01 |
    | Pendenza della calibrazione, acceso | in 0,8–1,2, o non più lontana da 1 che da spento |
    | Ramo con sorelle finte, stessa base | nessun guadagno (il suo intervallo arriva a 0 o sopra); altrimenti la soglia è nulla e il Tester indaga |

  - **Se la soglia fallisce**:
    - Il codice entra con l'interruttore spento.
    - La tabella va nel report.
    - La voce si riprende nella v0.9 con la ri-taratura combinata (#15-#17), su una nuova base di verifica nominata prima del run.
  - **Soglie**: nessuna riga delle soglie esistenti e nessun valore di `LIMITS` cambia.
  - **Accettazione**:
    - Il Tester accetta la soglia di rilascio come condizione della decisione stessa. Lo SME accetta la modalità `'w'` e la chiusura di D-06 invariata.
    - Entrambi confermano i numeri di questa voce nel prossimo report dei test. Fino ad allora è provvisoria e `errSiblings` resta spento.
- **Motivo**: dai dati di A il cambiamento è plausibile (la maggior parte degli errori in simulazione viene da domande mai sbagliate prima). Tocca però la selezione e l'aggiornamento dell'abilità, quindi esce solo quando un run appaiato su una base nuova mostra che abbassa l'E vero e lascia intatta la calibrazione.

### D-58 v0.6 Track E: basi del nuovo run delle soglie e verdetto sul ripasso con domande sorelle (D-49, D-55, D-56, D-57)
- **Problema**: la Track E cambia quello che il simulatore pianifica e chiede: l'estrazione della simulazione con le domande mai viste prima (D-56), niente ripetizione nello stesso giorno (D-56), la ripetizione delle domande sbagliate di una simulazione come passo dell'allievo simulato dopo ogni simulazione (D-57: il passo di ripasso c'è in entrambi i rami) e l'ablazione appaiata del ripasso degli errori. D-49 chiede un nuovo run delle soglie sui semi di taratura e su una base di verifica ogni volta che i numeri delle soglie possono muoversi.
- **Decisione**:
  - **Base di verifica per il nuovo run delle soglie della v0.6: 3.000.000**, nominata qui prima del run e mai usata prima. Il run copre anche le basi 1000 e 5000 (taratura) e 1.000.000 (wave 4), tutti gli insiemi, 50 allievi per persona.
  - L'ablazione di D-57 si giudica una volta sola sulla base 2.000.000, come la nomina D-57.
  - Nessuna riga delle soglie e nessun valore di `LIMITS` cambia.
  - **Risultato del primo run, e cosa si trattiene**: se l'allievo simulato rifà le domande sbagliate dopo ogni simulazione (il passo di ripasso di D-57, ramo spento), la base 1.000.000 non passa due righe bloccanti dell'insieme degli obiettivi: 3 date irraggiungibili su 1511 mostrate in linea, e 929 casi chiari su 932 non mostrati in linea (le 3 letture vengono da un solo allievo fastForgetter che non arriva mai pronto, lette al giorno 35). Le basi 1000, 5000 e 3.000.000 passano tutte le righe bloccanti. Con un run per commit sull'insieme degli obiettivi della base 1.000.000, le modifiche di D-55 e D-56 passano (0 su 1513); è il passo a muovere la riga. Il passo resta quindi fuori dai run delle soglie di rilascio: `TUNE.errStep` (solo simulatore) è spento lì, come in D-49, e acceso in entrambi i rami dell'ablazione di D-57. L'app non cambia: la ripetizione dopo una simulazione è quella che l'allievo ha già. I numeri vanno al PO, al Tester e allo SME: le soglie possono essere ottimiste per chi usa la ripetizione.
  - **La base 4.000.000** è nominata qui, prima del run, come base di verifica per la configurazione finale, perché la 3.000.000 è stata letta prima di togliere il passo.
  - **Secondo risultato, e cosa si trattiene**: senza il passo, la base 5000 non passa la riga bloccante "casi obiettivo della coorte: irraggiungibili mostrati raggiungibili", 1 su 287 (le basi 1000, 1.000.000 e 4.000.000 passano tutte le righe bloccanti). Con un run per commit sull'insieme delle soglie della base 5000: prima dell'estrazione di D-56 0 su 286, con essa 1 su 287, e la regola dello stesso giorno non cambia nulla. L'estrazione con le domande mai viste prima si trattiene quindi: `TUNE.unseenDraw` è spento, e la simulazione del piano e quella libera usano l'estrazione casuale semplice (D-32). `TestRow.fresh` e `missedSubs` si salvano lo stesso, e la regola dello stesso giorno e la scheda "Vera, sulla stessa regola" escono. L'estrazione torna con la voce dello SME sulla prenotazione (voce #9) o con la ri-taratura della v0.9, su una nuova base di verifica.
  - **La base 6.000.000** è nominata qui, prima del run, come base di verifica per questa configurazione finale, perché la 4.000.000 è stata letta con l'estrazione accesa.
- **Risultati, configurazione finale** (estrazione trattenuta, passo tolto; 50 allievi per persona, tutti gli insiemi, 30 giorni; insieme degli obiettivi 30 per persona):

  | Base | E vero motore vs port | ECE | MAE di E g10-30 | Precisione / richiamo di "non raggiungibile" | Casi chiari mostrati "non raggiungibile" / con ore finite | Quota "al limite" | Prenota: probabilità vera di passare | Righe bloccanti |
  |---|---|---|---|---|---|---|---|---|
  | 1000 | 4,902 vs 5,290 | 0,0144 | 0,503 | 0,764 / 0,727 | 0,774 / 0,964 | 0,407 | 0,970 | tutte passano (tempi 603 ms con altri lavori sulla macchina; 282 ms da solo con `STRESS_STRICT=1`) |
  | 5000 | 4,794 vs 5,178 | 0,0140 | 0,523 | 0,744 / 0,729 | 0,768 / 0,984 | 0,403 | 0,966 | tutte passano |
  | 1.000.000 | 4,881 vs 5,260 | 0,0156 | 0,526 | 0,747 / 0,733 | 0,764 / 0,981 | 0,398 | 0,966 | tutte passano |
  | 6.000.000 (verifica) | 4,871 vs 5,245 | 0,0145 | 0,510 | 0,758 / 0,737 | 0,789 / 0,970 | 0,404 | 0,966 | tutte passano |

  La base 1000 dà gli stessi numeri delle soglie di prima della Track E. Solo nel report (D-57): AUC dentro l'allievo da 0,670 a 0,674 contro 0,532-0,535 dell'accuratezza corrente, pendenza di calibrazione da 1,222 a 1,257, `eceFirst` da 0,0081 a 0,0105.
- **Verdetto su `errSiblings`: resta spento.**
  - Taratura (appaiata, 300 allievi per base). Come progettato, dopo le simulazioni e dopo la pratica con errori: acceso − spento +0,040 (da +0,034 a +0,046) sulla 1000 e +0,048 (da +0,041 a +0,055) sulla 5000, tutte e 6 le persone peggiori su entrambe. Solo dopo le simulazioni (`errPractice` spento): −0,014 (da −0,020 a −0,008) sulla 1000, −0,003 (da −0,009 a +0,003) sulla 5000. Il run giudicato ha usato la variante solo dopo le simulazioni.
  - Giudicato sulla base 2.000.000 (solo dopo le simulazioni, appaiato, 300 allievi, una volta sola, con l'estrazione di D-56 ancora accesa):

    | Riga | Valore | Esito |
    |---|---|---|
    | Differenza media appaiata dell'E vero al giorno 30, acceso − spento | −0,012 (da −0,019 a −0,005) | passa |
    | Persone significativamente peggiori | 0 su 6 | passa |
    | `eceFirst`, acceso − spento | +0,0009 (0,0083 vs 0,0075) | passa |
    | AUC dentro l'allievo, acceso − spento | +0,0117 (0,6700 vs 0,6583) | passa |
    | Pendenza di calibrazione da acceso | 1,241 (spento 0,993) | **non passa** |
    | Ramo con sorelle finte, finto − spento | −0,005 (da −0,012 a +0,002) | passa |
    | Righe delle soglie di rilascio da acceso | non eseguite, la riga della pendenza non passa già | — |

  - La soglia non passa per la riga della pendenza, e il guadagno è piccolo (0,012 su circa 5 errori) e non regge sulla base 5000. Il codice entra con `errSiblings` spento; l'app tiene la ripetizione. Si riprende nella v0.9 (#15-#17) su una nuova base di verifica.
  - Per il Tester: senza la ripetizione la pendenza del motore è circa 1,25 su ogni base (tabella sopra). La pendenza vicina a 1 del ramo spento viene dalle risposte ripetute, quindi la riga della pendenza, così com'è scritta, si confronta con quella. Una voce successiva può voler misurare la pendenza senza le modalità di ripasso.
- **Accettazione**: il Tester e lo SME confermano questi numeri, le due trattenute e il verdetto nel prossimo report dei test. Fino ad allora la voce è provvisoria; i due interruttori restano spenti in ogni caso.
- **Motivo**: D-55 e D-56 dicono che una parte che muove una riga bloccante si trattiene e i suoi numeri si riportano. Ogni trattenuta è stata trovata con un run per commit, e ogni numero finale viene da una base di verifica nominata prima del suo run.

### D-59 Correzioni del primo giro di revisione della v0.6 (S0, W3 e W5 su main, il test dell'origine bloccata, il piano di rilascio)
- **Problema**: il primo giro (`w5-r1-qa.md` B1–B5, `w5-r1-ux.md` B1) ha trovato la metà Windows della v0.6 assente da `main`: niente `src/platform/`, `INSTALLER_URL` ancora su `/releases/latest`, nessun avviso di aggiornamento, nessun "Cerca aggiornamenti", nessuna stringa dell'updater, nessun `tauri-conf.test.ts`. Un tag avrebbe fatto fallire di proposito `windows-smoke` W3.3 e i due job di aggiornamento, e quel numero di versione sarebbe andato perso. Il piano di rilascio saltava inoltre sia la prova generale sia la prova reale sul tag dopo un `v0.6.0` fallito.
- **Pareri**: Tester (B1–B5, R1), UX (B1), SME (`w5-r1-sme.md` m4: conferma le stringhe di S0, W3 e W5 quando esistono). FE e BE hanno corretto tutto in un solo passaggio sulle due tracce; il PO accetta questa eccezione una tantum alla divisione dei file di D-53, perché S0 era il raccordo mancante e nessun altro aveva lavoro aperto su quei file.
- **Decisione**:
  - **Raccordo S0**: `src/platform/windows.ts` contiene `REPO_URL`, `ISSUES_URL`, `INSTALLER_URL`, `isWindowsApp`, `APP_VERSION`, `windowsInstallerPublished` e `openExternal`; `api.ts` li riesporta. `api.ts` aggiunge ciò che serve all'updater: `whenReady`, `kvGet` / `kvSet`, `localDay`, `daysApart`, `inLiveSession` (la rotta è il test iniziale, una sessione o la simulazione) e `closeForUpdate` (le scritture delle risposte in sospeso terminano, il database si chiude, e una funzione lo riapre). `TodayExtras.noticeDay` è falso il primo giorno.
  - **Updater W3** (`src/platform/updater.ts`), che riempie l'API di S0:
    - Controllo all'avvio quando l'archivio è pronto, poi ogni ora si guarda se il giorno locale è cambiato. Un controllo al giorno (`updateCheckedOn`, scritto a ogni tentativo, quindi conta anche un avvio senza rete). Durante una sessione il controllo aspetta e parte al primo cambio di rotta fuori dalla sessione.
    - Ogni errore del controllo è `offline`, silenzioso all'avvio. `updateFound` conserva la versione trovata, così un riavvio nello stesso giorno la offre ancora senza una nuova richiesta; "Aggiorna" poi la richiede.
    - "Aggiorna": download (la firma si verifica qui, quindi un file falso fallisce prima che si chiuda qualcosa), poi `closeForUpdate`, poi installazione (NSIS passive), poi riavvio. Se qualcosa fallisce dopo la chiusura il database si riapre; lo stato è `failed`.
    - I plugin si caricano solo con `import()` dietro `isWindowsApp()`: non sono nel blocco iniziale del bundle web.
  - **Oggi** (ordine di D-29: obiettivo → aggiornamento → backup → installazione): `UpdateNotice` sotto il percorso quando un aggiornamento è pronto, in un giorno con avvisi, senza suggerimenti aperti e senza l'avviso sull'obiettivo. "Non ora" (`updateNotNow`) lo nasconde per 7 giorni e lascia vuoto lo spazio per questa visita.
  - **Informazioni** nell'app Windows comincia con una scheda "Aggiornamenti": "Versione X", un pulsante contornato ("Cerca aggiornamenti", oppure "Aggiorna" quando è stata trovata una versione o dopo un'installazione non riuscita) e una riga di stato. Chiavi aggiunte oltre le nove di S0, da confermare da UX e SME nel secondo giro: `update.checking` ("Checking…" / "Controllo in corso…"), `settings.about.updates` e `settings.help.updates` ("Updates" / "Aggiornamenti"), `settings.help.updatesBody` (la riga sugli aggiornamenti nell'Aiuto).
  - **W5**: `INSTALLER_URL` è `…/releases/latest/download/ViaLibera-setup.exe`. I passaggi numerati dell'Aiuto compaiono già dalla 0.6.0 (`windowsInstallerPublished()`); il primo giro non li ha visti perché ha catturato una build 0.5.1. L'Aiuto aggiunge la riga sugli aggiornamenti sul web (sotto i passaggi) e come scheda propria nell'app Windows.
  - **W2.9, B4**: `src/platform/tauri-conf.test.ts` fallisce se cambia l'identificativo, se una finestra imposta `useHttpsScheme`, se il frontend non è la `dist/` inclusa (l'origine), se il lato Rust crea una propria WebView, se cambia la CSP (W3 criterio 4) o se cambia l'endpoint dell'updater. La CI delle PR esegue `npx vitest run src/platform` (nuovo passo in `pr.yml`), quindi gira prima di ogni tag. Le esecuzioni rosse sono in `docs/test-reports/v0.6-r1-fixes.md`.
  - **Piano di rilascio, B5**: le regole passano in `.github/scripts/release-plan.mjs`, che `meta` legge da `gh release list` (pubblicata = né bozza né pre-release):
    - `update-rehearsal` gira su ogni tag `-rc`, e su ogni tag Windows finché non esiste una release pubblicata del suo `major.minor`. Un `v0.6.0` fallito lascia quindi la prova generale a `v0.6.1`.
    - `update-proof` gira sul primo tag non rc dopo la prima release pubblicata della minor (esattamente una release pubblicata della minor, più vecchia del tag), partendo da quella. Un tag che fallisce prima di `publish` si corregge in avanti e la patch successiva rifà la prova. Dopo una seconda release pubblicata della minor la prova richiede `VL_UPDATE_PROOF`, come dice D-54.
    - Le due simulazioni chieste dal Tester ("0.6.0 fallita, poi 0.6.1" e "0.6.0 pubblicata, poi 0.6.1") e gli altri casi sono test in `src/platform/release-plan.test.ts`.
    - Questo modifica in D-54 "prova generale sulla v0.6.0 e sui tag `-rc`" e "prova reale sulla v0.6.1".
  - **R1, accolta (PO)**: il primo tag Windows è `v0.6.0-rc.1`, da un `main` verde dopo il secondo giro. Fa la prova generale, resta una pre-release (mai `latest`, niente Pages) e non consuma un numero di versione pubblico. `v0.6.0` segue quando il Tester registra il GO sul run dell'rc. È dentro D-26 (Windows solo sui tag dalla v0.6.0). Il commit di rilascio porta i campi di versione a `0.6.0-rc.1`.
  - **Invariato**: nessuna riga delle soglie, nessun valore di `LIMITS`, nessuna regola di D-49. I problemi maggiori del primo giro (qa M1–M10, ux M1–M4) restano aperti con i loro responsabili per il secondo giro. M1 ora si può testare: il riavvio di W2.6 può cancellare `updateCheckedOn` e rileggerlo. Aggiunto da D-60 (SME, secondo giro, M2): anche gli M1 e M2 del primo giro dello SME (la scheda sulla stessa regola) erano aperti per il tag v0.6.0; gli M3 e M4 del primo giro dello SME (titolo della scheda della regola, sorella con risposta opposta sempre prima) sono condizioni per accendere `TUNE.errSiblings` nella v0.9, con la corrispondenza sottoargomento-nota dello SME in `content/lang/it/notes.json`.
- **Criterio di accettazione**: `npm test` e l'e2e locale completo passano; `tests/e2e/windows-app.spec.ts` copre le schermate che UX B1 elenca (avviso su Oggi con e senza l'avviso sull'obiettivo e il primo giorno, "Non ora", ogni riga di Informazioni compresa "L'aggiornamento non è riuscito", l'Aiuto nelle due build) a 1280×800, 1024×640 e 390×844 in IT e EN (`VL_CAPTURE=<cartella>`). Il Tester conferma B1–B5 chiusi, UX e SME confermano le stringhe nel secondo giro. Fino ad allora la voce è provvisoria.
- **Motivo**: le storie fanno di S0 la prima PR; senza, nessun tag Windows può passare. La regola del piano segue il caso di errore del Tester: la prova generale protegge la prima release di una minor, qualunque sia il numero di patch.

### D-60 Correzioni del secondo giro di revisione della v0.6 (scheda sulla stessa regola, nuovo tentativo di aggiornamento e helper, passi W2 che provano qualcosa, documenti del PO)
- **Problema**: il secondo giro (`w5-r2-qa.md`, `w5-r2-sme.md`, `w5-r2-ux.md`) ha fermato `v0.6.0-rc.1` e `v0.6.0`:
  - SME B1, B2 (M1, M2 del primo giro): la scheda sulla stessa regola pescava una qualsiasi affermazione VERA del sottoargomento (il 14% delle coppie senza figura non ha parole di contenuto in comune), e il ripiego poteva mostrare la risposta a un errore aperto o una lettura degli ultimi 14 giorni.
  - Tester B1: dopo il passo negativo della prova generale Informazioni mostra solo "Aggiorna", quindi il passo positivo non poteva mai premere "Cerca aggiornamenti"; e `installUpdate` teneva l'aggiornamento fallito, quindi un nuovo tentativo riusava la firma del primo manifesto.
  - Tester B2: in `update-proof` il controllo all'avvio della nuova installazione trova già la nuova versione, quindi lo stesso clic fallisce anche lì. La correzione deve stare nel tag v0.6.0, perché la 0.6.0 pubblicata è il punto di partenza di ogni primo aggiornamento.
  - Tester M1–M4 (primo giro, ancora bloccanti): W2.6 non faceva alcun controllo, W2.7 perdeva ogni avvio, la regola di ripiego di W2.5 non si poteva misurare, e `docs/WINDOWS.md` dichiarava prove inesistenti. M10: niente righe del TEST-PLAN per i passi Windows, righe vecchie nel TEST-PLAN e nel README, nessun RELEASE-NOTES.
- **Pareri**: SME (veto sulla scheda; via d'uscita 1 o 2, a scelta del PO), Tester (veto su B1, B2, M1–M4; chiede M11 e M13 nella stessa modifica), UX (nessun blocco; d'accordo con lo SME; N1, N2 e M1–M4 prima di `v0.6.0`). FE e BE hanno corretto tutto in un passaggio; il PO sceglie la via d'uscita 1 dello SME (correzione, nessun flag).
- **Decisione**:
  - **Scheda sulla stessa regola** (`src/model/sameRule.ts`, chiamata da `sameRuleFor` in `api.ts`):
    - Prima si escludono: l'affermazione sbagliata, questa sessione e il piano di oggi, ogni errore aperto (seguito e non chiuso) e ogni lettura mostrata negli ultimi 14 giorni. Non c'è ripiego.
    - Del resto va bene una sorella con la stessa figura, oppure con almeno una parola di contenuto in comune. Le parole di contenuto sono radici di 5 lettere di parole di almeno 4 lettere (`stems()` delle note sulle regole), tolte le parole funzionali italiane, le frasi fisse del banco ("Il segnale raffigurato", "Chi guida un veicolo", "Salvo diversa…") e le parole del nome del sottoargomento, che ogni sorella ha.
    - Ordine: stessa figura, poi più parole in comune, poi mai risposta; a parità, a caso. Nessuna va bene: nessuna scheda.
    - Sul banco attuale, senza storia, 3.320 delle 3.485 affermazioni FALSO verificate hanno ancora una scheda (1.295 di 1.452 senza figura; 2.025 di 2.026 con figura).
    - Test: `tests/model/sameRule.test.ts` (i due esempi del primo giro: l'errore sui 60 km/h non riceve mai l'affermazione sul vento laterale e riceve quella sui limiti di velocità; l'errore sul clacson non riceve scheda; prima la stessa figura; ogni scheda sul banco ha la figura o una parola in comune; con ogni sorella un errore aperto non c'è scheda; una sorella aperta, mostrata o occupata non è mai sostituita da una non collegata) e un test della facciata in `tests/ui/sameRule.test.ts` (una scheda non è mai un errore aperto).
    - Il titolo "True, on the same rule" / "Vera, sulla stessa regola" resta, da confermare dallo SME dopo aver rifatto il controllo delle coppie.
  - **Aggiornamenti, nel tag v0.6.0** (`src/platform/updater.ts`):
    - Un "Aggiorna" fallito dimentica l'aggiornamento trovato. Il successivo "Aggiorna" chiede di nuovo all'indirizzo, quindi un nuovo tentativo non riusa mai un file o una firma falliti. Test unitari: una firma sbagliata e poi quella giusta, "Aggiorna" due volte, installa la seconda; un'installazione fallita e poi niente in offerta finisce in "none".
    - Una versione trovata prima nello stesso giorno è offerta di nuovo solo se più recente di questa build (`isNewer`, una pre-release prima della sua release; Tester M13).
  - **Helper di Informazioni** (`tests/windows/about.ts`, condiviso dalle prove Windows e da `tests/e2e/windows-app.spec.ts`): legge lo stato in cui è Informazioni. Se c'è "Aggiorna" restituisce quella riga e non preme nulla; altrimenti aspetta la fine di un controllo in corso e preme "Cerca aggiornamenti".
    - Il passo positivo della prova generale e della prova reale riavvia prima l'app, come il prossimo avvio di chi studia. Informazioni offre allora l'aggiornamento da `updateFound` e "Aggiorna" chiede all'indirizzo.
    - Il passo di semina salva in `state.json` quello che Informazioni mostra dopo il controllo all'avvio; entrambi i riepiloghi lo stampano.
    - Nuova e2e sul ponte finto: una firma sbagliata e poi quella giusta, nella stessa sessione e di nuovo dopo un riavvio, con il registro delle chiamate del ponte (controllo, download e installazione con i loro identificativi); e il caso M13.
  - **Passi W2 che provano qualcosa**:
    - W2.6: il passo cancella `updateCheckedOn` e ricarica l'app con la regola del firewall attiva. Verifica che il giorno venga salvato di nuovo e che Informazioni dica "Controllo non riuscito. Sei connesso a internet?", e solo dopo che Oggi non mostri avvisi né alert (M1).
    - Ogni `attach()` ricarica la pagina dopo aver acceso il registro delle richieste, quindi ogni avvio è nel registro di W2.7 (M2). Le richieste tra due passi no, e `WINDOWS.md` lo dice.
    - W2.5 gira con `--repeat-each 5`; il riepilogo dà quante esecuzioni passano, e 2 errori su 5 fanno scattare il ripiego D-08 (M3).
    - W3.3 interroga prima l'indirizzo: con HTTP 200 vuole "Hai già l'ultima versione.", altrimenti accetta solo "Controllo non riuscito" e il riepilogo dice che l'indirizzo reale non è provabile prima del primo rilascio. I "Rischi noti" di `WINDOWS.md` nominano il buco (M11).
    - `tauri-conf.test.ts` controlla le misure della finestra, 1100×680 e minimo 1024×640. `WINDOWS.md` segna come non provati la misura esatta all'avvio e la finestra in primo piano, dice "Nessun dato di studio viene inviato" e dà alle righe di W2.6 e W2.7 le loro prove reali, in EN e IT (M4).
  - **Documenti del PO (M10)**: la sezione 2 del TEST-PLAN ha una riga per ogni nome di passo Windows di `release.yml`, e le righe su strategia, esecuzione del tag e rapporto seguono D-54 e D-59 (EN e IT). README e README.it portano al programma di installazione fisso. Esiste `docs/RELEASE-NOTES.md`, con le righe della v0.6.0 sull'app per Windows e sulla scheda.
  - **Stringhe** (SME, secondo giro, M1, m1): il passo 2 dell'Aiuto in italiano nomina l'avviso «Windows ha protetto il PC», come fa Windows; la riga Aggiornamenti dell'Aiuto cita «Cerca aggiornamenti». Il Tester conferma comunque il titolo di SmartScreen su un Windows italiano prima di `v0.6.0`.
  - **UI-SPEC** 5.6 (EN, IT) descrive la scheda sulla stessa regola e il caso senza scheda; la 5.12 dice che "Aggiorna" dopo un errore chiede di nuovo, e quando una versione trovata prima viene offerta.
  - **Invariato**: nessuna riga delle soglie, nessun valore di `LIMITS`, nessuna regola di D-49, nessun formato salvato; le chiavi kv sono le stesse. Sul web l'unico cambiamento visibile sono schede sulla stessa regola meno frequenti e più pertinenti.
  - **Ancora aperti, con i responsabili**: lo SME rifà il controllo delle coppie e conferma il titolo di D-56. Tester, secondo giro, M5–M9 (DEF-45–DEF-49) e M12 (BE, registra il PO). UX N1 (focus nei controlli di aggiornamento), N2 (numeri dei passaggi di installazione), M1 e M4 del primo giro e i minori, prima di `v0.6.0`. SME, secondo giro, M1 (titolo su Windows italiano) nell'esecuzione della rc.
- **Accettazione**: `npm test`, l'e2e locale completa e `tsc -p tests/windows` passano. Il Tester conferma chiusi B1, B2, M1–M4, M10, M11 e M13, e lo SME conferma chiusi B1 e B2, nel terzo giro. Fino ad allora la voce è provvisoria.
- **Motivo**: la via d'uscita 1 dello SME tiene la scheda che D-56 distribuisce, sulla regola che promette. Le correzioni degli aggiornamenti vanno nella 0.6.0 perché il suo aggiornatore non si può cambiare dopo l'uscita. I passi W2 sono il minimo del Tester per un'esecuzione della rc che valga il suo numero.

### D-61 Correzioni del terzo giro di revisione della v0.6, prima del tag `v0.6.0` (parole di predicato, focus dell'aggiornamento, numeri dei passi, regola W2.5, hash della prova, tempi del tag)
- **Problema**: il terzo giro (`w5-r3-qa.md`, `w5-r3-sme.md`, `w5-r3-ux.md`) ha dato GO per `v0.6.0-rc.1` e ha elencato cosa serve ancora per `v0.6.0`: SME M1 (una sola parola di predicato fa una scheda "stessa regola", circa il 4% delle prime schede), UX R1, N1, N2, M1 e M4, Tester M14 (un errore W2.5 su 5 fa fallire il tag, quindi il ripiego "2 su 5" non può mai valere), M8 (la ricerca dell'hash della prova richiede un'esecuzione tutta verde e un artefatto che scade), M15 e M5 (test unitari legati ai tempi nel job `web` del tag), M7 (la ripetizione esclusa dalle soglie non è nel TEST-PLAN), M12, m2 e m3.
- **Pareri**: SME (veto sulla scheda; ha dato la regola e l'elenco delle radici), UX (R1 rimanda allo SME; N1, N2, M1, M4), Tester (veto; M14 opzioni (a) o (b), M8 preferisce l'asset). FE e BE hanno corretto tutto in un passaggio; il PO consente di nuovo, una volta, di superare la divisione dei file di D-53, come in D-59, perché ogni punto rimasto era sulla strada di `v0.6.0`.
- **Decisione**:
  - **Scheda sulla stessa regola** (`src/model/sameRule.ts`, SME M1): `PREDICATE_STEMS` contiene le 22 radici dello SME; `atten`, `veloc`, `massi`, `dista` e `sosta` restano parole di contenuto. `sameRuleLink`: stessa figura; oppure, se quella sbagliata non ha figura, una radice in comune fuori dall'elenco o due radici in comune di qualsiasi tipo; oppure, se ha una figura e l'altra ne ha un'altra o nessuna, due radici in comune fuori dall'elenco. "Due di qualsiasi tipo" non conta le collisioni `prest` e `propr`: contandole, il terzo esempio dello SME prendeva ancora i moduli dell'assicurazione. Sulla banca senza storia 3.218 delle 3.485 affermazioni FALSE controllate hanno ancora una prima scheda (2.004 su 2.026 con figura, 1.214 su 1.459 senza; lo SME ne stimava 3.219). Test: i tre esempi dello SME danno nessuna scheda o una sulla regola, "Caso pioggia" ha ancora una scheda, i casi della regola, e il test su tutta la banca verifica `sameRuleLink`.
  - **Comandi dell'aggiornamento** (UX N1 e minore 6): in Informazioni un solo pulsante che cambia etichetta, con `aria-disabled` e mai `disabled`, così il focus resta su di esso. Anche i pulsanti dell'avviso di Oggi usano `aria-disabled`. Dopo "Non ora", e dopo un nuovo tentativo che non trova nulla, il focus va al titolo di Oggi; il nuovo tentativo annuncia anche "Hai già l'ultima versione.".
  - **Passi dell'Aiuto** (UX N2): `.step` è `display: list-item` con un `div` flessibile interno, quindi i tre passi mostrano 1, 2, 3.
  - **Scheda visibile a 1024×640** (UX M1): lo scorrimento dopo l'esito tiene conto della scheda. Si legge per intero se l'affermazione può restare visibile (prima D-45); altrimenti almeno il titolo e due righe escono dalla sfumatura, finché la riga dell'esito resta sotto la barra.
  - **Risposte cambiate** (UX M4, SME giro 1 m1): due frasi con il plurale su ciascun numero: "Hai cambiato 8 risposte. 4 volte una risposta giusta è diventata sbagliata." e, per 0, "Nessuna risposta giusta è diventata sbagliata.". Lo SME conferma l'italiano nella prossima revisione.
  - **Regola W2.5** (Tester M14, opzione (a)): W2.5 gira dopo W2.9; il passo fa fallire il job a 2 o più errori su 5; 1 errore è un avviso, una riga nel riepilogo e un difetto. Il controllo D-08 della reinstallazione ora esiste (registra, disinstalla, reinstalla, confronta numero di risposte e piano), poi W2.7.
  - **Hash della prova** (Tester M8, l'asset): `publish` carica `SHA256SUMS` come asset della Release; `update-proof` lo legge dalla versione precedente, e per una versione senza l'asset cerca l'artefatto `release-hashes` nelle esecuzioni completate di quel tag. Deve stare nel commit di `v0.6.0`.
  - **Tempi del tag** (Tester M15, M5): il job `web` del tag esegue `npx vitest run --testTimeout=90000` con `VL_TIMING_SCALE=3`; la CI di Main mantiene i limiti normali.
  - **Ripetizione fuori dalle soglie** (Tester M7, DEF-45): nota nella sezione 5 del TEST-PLAN.
  - **Una prova rossa** (Tester M12): se `update-proof` di un tag è rosso, il PO imposta lo stesso giorno la variabile `VL_UPDATE_PROOF=true`.
  - **Campi della versione** (Tester m2): `package.json`, `package-lock.json` e `src-tauri/Cargo.toml`; scritto nel TEST-PLAN.
  - **WINDOWS.md** (Tester m3): la frase sul firewall e il controllo della reinstallazione, in EN e IT.
  - **Non cambiato**: nessuna riga delle soglie, valore `LIMITS`, regola D-49, formato salvato o chiave kv.
- **Accettazione**: `npm test`, typecheck, lint, `tsc -p tests/windows`, `check-i18n` e l'e2e completo locale passano. Lo SME rifà il controllo degli abbinamenti e conferma il titolo D-56 e la riga italiana; UX conferma N1, N2, M1 e M4; il Tester conferma M14, M8, M15 e registra il GO per `v0.6.0`. Fino ad allora la voce è provvisoria.
- **Perché**: ogni punto era nell'elenco del Tester, dello SME o di UX per `v0.6.0`. Gli hash della prova e le parti che riguardano l'aggiornamento devono stare nella 0.6.0, perché una 0.6.0 pubblicata non cambia più.

### D-62 Cosa hanno trovato le esecuzioni rc per Windows (da rc.1 a rc.9)
- **Problema**: i tag rc sono le prime esecuzioni dei job Windows. `v0.6.0-rc.1` (esecuzione 51397027995) si è fermata in `web`: `tests/model/content.test.ts` fallisce con `VL_RELEASE=1`, e `network.spec.ts` (`@smoke`) si aspettava la riga di prima della 0.6 "A Windows installer is coming." e una versione senza suffisso. `v0.6.0-rc.2` (51410488222) si è fermata in `windows`: `tauri::generate_context!` richiede `serde_json` come dipendenza diretta. `v0.6.0-rc.3` (51508997844) ha costruito l'installer (3.540.863 byte, `asInvoker`) e si è fermata a W2.3: il 7-Zip attuale non elenca più `[NSIS].nsi` e le intestazioni NSIS sono compresse, quindi il nome `MicrosoftEdgeWebview2Setup` non si vede.
- **Pareri**: Tester (sono errori del test o della build, nessuno dell'app sul web), BE, PO. Nessun tag spostato; ogni correzione va avanti con il numero rc successivo.
- **Decisione**:
  - Il pacchetto di prova del test dei contenuti ha un `listCheckedOn` datato. `network.spec.ts` accetta la riga "coming" (prima della 0.6.0) o il link all'installer fisso (dalla 0.6.0), e una versione con suffisso.
  - `src-tauri/Cargo.toml` aggiunge `serde` e `serde_json` come dipendenze dirette.
  - Per W2.3 la forma provata del passo WebView2 è: il nome nello script o nelle stringhe, altrimenti il plugin di download NSISdl in `$PLUGINSDIR`, che nel modello NSIS di Tauri usa solo il passo `downloadBootstrapper`. Cambia una forma di prova, non un limite delle soglie.
  - Trovato: la parte Rust viene compilata per la prima volta su un tag (DEF-50).
  - `v0.6.0-rc.4` si è installata per utente (versione pre-release presa così com'è) e si è fermata a W2.4: nessuna porta CDP. Con la diagnostica di `v0.6.0-rc.5` si vede che app e WebView2 girano e mostrano il Benvenuto, ma nulla ascolta sulla 9222. Il test ora imposta anche la chiave di criterio `AdditionalBrowserArguments` di WebView2 per l'exe, solo sul runner. Su `v0.6.0-rc.6` W2.4, W2.6, W3.3, W2.8 e W2.9 passano.
  - `v0.6.0-rc.6` non ha superato W2.5 in nessuna delle 5 esecuzioni: UI Automation non espone il campo "Nome file", e la finestra Apri appartiene al processo WebView2. `Dialog.ps1` ora trova la finestra di entrambi i processi e scrive il percorso con messaggi `WM_CHAR`, poi `IDOK`. Provato in locale su Windows 11 con la build rc.4.
  - `v0.6.0-rc.7`: tutto il job `windows-smoke` passa, W2.5 5 su 5 e i tre passi D-08 inclusi. La prova di aggiornamento si ferma al seed: About veniva letto prima del primo avvio completo. Ora il test fa prima il seed.
  - `v0.6.0-rc.8`: il controllo negativo legge "Impossibile controllare". Il server locale non aveva ricevuto richieste: il runner chiude un processo avviato in un passo quando il passo finisce. Ogni passo ora lo riavvia se non risponde (`Ensure-Serve.ps1`), e registra l'errore dell'updater.
  - `v0.6.0-rc.9` (51556408268): tutti i job verdi. Prova `0.6.0-rc.9` → `0.6.1-rc.9` sull'endpoint locale: 50 risposte, controllo negativo con dati invariati, aggiornamento per utente con le stesse 50 risposte e lo stesso Progresso. Pubblicata come pre-release (mai `latest`), nessun deploy di Pages. È la candidata per `v0.6.0`.
- **Accettazione**: la prossima esecuzione rc supera i passi che questi errori hanno fermato.
- **Perché**: i numeri rc servono a trovare questi errori senza spendere un numero di versione pubblico (D-59).

### D-63 `v0.6.1` è la patch della prova di aggiornamento: solo note di rilascio e versione
- **Problema**: `v0.6.0` è pubblicata (esecuzione 51565801126, tutti i job verdi, `releases/latest`). La milestone v0.6 richiede la prova di aggiornamento reale (W4b, D-54, D-59) sulla prima patch dopo di essa. Su `v0.6.0` non è stato trovato nessun difetto dell'app: i job Windows sono passati, Pages serve la 0.6.0 e `@smoke` sull'URL pubblico è passato 7 su 7 in 2 esecuzioni su 3 (in una `install.spec.ts` è fallito una volta ed è passato al nuovo tentativo, DEF-54).
- **Pareri**: PO (rilasciare subito la patch della prova, senza modifiche all'app che possano nascondere un difetto dell'aggiornamento), Tester (veto; la patch va costruita con lo stesso `release.yml` della `v0.6.0`, così un `update-proof` verde prova l'aggiornamento rilasciato e non uno nuovo), SME (nessuna modifica ai contenuti, niente da decidere).
- **Decisione**: `v0.6.1` contiene solo la sua sezione di `docs/RELEASE-NOTES.md` e i tre campi di versione. Nessuna modifica a codice, contenuti, workflow o test. Se `update-proof` fallisce, la correzione va avanti come `v0.6.2` (D-54); il piano prova di nuovo dalla `0.6.0` finché è l'unica 0.6 pubblicata.
- **Accettazione**: il job `update-proof` dell'esecuzione `v0.6.1` è verde e `docs/test-reports/wave-5-po.md` riporta id dell'esecuzione, hash e conteggi.
- **Perché**: il rilascio reale più piccolo; una prova su un'app invariata isola l'aggiornamento.

### D-64 `v0.6.1` ha saltato la prova di aggiornamento; correzione in avanti con `v0.6.2`
- **Problema**: l'esecuzione `v0.6.1` (51579248580) è verde e ha pubblicato `v0.6.1` come `latest`, ma `update-proof` è stato saltato. Il piano era giusto (`proof=true`, dalla `0.6.0`; lo stesso piano eseguito in locale concorda). L'`if` del job non aveva una funzione di stato, quindi GitHub ha aggiunto `success()`, che è falso quando un job antenato è stato saltato: `publish` dipende da `update-rehearsal`, e la prova locale è saltata su un tag di prova. Il job non poteva mai partire.
- **Pareri**: Tester (veto; la milestone resta aperta, D-54), BE (correzione di una riga, come già in `publish` e `pages`), PO.
- **Decisione**:
  - L'`if` di `update-proof` riceve `always() &&`. Nessun'altra modifica ad app, contenuti o test.
  - `v0.6.2` porta la correzione con le sue note di rilascio e la versione. `0.6.0` e `0.6.1` sono ora entrambe pubblicate, quindi il piano prova solo con `VL_UPDATE_PROOF=true` (D-54). Il PO imposta la variabile del repository per l'esecuzione `v0.6.2` e poi la toglie. La prova parte dalla `0.6.1`, l'ultima versione pubblicata (D-54). La sua app e il suo aggiornamento sono quelli della `0.6.0` con la sola versione cambiata (D-63), quindi un esito positivo copre anche l'aggiornamento della 0.6.0.
  - Nessun tag spostato.
- **Accettazione**: il job `update-proof` dell'esecuzione `v0.6.2` è verde; `wave-5-po.md` ne riporta le prove.
- **Perché**: correzione in avanti (D-54); la modifica più piccola che fa partire il job previsto.

### D-65 Prima visita da telefono: "Comincia" non aspetta mai la copia offline
- **Problema**: uno studente da telefono restava fermo su "Preparo le figure…" e ha chiesto una barra di caricamento (Reddit, 24/12/2026). D-31 teneva "Comincia" disattivato finché il service worker non controllava la pagina. Workbox riempie la precache (458 file, 5,0 MB, 414 figure) una richiesta alla volta, quindi l'attesa è di circa 458 andate e ritorno più i byte. Misure su telefoni emulati (`docs/test-reports/figures-phone.md`): 111 s a 150 ms per richiesta, ancora 239 file su 458 dopo 137 s su una rete lenta, e i 70 s del DEF-44 su un desktop. Una sola richiesta fallita rende inutile tutta l'installazione: da lì non succedeva più nulla, la riga fissa restava fino al limite di 2 minuti, e poi Oggi diceva "Ora funziona anche senza internet." quando non era vero.
- **Pareri**: FE e BE (causa e misure), UX (una vera barra con i numeri, non una rotellina), SME (le frasi in italiano), Tester (e2e da telefono con rete normale, lenta e con un errore), PO.
- **Decisione**:
  - "Comincia" è attivo subito; il limite di 2 minuti non c'è più. Finché il worker non subentra, il test iniziale carica le figure dalla rete. Una figura che non si carica viene ancora sostituita con un'altra domanda, senza eventi (D-31).
  - Sotto "Comincia", mentre l'app si salva per l'uso senza internet: una barra con un valore preciso (`role=progressbar`, `aria-valuenow` e `aria-valuemax`, testo del valore "n file su N") e lo stesso numero in testo. Il numero sono i file in Cache Storage rispetto ai file nel manifest di sw.js. File e non figure: i file dei contenuti arrivano per primi e su una rete lenta richiedono quasi un minuto, quindi un conteggio delle figure resterebbe a 0. Il numero non scende mai. Senza totale la barra è vuota (mai un riempimento che poi torna indietro) e il testo mostra il numero raggiunto. La barra cambia solo larghezza (nessun movimento con il movimento ridotto). Una riga di stato dice "Puoi già cominciare: le figure si caricano da internet."
  - Nessun file nuovo per 30 s (quiz.json da solo richiede circa 18 s a 50 KB/s): "Il salvataggio è lento o si è fermato. Puoi cominciare lo stesso: le figure si caricano da internet." Una volta mostrata, la riga sparisce solo dopo altri due file, così un file grande non la fa andare e venire.
  - L'installazione diventa inutile (o il worker sparisce senza uno attivo): l'attesa finisce subito. La barra sparisce e la riga dice "Non siamo riusciti a salvare l'app per usarla anche senza internet. Puoi cominciare lo stesso. Riproviamo la prossima volta che apri l'app." Promette un nuovo tentativo, non un risultato: il browser riprova alla visita successiva e tiene i file già salvati.
  - Quando il worker subentra dopo che la barra si è vista, la stessa riga di stato dice "Ora funziona anche senza internet." per 4 s, poi il riquadro sparisce. La riga di stato è un solo nodo che resta montato, così i lettori di schermo sentono ogni cambio.
  - Mentre il test iniziale usa le figure dalla rete, le risposte aspettano che la figura della domanda sia caricata o fallita (al massimo 8 s), così nessuna risposta riguarda una figura mai vista.
  - Oggi: "Ti prepariamo a usarla anche senza internet…" durante il salvataggio, seguito da "120 file su 458 salvati." fuori dalla regione live; "Ora funziona anche senza internet." solo quando è vero; dopo un'installazione non riuscita "Non siamo riusciti a salvare l'app per usarla anche senza internet. Riproviamo la prossima volta che apri l'app."
  - Prima che l'app si monti, `index.html` mostra "Via Libera: caricamento… / loading…", così una prima visita lenta non è una pagina bianca.
  - Italiano: sempre "noi" ("Salviamo l'app per usarla anche senza internet: 120 file su 458."), con "anche", perché non sembri che lo studente debba andare offline.
  - Il percorso offline aspetta ancora un worker che controlla la pagina prima di andare offline.
- **Accettazione**: passano `src/platform/offline.test.ts`, i test di unità di Test iniziale e Oggi e `tests/e2e/figures-load.spec.ts` (emulazione di Pixel 5 e iPhone 13 in Chromium: rete normale, lenta, una figura che fallisce), insieme a tutti i controlli esistenti.
- **Perché**: la copia offline non blocca mai uno studente, e la barra fa capire se l'app sta caricando o è ferma. La stima iniziale senza distorsioni di D-31 resta grazie alla sostituzione, che agisce solo su un caricamento fallito.
- **Dopo (BE)**: la precache è sequenziale; poche richieste in parallelo ridurrebbero di molte volte il riempimento alla prima visita. Un nuovo tentativo nella stessa visita dopo un'installazione non riuscita.

## Backlog del motore per la v0.9 (24/12/2026)

### D-66 Aggiunte alla prenotazione e simulazioni al giorno (voci #9, #10; modifica D-05)
- **Problema**: il "Prenota l'esame" di D-05 conta 3 simulazioni buone qualsiasi, anche "tiepide" (domande viste negli ultimi 14 giorni) e una serie che nasconde una simulazione molto brutta appena prima. Uno studente può anche fare una simulazione dopo l'altra nello stesso giorno finché tre vanno bene. D-56 salva `fresh` e `missedSubs` su ogni simulazione e ne rimanda l'uso alla voce propria dello SME.
- **Pareri**: SME (titolare di D-05): simulazioni fresche, nessuna delle ultime 5 sopra i 5 errori e, più avanti, "nessuna regola sbagliata in 2 delle ultime 5". PO: la parte sulla regola ripetuta resta un consiglio su M5 finché il simulatore non mostra che la soglia dell'85% regge. Tester: una curva di potenza e una quota di falsi "pronto" per la regola vecchia e quella nuova. BE: una sola regola, chiamata dalla M5 dell'app e dal simulatore (D-55).
- **Decisione**:
  - **"Prenota l'esame"** (`goals.bookTheExam`, `BOOK_RULE`): D-05 come prima (E ≤ 1,8, parte alta dell'intervallo ≤ 3,0, le ultime 3 simulazioni complete in 3 giorni diversi con 2 errori o meno), e inoltre:
    - ognuna di quelle 3 simulazioni è fresca (`TestRow.fresh`; una riga senza il campo conta come fresca, D-56);
    - nessuna delle ultime 5 simulazioni complete ha più di 5 errori (`BOOK_MAX_ERRORS`).
  - **Condizione (c)**, nessuna regola sbagliata in 2 delle ultime 5 simulazioni (`goals.repeatedRules`): un consiglio su Progressi quando "Prenota l'esame" è la tappa attuale ("Un consiglio prima di prenotare: hai sbagliato queste regole in 2 delle ultime 5 simulazioni: …", nomi delle regole in italiano), mai una condizione. `BOOK_RULE.repeat` resta spento fino a una voce successiva, dopo che il simulatore mostra che la riga della soglia regge anche con essa (il run qui sotto la riporta).
  - **Simulazioni al giorno** (`MOCKS_PER_DAY` = 2, `goals.countedPerDay`): una terza simulazione nello stesso giorno ha il suo risultato, il grafico e il riepilogo, ma non conta per M4 né per M5. Il Riepilogo lo dice: "Questa simulazione ha il suo risultato, ma non conta: per «Via libera alle simulazioni» e «Prenota l'esame» contano solo le prime 2 simulazioni del giorno." (testo come modificato da D-78: nessun ordinale, così una quarta o quinta simulazione non è chiamata "terza"). Il "a un'ora di distanza" e gli intervalli per fase della riga sugli intervalli tra simulazioni modificano D-20 e non sono in questa voce.
  - **Simulatore**: ogni simulazione simulata porta i `fresh` e `missedSubs` che l'app salverebbe; l'insieme di prenotazione legge le tre regole (D-05 di prima, questa regola, questa regola con (c)) sugli stessi studenti e riporta per ognuna: a quanti appare, il giorno, la probabilità vera di passare e la quota di falsi "pronto" (mostrato con probabilità vera sotto 0,85). Righe solo di report; la riga bloccante resta la soglia di D-05 (probabilità vera ≥ 0,85) sulla regola rilasciata.
  - **Test**: il test di parità di D-55 con righe fresche, senza campo e tiepide e con sottoargomenti sbagliati (4.000 storie casuali); test unitari per ogni parte nuova e una curva di potenza (5 simulazioni, P(errore) per domanda da 0,01 a 0,15): la probabilità di superare la condizione sulle simulazioni scende con il tasso di errore con entrambe le regole, e la regola nuova non passa mai dove D-05 non passa.
  - **Testo**: "Prossimo passo: 3 simulazioni di fila, in 3 giorni diversi, con 2 errori o meno, e nessuna delle ultime 5 sopra i 5 errori." (IT, EN). Lo SME conferma il testo.
- **Motivo**: una simulazione tiepida sopravvaluta la preparazione, e una simulazione recente molto brutta è un avviso che 3 buone non cancellano. D-05 è dello SME; il PO tiene come consiglio la parte non ancora misurata.
- **Accettazione**: provvisoria finché lo SME non accetta la regola e il testo e il Tester non accetta i numeri delle soglie qui sotto (D-67).

### D-67 Backlog del motore per la v0.9: passo delle regole, nomi delle regole, controlli delle tappe, date nei giorni feriali, blocchi misti (voci #7, #8, #24, #25, #29; modifica D-32, D-33)
- **Problema**: le voci del motore per la v0.9. Una regola sbagliata in una simulazione dopo l'altra non riceve mai un lavoro proprio; Riepilogo ed Errori nominano solo i capitoli; Progressi mostra una tappa senza i suoi numeri; le date d'esame suggerite cadono nel fine settimana; un blocco chiede un sottoargomento dopo l'altro.
- **Pareri**: BE e FE (un solo passaggio, un solo branch), SME (etichette dei sottoargomenti, didattica del passo delle regole), Tester (nuovo run delle soglie), PO (decisione).
- **Decisione**:
  - **#7 Regole sbagliate in 2 delle ultime 5 simulazioni** (`goals.repeatedRules` sui `TestRow.missedSubs` delle simulazioni contate):
    - Il piano riceve un passo `rules` (D-33, "Regole di questo argomento", il capitolo della regola più ripetuta, se ha note sulle regole), poi un blocco di al massimo 10 domande nuove da al massimo 3 di quelle regole (blocco `repeat` in `select.ts`, modo `'w'`, a turno tra le regole, entrambe le risposte quando le regole le hanno, mai con risposta negli ultimi 3 giorni, nessuna figura due volte).
    - Il nuovo codice di motivo `repeat` entra nell'elenco chiuso di D-32: "Regole sbagliate in 2 delle ultime 5 simulazioni, con domande nuove." / "Rules you missed in 2 of your last 5 mocks, on new questions."
    - Le domande nuove di quelle regole valgono ×1,5 in ogni blocco (`TUNE.repeatBoost`).
    - Esenti da `dedupeTopics`; un blocco sulle regole ripetute già fatto oggi non viene pianificato due volte. Il piano si ricostruisce dopo una simulazione consegnata che cambia le regole ripetute, così i passi vengono dopo quella simulazione.
    - "Fine" in Ripasso salva il giorno per capitolo (chiave delle impostazioni `revised`): spunta il passo delle regole di oggi, e per i 3 giorni seguenti né il passo né il blocco di quel capitolo vengono pianificati (il ×1,5 resta).
    - `TUNE.repeatRules` lo spegne (simulatore e test). Il simulatore passa al piano le stesse regole; il suo studente non ripassa mai, quindi lì il blocco non viene mai trattenuto.
  - **#8 Nomi delle regole**: `StatementView.sub` è l'etichetta italiana del sottoargomento dal banco. Il Riepilogo la mostra su ogni riga sbagliata ("Regola: …", lang `it`; "Argomento: …" quando il banco non ne ha) e una riga con al massimo 3 regole dietro gli errori; le righe di Errori mostrano "Regola: …" (il titolo del gruppo nomina già il capitolo). Lo SME ripulisce le etichette italiane; seguono le traduzioni inglesi, e fino ad allora l'etichetta italiana appare in entrambe le lingue.
  - **#24 Controlli delle tappe**: ogni tappa restituisce `checks[]` {key, have, need, ok, atMost}, calcolati con la regola che spiegano (M5 da `goals.bookFacts`, la stessa lista di `bookTheExam`). Progressi li mostra sotto la tappa attuale con una barra (`role="progressbar"`, `aria-valuenow`) e una spunta o una croce più "fatto" / "non ancora" per i lettori di schermo. Nessun simbolo di percentuale (regola "nessuna % di superamento"). `src/model/road.ts` è segnato come legacy.
  - **#25 Giorni feriali**: la finestra senza data e `moveTo` spostano un sabato o una domenica al lunedì (`goals.nextWeekday`, giorni UTC). Solo in avanti, quindi una data che va bene resta valida; provato con test di proprietà. Lo SME conferma se esistono sessioni di sabato; fino ad allora il sabato conta come fine settimana.
  - **#29 Ordine misto**: le domande di un blocco di esercitazione vengono mescolate tra i suoi sottoargomenti, dal seme del piano, quindi la selezione e i blocchi seguenti non cambiano (`TUNE.mixBlock`). Il blocco Misto giornaliero (voce D-32, soglia nel simulatore) non è in questa voce.
  - **`ENGINE_VERSION`** è `v0.9.0`, quindi il piano si ricostruisce il giorno dell'aggiornamento (D-21).
  - **Soglie**: nessuna riga delle soglie e nessun valore di `LIMITS` cambia. #7, #9, #25 e #29 possono muovere i numeri delle soglie, quindi l'insieme delle soglie di rilascio si riesegue sulle basi di taratura 1000 e 5000 e sulla base riservata **9.000.000**, nominata qui prima del run e mai eseguita prima (6 personas × 50 studenti, tutti gli insiemi, 30 giorni; insiemi obiettivo e prenotazione 30 per persona). Se una riga bloccante fallisce, la parte che la muove si trova con un run per commit e viene trattenuta dietro il suo flag, come in D-58, e si nomina una nuova base riservata.
- **Risultati** (tutte e sei le voci attive, D-66 compresa; 50 studenti per persona, tutti gli insiemi, 30 giorni; insiemi obiettivo e prenotazione 30 per persona; `docs/test-reports/v0.9-engine-backlog.md`):

  | Base | E vero motore vs port | ECE | MAE di E g10-30 | Precisione / richiamo di "non raggiungibile" | Casi chiari mostrati "non raggiungibile" / con ore finite | Quota "stretta" | Prenotazione: probabilità vera (mostrata) | Righe bloccanti |
  |---|---|---|---|---|---|---|---|---|
  | 1000 | 4,920 vs 5,290 | 0,0139 | 0,531 | 0,750 / 0,704 | 0,757 / 0,961 | 0,419 | 0,971 (41 su 90) | tutte superate |
  | 5000 | 4,816 vs 5,178 | 0,0143 | 0,503 | 0,748 / 0,741 | 0,781 / 0,962 | 0,388 | 0,969 (35 su 90) | tutte superate |
  | 9.000.000 (riservata, un solo run) | 4,945 vs 5,307 | 0,0149 | 0,512 | 0,746 / 0,715 | 0,758 / 0,959 | 0,415 | 0,977 (37 su 90) | tutte superate |

  - Nulla viene trattenuto. Due righe bloccanti sono vicine ai limiti sulle basi 1000 e 9.000.000: richiamo di "non raggiungibile" (0,704 e 0,715, limite 0,7) e casi chiari mostrati "non raggiungibile" (0,757 e 0,758, limite 0,75). D-58 aveva 0,727 / 0,737 e 0,774 / 0,789. Il Tester decide se quel margine va guardato prima della RC.
  - Prenotazione per regola (D-66, solo report), D-05 di prima / voce #9 / voce #9 con (c): mostrata a 42 / 41 / 41 (base 1000), 39 / 35 / 35 (5000), 37 / 37 / 37 (9.000.000) su 90; giorno medio 35,6 / 39,9 / 40,1, 34,4 / 36,9 / 37,2, 32,7 / 37,7 / 37,8; probabilità vera 0,964 / 0,971 / 0,971, 0,963 / 0,969 / 0,969, 0,970 / 0,977 / 0,977; falsi "pronto" 0% con tutte e tre le regole su tutte e tre le basi. La condizione (c) mantiene la riga dello 0,85 su queste basi e non cambia la prenotazione di nessuno studente, salvo un giorno più tardi; una voce successiva può attivarla (D-66).
  - Solo report: AUC entro lo studente 0,674 / 0,675 / 0,674 (accuratezza corrente 0,537 / 0,536 / 0,537), pendenza di calibrazione 1,214 / 1,214 / 1,235, `eceFirst` 0,0091 / 0,0081 / 0,0103; freschezza delle simulazioni da 0,76 (strong) a 0,90 per persona; la riga dei tempi su 20.000 risposte da 78 a 366 ms con altri lavori sulla macchina.
- **Motivo**: sono le righe del motore per la v0.9 della decisione. Ognuna è piccola e ognuna sta dietro un flag o un test, quindi quella che muove una soglia si può trattenere senza le altre.
- **Accettazione**: provvisoria finché il Tester non accetta i numeri delle soglie e lo SME non accetta il passo delle regole, le etichette delle regole e la regola dei giorni feriali.

## Correzioni per la v0.9 RC (24/12/2026)

### D-68 Nuova taratura di DEF-07 per la RC: il test "in linea" legge un limite inferiore del ritmo, k = 1,2, base di verifica 11.000.000 (modifica D-49)
- **Problema**: DEF-07 riaperto come S1 in `docs/test-reports/v0.9-calibration.md`. Sulla base di verifica 7.000.000 falliscono tre righe bloccanti di D-49: 3 date irraggiungibili su 1518 mostrate in linea (tutti studenti `irregular` letti al giorno 14), richiamo di "non raggiungibile" 0,6996 (limite 0,7; lo strumento stampava 0,700) e casi chiari mostrati "non raggiungibile" 0,743 (limite 0,75). Sul motore della v0.9 (D-67) la base di taratura 1000 è a 0,704 e 0,757: le righe sono al limite.
- **Pareri**: Tester (G1): nessun limite cambia; ogni modifica si tara solo su 1000 e 5000 e si giudica su una nuova base di verifica nominata qui prima dell'esecuzione, e anche 7.000.000 deve passare (9.000.000, letta in D-67, non la sostituisce). BE (G1): gli errori "in linea" vengono da un ritmo su 14 giorni rumoroso dopo due settimane (chi salta a caso più di metà dei giorni può studiare quasi tutti i giorni delle prime due settimane); quelli di richiamo e dei casi chiari da k.
- **Decisione**:
  - **Test "in linea" con un limite inferiore del ritmo** (`goals.paceLow`, `PACE_Z` = 1): il test "in linea" (la regola "invariata" di D-49) legge i minuti effettivi meno un errore standard dei minuti giornalieri sulla stessa finestra (giorni saltati = 0), mai sopra i minuti effettivi, almeno 1; prima di 5 giorni di studio vale l'impostazione, come prima. La finestra senza data e `moveTo` usano lo stesso test, quindi una data uguale o successiva alla fine della finestra resta in linea (D-50). La divisione "non raggiungibile" usa ancora i minuti effettivi. Sulle basi di taratura uno studente regolare perde circa il 10% del ritmo in questo test, uno `irregular` circa il 30%; la data irraggiungibile più vicina alla soglia passa da 0,54 a 0,38 della soglia per `irregular` sulla base 1000; le date raggiungibili mostrate in linea passano da 21 a 20 (1000) e da 24 a 22 (5000).
  - **k = 1,2** (prima 1,3, `NOT_REACHABLE_K`). Scelto solo su 1000 e 5000 (ricalcolo offline delle letture, poi l'esecuzione nel repository qui sotto), nel punto in cui il margine di precisione, richiamo e casi chiari è circa uguale: precisione 0,738 / 0,734, richiamo 0,742 / 0,777, casi chiari 0,782 / 0,803, ore finite 0,974 / 0,972, quota "tempi stretti" 0,378 / 0,348 (dal ricalcolo).
  - **Margine per le date lontane (FAR) invariato.** U-04 (46 ore a 30 minuti al giorno danno una finestra di circa 9 mesi, non 3) ha come risposta un motivo, non un margine più largo: `GoalStatus.reason` (`studyDays` | `gaps` | `margin`), così lo schermo può spiegarlo in una riga. Allargare FAR resta un compito aperto del modello (seguito di D-49).
  - **Lo strumento**: le righe di rapporto di D-49 stampano 4 decimali e confrontano il valore non arrotondato (lo confrontavano già; 0,6996 ora si vede come 0,6996).
  - **Base di verifica 11.000.000**, nominata qui prima dell'esecuzione e mai eseguita prima. L'esecuzione giudicata è l'intero insieme di gate di rilascio con `--strict` su 1000, 5000, 1.000.000, 7.000.000 e 11.000.000. Ogni riga bloccante deve passare su tutte e cinque. Se una fallisce, nulla cambia, DEF-07 resta aperto e i numeri vanno al PO, al Tester e all'SME; un'ulteriore taratura nomina un'altra base nuova.
  - Nessuna riga di gate e nessun valore di `LIMITS` cambia.
- **Risultati** (`docs/test-reports/v0.9-calibration-retune.md`, commit `a6e1af9`): ogni riga di D-49 passa su 1000, 5000, 1.000.000 e 7.000.000 (7.000.000: 0 su 1519 in linea, richiamo 0,7439, casi chiari 0,7820, precisione 0,7362). **La base di verifica 11.000.000 fallisce la riga di sicurezza: 3 date irraggiungibili su 1519 mostrate in linea** (tutte `fastForgetter`, lette al giorno 14); le altre righe passano (precisione 0,7362, richiamo 0,7571, casi chiari 0,7976). DEF-07 resta un S1 aperto. Come deciso sopra, su questa base non si cambia altro; la prossima taratura nomina un'altra base nuova. La riga dei tempi è fallita su tutte e cinque le basi per il carico della macchina (40-55); va rieseguita da sola.
- **Accettazione**: Tester (G1): accetta il metodo e la base, in via provvisoria fino all'esecuzione sulle cinque basi. SME: da accettare (gli stati e il testo non cambiano; più date passano da "tempi stretti" a "non raggiungibile"). PO informato.
- **Perché**: la riga di sicurezza falliva su studenti di cui l'app sopravvalutava il ritmo; la correzione rende il test più prudente proprio dove il ritmo è incerto e costa poco agli studenti regolari. Si sposta k, non i limiti, e il giudizio è su basi che la taratura non ha mai visto.

### D-69 Timer compatto della simulazione sotto i 560 px di altezza (D-a; modifica UI-SPEC 4 "barra non fissata")
- **Problema**: UI-SPEC 4 fissa la barra della sessione, i pulsanti di risposta, la griglia dei punti e Avanti solo nelle finestre alte almeno 560px; sotto, la pagina scorre normalmente. In una simulazione questo nasconde l'orologio appena lo studente scorre fino a un enunciato lungo o a una figura, proprio nella schermata in cui il tempo è la regola (20 minuti, D-34). Segnalato nell'elenco delle correzioni per la v0.9 RC (Simulazione, G4).
- **Decisione**:
  - Sotto i 560px di altezza (e con zoom al 200%) la simulazione tiene **una riga compatta con il timer** fissata in cima alla colonna: solo il tempo rimasto ("12:34", stesso testo e stesso nome `aria` della barra completa, annunci dei minuti invariati), al massimo una riga della dimensione del testo attuale più 8px di margine interno. Nient'altro è fissato: enunciato, figura, pulsanti e griglia scorrono come prima, e nulla viene tagliato o coperto.
  - Da 560px in su la barra completa è invariata.
  - La riga compatta non ha un colore proprio; negli ultimi 2 minuti tiene il testo di avviso della barra completa, non solo il colore.
  - Esercitazione, ripasso e test iniziale non cambiano (lì non c'è orologio).
- **Responsabili**: FE lo realizza (G4, Simulazione), UX aggiorna UI-SPEC 4 e 5.7 nello stesso branch, catture prima/dopo a 1024×520, 1280×500 e zoom 200%. Il Tester lo controlla nel giro di accessibilità.
- **Accettazione**: PO (decisione), UX (layout), Tester (accessibilità, nessun nuovo bloccante). SME: non coinvolto.
- **Perché**: la regola dell'esame è il tempo visibile; una sola riga fissata costa circa 32px e mantiene per il resto dello schermo la regola di UI-SPEC 4 "nulla è coperto".

### D-70 V, F e N con il focus sull'enunciato; ordine di tabulazione dell'esercitazione come costruito (D-b; modifica UI-SPEC 11)
- **Problema**: UI-SPEC 11 dice che i tasti V/F/N funzionano solo con il focus nel gruppo delle risposte e dà l'ordine VERO → FALSO → Non lo so → Pausa. Nel test iniziale il focus passa al titolo del nuovo enunciato (UI-SPEC 11), quindi chi usa la tastiera deve premere Tab prima di ogni tasto di risposta; segnalato dal giro della persona solo tastiera (elenco delle correzioni per la v0.9 RC). L'ordine di tabulazione che l'app ha nell'esercitazione differisce in alcuni punti dall'elenco della specifica; è la specifica a non essere aggiornata, non l'app.
- **Decisione**:
  - I tasti V e F (e N nel test iniziale) funzionano anche con il focus sull'enunciato (il suo titolo o blocco di testo, dove va il focus). Altrove nella pagina continuano a non fare nulla, mai in un campo di testo, e l'opzione "Scorciatoie da tastiera" delle Impostazioni li disattiva tutti. Nessun tasto Invio globale.
  - L'ordine di tabulazione dell'esercitazione resta come costruito. UI-SPEC 11 si aggiorna con l'ordine che l'app ha (FE lo trascrive dalla build, il giro della persona solo tastiera lo conferma); nessuna modifica al codice dell'ordine.
  - L'elenco dei tasti nell'Aiuto aggiunge "anche quando l'enunciato ha il focus".
- **Responsabili**: FE (G3/G4) per il gestore dei tasti e il testo dell'Aiuto (IT ed EN tramite t()), UX per UI-SPEC 11, Tester per lo spec e2e da tastiera.
- **Accettazione**: PO (decisione), UX, Tester. SME: non coinvolto.
- **Perché**: il focus va già sull'enunciato per scelta di progetto; far funzionare lì i tasti toglie una pressione inutile per enunciato senza una scorciatoia globale.

### D-71 Un solo stato dell'obiettivo, "prima stima", tenuto per il giorno, e un limite a "Studia N minuti" (D-c; modifica D-09, D-41, D-49, D-50)
- **Problema**: il giro di persona della v0.9 (5 persone) ha trovato Risultato e Progressi con verdetti diversi per lo stesso studente nello stesso giorno, un verdetto che migliorava dopo un blocco di esercitazione peggiore o una simulazione non superata (la stima si ricalcolava a ogni risposta, con un seme che cambiava a ogni risposta), un giorno "al più presto" senza data prima di una data poi mostrata con tempi stretti, minuti proposti molto sopra quelli dello studente, e argomenti deboli del primo giorno indicati con una piccola quota di risposte sbagliate.
- **Decisione** (BE in `src/app/api.ts` e `src/model/engine/goals.ts`; le schermate li mostrano, G3 e G5):
  - **Un solo verdetto** (`goalVerdict`): Risultato, Progressi, Oggi e la scheda dell'obiettivo leggono una sola funzione della facciata con gli stessi dati. Il giorno del test iniziale e le simulazioni contano come giorni di studio allo stesso modo ovunque (`studyDays` sui giorni del motore).
  - **Tenuto per il giorno**: le ore e gli errori attesi dietro l'obiettivo si calcolano alla prima lettura del giorno (e di nuovo quando cambia lo stato del test iniziale) e restano fino al cambio di giorno; un ripristino azzera la tenuta. Fare peggio non può mai migliorare il verdetto nello stesso giorno. Una simulazione non superata non anticipa mai una data: al cambio di giorno le ore non scendono sotto quelle tenute. Cambiare la data dell'esame o i minuti si applica subito.
  - **Nessun giorno "al più presto" prima di una simulazione superata**: finché una simulazione non ha 3 errori o meno, la finestra senza data dà solo la fine ("pronto verso il …"; la facciata pone `lo` uguale a `hi`, `earliest: false`).
  - **"Prima stima"**: nel primo giorno con risposte l'obiettivo porta `firstEstimate: true`; Risultato e Progressi lo etichettano (IT "Prima stima" / EN "First estimate", testi di G3 e G5 tramite t()).
  - **"Studia N minuti al giorno"** si propone solo se N è al massimo i minuti dello studente + 30 (`ADD_CAP`) e al massimo 120 (D-09). "Chiedi di spostare l'esame" c'è sempre, quindi una scheda non resta mai senza opzioni.
  - **Riga del motivo** (U-04, D-68): `reasonKey` `studyDays` | `gaps` | `margin` per un motivo in una riga; i testi sono dell'SME.
  - **Argomenti deboli** (U-11, proposta del PO): un argomento è debole solo con almeno 3 risposte, 2 sbagliate e almeno un terzo sbagliate (`isWeak`). "Probabilmente deboli" del Risultato e "prima i più deboli" di Progressi usano un solo ordinamento (`rankTopics`: quota sbagliata, poi il rango del capitolo nel motore, poi il peso all'esame); il piano del primo giorno segue l'ordine del Risultato (D-41).
- **Accettazione**: PO (decisione; il limite +30 e la quota di un terzo sono proposte del PO). SME: da accettare il limite, la quota di un terzo, l'etichetta "prima stima" e il giorno "al più presto" nascosto (veto sui contenuti). Tester: accetta i test della facciata (`tests/ui/rcFacade.test.ts`), compreso "Risultato, poi esercitazione 3 su 10, poi una simulazione non superata: stesso stato o peggiore".
- **Perché**: uno studente, un giorno, una risposta a "sarò pronto?". Una stima che oscilla a ogni risposta, o migliora dopo una simulazione non superata, non è onesta (D-09), e un'opzione che nessuno può mantenere non è un'opzione.

## Progettazione v0.7 (24/12/2026)

### D-72 Pagina Statistiche come sotto-scheda di Progressi (modifica UI-SPEC 3, 5.10, 9)
- **Problema**: chi studia non vede perché il piano sceglie quello che sceglie, né se la stima dell'app su di lui è giusta. L'app madre ha una scheda Stats per questo; Via Libera no.
- **Pareri**: UX (progetto, posizione), SME (parole, onestà, l'eccezione sulla probabilità di passare), BE (cosa può dare o ricavare la facciata sul dispositivo), PO (navigazione). Storia: `docs/stories/stats-and-back.md`.
- **Decisione**:
  - Una pagina Statistiche come seconda sotto-scheda di Progressi (**Progress | Stats** / **Progressi | Statistiche**, `#/progress/stats`), non una 5ª scheda principale: le quattro schede sono il giro quotidiano, una 5ª toglie spazio a 1024px, e la sotto-scheda è uno schema già noto da Errori | Parole.
  - Otto riquadri (storia, sezione 4): gli errori previsti di oggi con l'intervallo nel tempo e le simulazioni sullo stesso grafico; esercizi per giorno e per settimana; per capitolo e per regola le giuste probabili su 10 con un intervallo e una parola su quanto è sicura la stima; errori e ripassi; simulazioni; come è stato scelto il piano di oggi; giuste previste contro giuste vere dopo 300 risposte; cosa i numeri non vedono.
  - I numeri del giorno sono i valori tenuti fermi di D-71, così Statistiche non contraddice mai Progressi o Oggi.
  - La probabilità di passare compare solo in Statistiche, come "circa n simulazioni su 10" con un intervallo; mai come percentuale né come titolo (eccezione a UI-SPEC 9).
  - Il BE aggiunge `getStats()` (in coda ad `api.ts`), gli intervalli per capitolo e di superamento dai 200 campioni esistenti, una funzione per le regole, un aggancio di previsione nel replay (ogni stima fatta prima della sua risposta) e una fotografia giornaliera nella chiave `statsDaily` (al massimo 365 giorni, nelle copie salvate). Nessuna nuova dipendenza; `getStats()` sotto i 100 ms con 20.000 eventi.
- **Accettazione**: provvisoria. SME: l'eccezione sulla probabilità di passare, le righe di onestà, le stringhe IT (veto sui contenuti). PO: la posizione nella navigazione. Tester: i dati di prova e i limiti della storia.
- **Perché**: chi può controllare l'app si fida per le ragioni giuste; l'incertezza è detta a parole, non nascosta in un numero.

### D-73 Indietro dalla configurazione e dalla scheda iniziale del test (modifica UI-SPEC da 5.1 a 5.3, `guard`)
- **Problema**: dopo aver scelto la lingua, non si può tornare indietro a cambiarla (giro delle persona, 24/12/2026).
- **Pareri**: UX, FE, PO. La richiesta chiedeva Indietro verso la scelta della lingua su entrambe le schermate.
- **Decisione**:
  - La configurazione ha "Back" / "Indietro" verso Benvenuto. I dati inseriti restano come bozza (`setupDraft`, scritta a ogni modifica), così il link e l'Indietro del browser fanno la stessa cosa.
  - La scheda iniziale del test, solo prima di "Begin", ha "Indietro" verso la configurazione (un passo indietro, non direttamente alla lingua; da confermare dal PO). Dopo "Begin" il test è aperto e Indietro sparisce; la lingua resta modificabile nelle Impostazioni.
  - `guard` permette Benvenuto e configurazione finché `checkState` è `none`. Benvenuto segna la lingua attuale con "Current" / "Attuale"; una lingua diversa ricarica i suoi testi di aiuto e l'interfaccia prima della configurazione.
- **Accettazione**: PO (un passo indietro nel test). Tester: il test e2e IT → EN → IT e il test unitario di `guard` della storia.
- **Perché**: una scelta che non si può annullare sulla prima schermata è la prima cosa in cui inciampa chi inizia.

### D-74 Note di realizzazione delle Statistiche (D-72 come costruita su `w7/stats`)
- **Problema**: D-72 lasciava alcune scelte alla realizzazione; qui sono registrate per il merge e le approvazioni.
- **Decisione** (FE e BE):
  - **File**: la facciata è un nuovo `src/app/stats.ts` (`getStats()`) sopra le viste di Oggi, Errori e Progressi, più un `statsSource()` aggiunto in fondo ad `api.ts`; i tipi in `src/app/statsView.ts`; le funzioni pure in `src/model/stats.ts`; la schermata è `Stats.tsx`, `StatsCharts.tsx` (SVG disegnato a mano) in un suo blocco caricato a parte (circa 25 kB, 8 kB gzip). `api.ts` riceve anche l'anello delle stime in `engState()` e la scrittura dell'istantanea in `derived()`.
  - **Intervallo del giorno**: "Molto probabilmente tra {lo} e {hi}" è l'intervallo del Risultato (dal 10° al 90° percentile del numero di errori), così Statistiche e Risultato mostrano gli stessi tre numeri. La fascia del grafico conserva lo stesso intervallo ogni giorno.
  - **`statsDaily`** è una mappa per giorno, non una lista: le mappe delle impostazioni si uniscono chiave per chiave, così un ripristino unisce i giorni della copia con quelli del dispositivo. I giorni oltre i 365 più recenti si tolgono con null.
  - **Per regola**: probabilità di risposta giusta alla media delle domande della regola, solo abilità (senza la memoria delle singole domande), con minimo 0,5 come in E; l'intervallo usa insieme l'incertezza dell'abilità generale, del capitolo e della regola.
  - **Gruppi di stime**: per stima arrotondata su 10 (non troncata), così il nome del gruppo e la stima media coincidono.
  - **Scheda Errori**: manca la riga su come si chiude un errore: la schermata Errori non ha ancora quel testo (il testo è dell'SME, D-56).
  - **Merge con `w6/fix-1` (D-71)**: questo ramo parte da `w6/engine`, che non ha ancora la E fissata per il giorno, quindi `statsSource().E` legge `derived().goal.E`. Al merge deve leggere `goalVerdict().E`, e `GoalHold.E` deve conservare `pwLo`, `pwHi`, `passLo` e `passHi` (altrimenti gli intervalli degli argomenti e della probabilità di superare si riducono al valore puntuale). La riga "Calcolato alla prima apertura di oggi" è vera solo dopo quel merge. Fino ad allora non è mostrata (D-75).
  - **Non in questo ramo**: i link Indietro (D-73) sono su `w7/back`.
- **Verifiche**: tabelle dei gate di `tests/calibration/gates.test.ts` identiche a `w6/engine` (i nuovi risultati si aggiungono senza cambiare nulla); `getStats()` da 43 a 68 ms con 20.000 risposte in vitest (manca ancora la misura del Tester sulla macchina di riferimento).
- **Accettazione**: SME (le scelte su regole e gruppi di stime, la riga mancante), BE (i blocchi in `api.ts`), Tester (misura dei tempi).

### D-75 Correzioni del primo giro di revisione delle Statistiche (modifica D-72, D-74)
- **Problema**: le revisioni w7-r1 di SME e Tester su `w7/stats` (`docs/reviews/w7-r1-sme.md`, `docs/reviews/w7-r1-qa.md`) hanno trovato tre blocchi sul testo e stati della schermata senza test.
- **Decisione**:
  - **"Calcolato alla prima apertura di oggi"** (`stats.exam.held`) è tolta da questo ramo: `statsSource().E` legge `derived().goal.E`, che si muove a ogni risposta, quindi la riga non è ancora vera. Torna al merge di `w6/fix-1` (D-71), con il passaggio a `goalVerdict().E`, `GoalHold.E` che conserva `pwLo/pwHi/passLo/passHi`, e un test che il riquadro dell'esame e gli intervalli degli argomenti restano fermi per la giornata e cambiano il giorno dopo. Il Tester conferma sulla build unita.
  - **Simulazioni superate tra 1 e 9**: `passOf10` tiene n, lo e hi tra 1 e 9, così la pagina non dice mai "circa 10 su 10" (una certezza) né "circa 0" (senza speranza). In alto dice "9 o più" / "9 or more", in basso "1 o meno" / "1 or fewer" (solo agli estremi non limitati da D-76). Modifica la regola della checklist D-72 n = round(10 × pass).
  - **Giudizi sulle stime**: "Si corregge man mano che rispondi" è sostituita, perché un errore costante nelle stime non sparisce con più risposte. Ottimista: "Considera la stima qui sopra un po' migliore di te e fidati di più delle simulazioni." Prudente: "La stima qui sopra potrebbe essere un po' bassa." (testo dello SME, l'inglese è nella storia; entrambi sostituiti da D-76.)
  - **Test degli stati della schermata**: `tests/ui/statsScreen.test.tsx` mostra ogni stato delle Statistiche da una vista finta di `getStats()` (prima stima, "intervallo mostrato dal", la soglia e la sua barra, nessun gruppo con 30 risposte, i tre giudizi, nessuna simulazione, nessun giorno di studio, nessun errore aperto, stima incerta e poche risposte, le righe di superamento limitate, errore con Riprova, scheletro, non pronta), in inglese e una volta in italiano.
- **Accettazione**: SME (il nuovo testo), Tester (i test degli stati; la riga del giorno sulla build unita).

### D-76 Correzioni del secondo giro di revisione delle Statistiche (modifica D-75)
- **Problema**: le revisioni w7-r2 di SME e UX su `w7/stats` (`docs/reviews/w7-r2-sme.md`, `docs/reviews/w7-r2-ux.md`) hanno trovato due blocchi. R2-B1: il giudizio "troppo prudente" "La stima qui sopra potrebbe essere un po' bassa" diceva il contrario del vero (la stima conta gli errori, quindi un'app prudente li sovrastima), e "qui sopra" non diceva quale riquadro. R2-B2: `hi` è limitato a 9 e `hi >= n`, quindi ogni n = 9 (qualsiasi probabilità da 0,85) diceva "9 o più", che esagera la preparazione.
- **Decisione**:
  - **Giudizi sulle stime**: dicono da che parte sbaglia, con parole del candidato, e nominano il riquadro (testo UX, entrambi i giudizi). Prudente: "Forse stai andando un po' meglio di quanto dice la stima d'esame in alto." / "You may be doing a little better than the exam estimate at the top shows." Ottimista: "Forse stai andando un po' peggio di quanto dice la stima d'esame in alto: fidati di più delle simulazioni." / "You may be doing a little worse than the exam estimate at the top shows, so trust your mocks more." La prima frase ("È stata troppo prudente: ...") resta. Sostituisce il testo di D-75 e la proposta dello SME del secondo giro ("Considera la stima qui sopra un po' peggiore di te"), che diceva ancora "qui sopra" e in italiano suona come un giudizio sul candidato (R2-m2).
  - **Estremi delle simulazioni superate**: `passOf10` restituisce anche `top` (round(10 × pass) non limitato vale 10, pass ≥ 0,95) e `bottom` (vale 0, pass < 0,05); la vista li porta come `passTop` / `passBottom`, e il riquadro dell'esame dice "9 o più" / "1 o meno" solo allora. Ogni altro n = 9 o 1 dice "circa 9 (tra {lo} e 9)" / "circa 1 (tra 1 e {hi})". Test a 0,86, 0,96, 0,12 e 0,03, in `tests/model/stats.test.ts` e sulla pagina.
  - **Parentesi agli estremi** (SME m5): "9 o più, e probabilmente almeno {lo}" / "9 or more, and likely at least {lo}", "1 o meno, e probabilmente al massimo {hi}" / "1 or fewer, and likely at most {hi}".
  - Non cambia: m6 (un estremo basso di 0 nel caso centrale resta mostrato come 1).
- **Accettazione**: SME (approvazione del testo dei giudizi, in inglese e italiano, diverso dalla sua proposta del secondo giro), Tester (testi dei giudizi e della riga di superamento).

## Integrazione w8 (24/12/2026)

### D-77 Integrazione w8 delle onde 6 e 7 su main dopo la v0.6.2 (provvisoria)
- **Problema**: le onde 6 e 7 sono state costruite su branch paralleli da 4a75811, mentre main è arrivato alla v0.6.2 con le decisioni da D-62 a D-64. I branch avevano usato gli stessi numeri di decisione, e ogni branch di correzione FE aveva aggiunto le sue chiavi per le stesse righe di testo.
- **Decisione**:
  - **Ordine dei merge** su `w8/integrate` da `origin/main`: `w6/engine`, `w6/calib`, `w6/fix-1`, `w6/fix-2`, `w6/fix-3`, `w6/fix-4`, `w6/fix-5`, `w7/design`, `w7/back`, `w7/stats`. `w6/preview` è escluso.
  - **Rinumerazione**: le decisioni D-62, D-63 e D-64 di main tengono il loro numero. Le decisioni dei branch, da D-62 a D-72, salgono di 3 e diventano da D-65 a D-75 (D-62→D-65, D-63→D-66, D-64→D-67, D-65→D-68, D-66→D-69, D-67→D-70, D-68→D-71, D-69→D-72, D-70→D-73, D-71→D-74, D-72→D-75). Il cambio vale in EN e IT, per i riferimenti incrociati, UI-SPEC, le storie e i commenti nel codice. Le righe che vengono da main non sono state toccate.
  - **Testi**: i testi sono di `w6/fix-2`. Dove `w6/fix-3`, `w6/fix-4` o `w6/fix-5` avevano aggiunto una chiave parallela per la stessa riga, la schermata ora usa la chiave di fix-2 e la chiave parallela è tolta. Esempi: il punteggio e l'obiettivo del Risultato, la conferma della simulazione, l'esito presto e gli errori sparsi nel Riepilogo, la scheda finale dell'esercizio, telefono e italiano nell'Aiuto, il backup nelle Impostazioni, la trappola e la nota sulla classifica in Progressi. Restano le chiavi che aggiungono qualcosa di nuovo: `review.goal.firstEstimate` e le chiavi del motivo, `mock.toPlan`, `daily.session.toMistakes`, `session.enterCue`, `review.topics.trapLink` e la legenda della simulazione.
  - **Legenda della simulazione**: resta la legenda in tre parti (sullo schermo, con risposta, senza risposta) al posto di `mock.legendBlank`. Una legenda che nomina solo alcuni aspetti lascia gli altri al solo colore (WCAG 1.4.1).
  - **Link indietro**: l'introduzione del test ha un solo link "Indietro", come da D-73. Il secondo link sotto la scheda, di fix-3, è tolto. La configurazione tiene la bozza di `w7/back` e il focus sul pulsante di opzione di fix-3.
  - **Stato dell'obiettivo in Statistiche**: la scheda Esame e gli intervalli per argomento leggono il verdetto dell'obiettivo tenuto per il giorno (D-71), non la stima del momento. Ora la stima tenuta conserva anche `pwLo`/`pwHi`/`passLo`/`passHi`. Una riga dice che i numeri sono calcolati alla prima apertura del giorno (`stats.exam.held`). I nomi di argomenti e regole usano `ChapterName`.
  - **Correzioni trovate con il merge**: il Riepilogo della simulazione mostra la riga degli errori sparsi quando la facciata non nomina un argomento, cioè la forma di `weakestOf` di fix-1. Nella scheda compatta dell'obiettivo in Oggi, la riga senza minuti e la nota sullo spostamento formano un solo paragrafo, e "Tieni il mio piano" sta accanto al pulsante per spostare l'esame. Con la riga del motivo di D-71 e la nota più lunga di fix-2, così "Inizia" del passo resta visibile a 1024×640. Nell'e2e, l'aggiornamento simulato offre la versione della build più una patch (per esempio 0.6.3 su una build v0.6.2), così la sua offerta è sempre più nuova della build.
  - **Contratto**: 28 chiavi di fix-2 restano in `tools/check-i18n.contract.json`, perché nessuna schermata le usa ancora (ripristino, FAQ e note del test, tra le altre). Sono un seguito, non una lacuna del merge.
  - Nessun cambio a `LIMITS`, alle soglie o al motore.
- **Accettazione**: SME (scelte sui testi, EN e IT), UX (legenda, link indietro, scheda compatta), Tester (mappa della rinumerazione, E tenuta in Statistiche, test aggiornati). Provvisoria finché non accettano tutti e tre.

### D-78 Revisione dell'integrazione w8: tappe e regole tenute, la scheda sulla stessa regola sotto D-45, tasti nel test, testi (provvisoria)
- **Problema**: la revisione dell'integrazione w8 (correttezza, SME, Tester, UX) non ha approvato 72055e2. Le tappe di Progressi leggevano la E del momento e Statistiche quella tenuta, così le due pagine non coincidevano nello stesso giorno. Le righe delle regole in Statistiche erano del momento sotto intervalli per argomento tenuti. Con il testo più grande, una risposta sbagliata negli esercizi con la scheda sulla stessa regola spingeva una domanda corta sotto la barra della sessione, contro D-45: è un errore di layout, non il caso dovuto al carico che D-77 aveva supposto. V, F e N non facevano nulla sulla domanda del test iniziale (D-70 lì non era mai stato fatto). La barra fissa della configurazione nascondeva il riquadro dei minuti con il focus a 390×844. Cinque testi erano sbagliati o fuorvianti.
- **Decisione**:
  - **Tappe tenute** (cambio di comportamento della facciata, SME e Tester): dopo l'inizio del test le tappe si calcolano sulla E tenuta del giorno (`heldMiles`, D-71), non su quella del momento. Vale per i numeri di M3 e M5 in Progressi ("Errori previsti all'esame"), per lo stato raggiunto di M2, M3 e M5, per lo stato "pronto" dell'obiettivo in Oggi e per l'intervallo tra simulazioni nel piano. Un blocco andato male non sposta più una tappa o «Prenota l'esame» nello stesso giorno; il giorno dopo, o un cambio di stato del test, li ricalcola. `bookTheExam`, `LIMITS` e le soglie non cambiano: cambia solo quale E del giorno legge. Prima del test si usa la E del momento, come prima.
  - **Regole tenute**: la stima tenuta conserva, accanto a E, probabilità e intervallo di ogni regola (`subs`, da `subSkill`), e Statistiche li legge, così il "7 su 10" di un argomento e le sue regole si muovono insieme. Una stima tenuta salvata prima riceve i valori delle regole alla lettura successiva. `stats.exam.held` resta vero così com'è.
  - **Istantanea del giorno**: dopo l'inizio del test si scrive dalla E tenuta, così il punto del giorno e la sua istantanea coincidono anche in un giorno con riporto.
  - **Scheda sulla stessa regola e D-45**: D-45 resta. Una domanda corta non va mai sotto la barra della sessione per la scheda. Quando titolo e due righe della scheda non possono uscire dalla sfumatura senza questo, la scheda scende e comincia sotto la sfumatura, che dice che c'è altro (w6 G4). Solo una domanda così lunga da nascondere la riga del verdetto può perdere le prime righe, come prima. `fit.spec` ora risponde negli esercizi finché una risposta sbagliata porta la scheda, con il testo più grande a 1024×640 e 1280×800, e controlla la domanda dopo ogni risposta sbagliata.
  - **Tasti nel test iniziale** (D-70): V, F e N funzionano sulla domanda del test, come negli esercizi e nella simulazione. Aiuto e Impostazioni dicono che i tasti funzionano sui pulsanti di risposta o sulla domanda.
  - **Focus visibile** (WCAG 2.4.11): la configurazione porta un controllo con il focus fuori dalla barra fissa del pulsante (`scroll-padding-bottom`); ogni pagina tiene il focus fuori dalla barra fissa in alto (`scroll-padding-top`). Le righe degli argomenti in Progressi disegnano il bordo del focus dentro la riga. Nella scheda dell'obiettivo in Oggi l'avvertenza sullo spostamento è legata al pulsante per spostare (`aria-describedby`).
  - **Un solo errore in una simulazione** (la riga della regola è sostituita da D-82: la riga delle regole richiede 2 errori): né la riga dell'argomento né quella degli errori sparsi; la riga della regola nomina la sua regola. `weakestOf` non restituisce né argomento né errori sparsi per un solo errore. Modifica U-05 solo per questo caso: un errore non è "in argomenti diversi". Il Riepilogo mostra con `ChapterName` un argomento senza nome italiano della regola.
  - **DEF-43, caso Indietro**: un pacchetto di lingua che arriva dopo che chi studia è andato alla configurazione ed è tornato al Benvenuto non lo porta più di nuovo alla configurazione.
  - **Testi** (SME; EN e IT): l'obiettivo senza data dice "Una data d'esame dal … in poi sembra raggiungibile…", non "Prenota l'esame dal…", che contrastava con la tappa «Prenota l'esame». `mock.notCounted` non usa ordinali: "Questa simulazione ha il suo risultato, ma non conta: … contano solo le prime {count} simulazioni del giorno." La proposta dell'SME "Oggi hai già fatto {count} simulazioni" non è presa, perché una quarta simulazione ne ha 3 prima. La FAQ sulla prenotazione dà tutta la regola di D-66 e il privatista. Le righe italiane `stats.topics.lead` e `stats.mocks.passed_*` sono riscritte. Righe minori prese: `review.check.bookWorst`, `stats.mistakes.counts`, `stats.guess.*`, `stats.col.*`, `mock.legendCurrent`, `mock.weakRules_*`, `stats.plan.done`, `stats.start`, "di solito in italiano" nella FAQ sull'esame, "In uso" per la lingua attuale e un solo nome ("Errori") per la schermata in `daily.afterMock`.
  - **Tabelle delle soglie ridotte** stampate da `npm test`: portano l'etichetta "REPORT ONLY", così i loro FAIL non sono presi per risultati delle soglie.
- **Approvazioni registrate dalla revisione w8** (su 72055e2): l'SME accetta D-66 (regola e `review.move.book`), D-67 (riga della ripetizione, etichette, `review.check.*`, la regola dei giorni feriali), D-68 (stati e testi), D-71 (il tetto di +30 minuti, la quota di 1/3 sui punti deboli, "Prima stima", nessun giorno più vicino prima di una simulazione superata, `goal.reason.*`, `review.goal.moveHelp`), D-72 (l'eccezione della probabilità di superare, mai in %), D-73 ("Indietro"), D-75 e D-76 (i verdetti sulle stime, gli estremi 9 o più e 1 o meno) e le righe di onestà. Il Tester accetta D-66 e D-67 (numeri delle soglie riprodotti su 1000, 5000 e 9.000.000), D-69 e D-70 (spec dell'orologio della simulazione e della tastiera), D-71 (test della facciata), D-73 (il cambio di lingua e il guard), D-75 (test degli stati e la riga sulla stima tenuta) e D-76 (testi). Ancora provvisorie: D-68 (DEF-07 è aperto sulla base 11.000.000: 3 su 1519 contro 0), D-72 e D-74 (manca la misura dei tempi sulla macchina di riferimento scarica) e D-77 (Tester e UX, con questa voce).
- **Non cambia**: `LIMITS`, le soglie e il motore. DEF-07 resta un S1 aperto, e nessun tag di rilascio ha il via finché è aperto (D-68). La riga "20000 answers: ms per call" va ancora misurata una volta su una macchina scarica prima di fare push su main.
- **Accettazione**: SME (testi), UX (la scheda spostata, i margini di scorrimento), Tester (tappe tenute, `fit.spec` deterministico). Provvisoria finché non accettano tutti e tre.

### D-79 Arrivo di w8 su main dopo la v0.6.3: un'altra rinumerazione e l'unione con D-65
- **Problema**: main ha pubblicato la `v0.6.3` con una sua D-65 (la copia offline non blocca mai "Begin"), mentre `w8/integrate` usava da D-65 a D-77. Entrambi i lati avevano cambiato l'introduzione del test iniziale, lo stub e2e dell'app Windows e il suo testo italiano.
- **Decisione**:
  - **Rinumerazione**: la D-65 di main tiene il suo numero (è pubblicata). Le decisioni del branch, da D-65 a D-77, salgono di 1 e diventano da D-66 a D-78 (D-65→D-66, D-66→D-67, D-67→D-68, D-68→D-69, D-69→D-70, D-70→D-71, D-71→D-72, D-72→D-73, D-73→D-74, D-74→D-75, D-75→D-76, D-76→D-77, D-77→D-78), in EN e IT, UI-SPEC, storie, revisioni, rapporti di test, test e commenti nel codice. La riga di rinumerazione della D-77 tiene la sua mappa di allora, come traccia. Le righe di main non sono state toccate.
  - **Introduzione del test**: la D-65 di main sostituisce "Begin" bloccato (niente `aria-disabled`, niente riga "Preparo le figure…"; al suo posto la barra offline). Resta l'unico link "Indietro" verso la configurazione prima di "Begin" (D-73); UI-SPEC 5.3 riporta entrambi.
  - **Stub e2e dell'app Windows**: resta l'offerta del branch, la versione della build più una patch (D-77), al posto del 9.0.0 fisso di main; risolvono la stessa regola "si offre solo una versione più nuova". La riga italiana offline è quella dell'SME del branch ("C'è la connessione a internet?").
  - Nessun cambio a `LIMITS`, ai gate o al motore.
- **Accettazione**: Tester (mappa di rinumerazione, test del test iniziale uniti), UX (l'introduzione con la barra e il link Indietro). Provvisoria finché entrambi non accettano.

### D-80 Triage della RC v0.9: tre blocchi, quattro pacchetti, una nuova base di verifica, numeri riservati
- **Problema**: il giro RC v0.9 su 0aa7cda ha trovato tre blocchi e una ventina di problemi maggiori. Il giro comprendeva tre personas (il proprietario lo ha ridotto da sei), l'e2e completo, il ricontrollo della calibrazione, la nuova verifica dei contenuti dell'SME, l'accessibilità e il replay privato su una storia reale. I rapporti non erano d'accordo su alcune gravità e correzioni. Tutte le basi di verifica già usate erano consumate, e la 13.000.000 era stata scelta fuori da una voce di DECISIONS.
- **Pareri**: la persona 2 ha valutato il consiglio iniziale sull'obiettivo come blocco, le personas 1 e 3 come problema maggiore. La persona 3 ha chiesto se il piano debba proporre una simulazione completa già il giorno 2. BE ha proposto il margine di DEF-07 su `hours.hi`. UX e SME hanno obiettato che così si allarga ogni intervallo iniziale mostrato e il contrasto con Risultato peggiora. BE ha obiettato a cambiare durante la RC che cosa conta come errore da ripassare. L'SME ha chiesto definizioni italiane dei termini tecnici.
- **Decisione**:
  - **Blocchi**: B-01 è DEF-07. B-02 è la spinta della scheda "stessa regola" sotto carico. B-03 è il consiglio iniziale sull'obiettivo (spostare l'esame di circa 7 mesi, "neanche 120 minuti"). PO e Tester tengono B-03 come blocco, perché spinge a un'azione reale su un esame già prenotato.
  - **Margine di DEF-07**: `EARLY = { days: 20, m: 1.5 }` vale tramite un helper `margin(L, early)` solo in `planGoal` `fits()` e in `minutesToAdd`, non nell'intervallo di ore mostrato. Il replay dà lo stesso risultato sulle soglie. Finché la curva è una prima stima, non ci sono `moveTo` né consigli sui minuti. `moveTo` ha un limite alla finestra dell'esame di teoria, e l'SME ne conferma la durata nella D-81.
  - **Prima simulazione**: il piano continua a proporre la prima simulazione completa dopo il test iniziale, come punto di partenza. Le righe "è presto" non compaiono quando la simulazione parte da un passo del piano. L'alternativa della persona 3 (nessuna simulazione il giorno 2) non è accolta.
  - **Base di verifica**: 15.000.000 è la nuova base giudicata, da eseguire una sola volta con il codice congelato. L'insieme giudicato con `--strict` è 1000, 5000, 3.000.000, 11.000.000 e 15.000.000. Ogni altra base già usata si riesegue per traccia. Le soglie di calibrazione e le esecuzioni e2e non girano mai sulla stessa macchina nello stesso momento.
  - **Risultati del replay**: V1, V2, V5, V6 e V7 entrano nel pacchetto del motore, con test di regressione su dati sintetici e le soglie su ogni base. V3 e V4 sono scartati in base ai dati. V8 e gli altri punti aperti del modello vanno dopo la v1. Nessun numero della storia reale entra nel repository.
  - **Pacchetti**: P-ENGINE (`w9/engine`), P-COPY (`w9/copy`), P-SESSION (`w9/session`) e P-CONTENT (`w9/content`). Toccano file disgiunti, elencati in `docs/test-reports/v0.9-rc-triage.md`. Solo l'integratore scrive i documenti condivisi. Ogni pacchetto prepara la sua voce in `docs/reviews/w9-<pacchetto>.md`.
  - **Numeri riservati**: D-81 a P-ENGINE, D-82 a P-COPY, D-83 a P-SESSION, D-84 a P-CONTENT.
  - **Rinviati**, con i motivi nel rapporto di triage: l'isteresi dell'obiettivo, il cambio del modello degli errori da ripassare, le parole toccabili prima della risposta, le definizioni italiane (il glossario in italiano semplice del PLAN), i nomi italiani naturali delle regole e gli altri punti elencati lì.
- **Non cambiato**: `LIMITS`, le soglie, `NOT_REACHABLE_K` e la regola di prenotazione. DEF-07 resta un S1 aperto finché P-ENGINE non supera l'esecuzione giudicata (D-68).
- **Accettazione**: Tester (blocchi, processo della base di verifica), SME (gravità di B-03, prima simulazione come punto di partenza, rinvio dei lavori sui contenuti), UX (dove si applica il margine, i rinvii). Provvisoria finché tutti e tre non accettano.

## Integrazione w9 (25/12/2026)

### D-81 P-ENGINE: margine per le letture precoci di DEF-07, nessuna opzione dalla prima stima, finestra dell'esame di teoria e correzioni del replay al motore (modifica D-49, D-50, D-68, D-71; chiude B-01 e la parte motore di B-03)
- **Problema**: B-01: sulle basi di verifica 3.000.000 (2 su 1543) e 11.000.000 (3 su 1519) alcune date irraggiungibili risultavano in linea, tutte lette al giorno 14. B-03: nella prima settimana la scheda dell'obiettivo diceva a chi comincia di spostare l'esame di circa 7 mesi e che "neanche 120 minuti" sarebbero bastati. Il replay (V1, V2, da V5 a V7) ha trovato le risposte cartacee importate ignorate, un richiamo troppo ottimista, le prove cartacee contate come simulazioni per la prenotazione, un piano affamato dopo un ripristino e simulazioni datate con il giorno del dispositivo. M-13: tutte le basi di verifica erano già usate. M-14: dove si applica il margine.
- **Pareri**: BE proponeva il margine su `hours.hi`; UX e SME si sono opposti perché allarga ogni intervallo di ore mostrato all'inizio (D-80). UX accetta che la fine della finestra senza data si sposti più avanti nelle letture precoci (D-50 resta valida); le ore del Risultato non cambiano. SME: l'esame di teoria va superato entro 6 mesi dalla domanda; l'app non conosce la data della domanda, che è oggi o prima, quindi oggi + 6 mesi è il limite più largo sicuro. Tester: giudizio su una base nominata prima, con il codice congelato; anche 3.000.000 e 11.000.000 devono passare; nessun limite cambia.
- **Decisione**: `EARLY = { days: 20, m: 1,5 }` tramite `margin(L, early)` solo in `fits()` di `planGoal` e in `minutesToAdd`, per una curva stimata (da 5 a 19 giorni di studio). Prima di 5 giorni di studio nessun `moveTo` e nessun `addMinutes`. `moveTo` mai oltre oggi + 6 mesi (`THEORY_WINDOW_MONTHS`); oltre, nessuna data. Motivo `studyDays` per una lettura precoce che sarebbe in linea senza il margine. Correzioni V1, V2, V5, V6, V7 con test sintetici; V3 e V4 spente, V8 non fatta. Basi giudicate: 1000, 5000, 3.000.000, 11.000.000 e la nuova 15.000.000 (una sola esecuzione, codice congelato a `5fe2475`); le altre basi già usate rieseguite per registro. `LIMITS`, le righe dei controlli, `NOT_REACHABLE_K`, `FAR`, `PACE_Z` e la regola di prenotazione non cambiano.
- **Risultati**: tutte le righe passano su tutte le 12 basi, senza cambiare alcun limite. Date irraggiungibili mostrate in linea: 0 su ogni base, anche 3.000.000 (0 su 1545), 11.000.000 (0 su 1519) e la nuova 15.000.000 (0 su 1504). Su 15.000.000: precisione di "non raggiungibile" 0,7306, richiamo 0,7699, casi chiari 0,8060, con ore finite 0,9564, quota "tempi stretti" 0,3582. Riga di stress da sola con `STRESS_STRICT=1`: replay 186 ms (limite 500). DEF-07 si chiude come S1 quando il Tester accetta.
- **Accettazione**: accettata sul ramo integrato da Tester, SME e UX (D-85).

### D-82 W9 P-COPY: scheda dell'obiettivo, flusso della simulazione, schermate di ripasso e testi (chiude la parte scheda di B-03, M-01, M-02, M-06, M-07, M-09, M-17, da m-06 a m-21)
- **Problema**: il round RC v0.9 (D-80) ha trovato nella prima settimana consigli sull'obiettivo che portano a un'azione reale (B-03), uno spostamento della data d'esame con un clic e senza annullare (M-01), simulazioni del piano dette "presto" (M-02), nessun avviso sull'aiuto per le parole prima della risposta (M-06), tre numeri diversi per gli errori da ripassare (M-07), stime nelle Statistiche fatte quasi solo dal valore iniziale (M-09), una riga sbagliata sulle parole trappola (M-17) e piccole mancanze di testo, focus e aree (da m-06 a m-21).
- **Pareri**: il triage diceva che l'obiettivo delle parole trappola "segue la soglia d'esame"; lo SME ha corretto: segue gli errori di chi studia sulle domande senza parole trappola, e la riga di nota lo dice (il PO accetta, nessuna soglia cambia). UX ha letto alla lettera "solo il testo leggero", quindi la scheda leggera non ha parola di stato; lo SME è d'accordo. FE e UX hanno applicato la stessa regola al Risultato del primo avvio; il Tester è d'accordo. UX ha fissato la soglia di M-09 alle 20 risposte della tappa M2. L'annullamento in italiano è «Annulla la modifica», per non confonderlo con «Annulla».
- **Decisione**:
  - Finché l'obiettivo è una prima stima (meno di 5 giorni di studio) la scheda e il Risultato sono leggeri: «Prima stima» e una riga, nessuna parola di stato, nessun pulsante, nessun collegamento alle opzioni. «Anche 120 minuti al giorno» va solo con `behind` e dice cosa vuol dire sicuro; `tight` dice che la data può funzionare ma non è sicura.
  - Spostare la data d'esame richiede due passi (chiedi, poi «Ho chiesto all'autoscuola: imposta come data il …» o Annulla), è annunciato e si può annullare.
  - Una simulazione avviata dal piano non è mai detta "presto"; il suo primo riepilogo è il punto di partenza. `mock.confirmEnglish` compare solo in inglese.
  - Un argomento nelle Statistiche richiede 20 risposte proprie (`TOPIC_OWN_MIN`) prima di mostrare stima e regole; sotto, «Ancora poche risposte».
  - Riepilogo: la riga dell'argomento richiede almeno 2 errori e più della metà; la riga delle regole elenca solo regole con almeno 2 errori. **Sostituisce la riga a un errore di D-78.**
  - Errori e Statistiche dicono quanti errori da ripassare include il piano di oggi. Gli assi delle Statistiche cominciano dal primo giorno di risposta. La soglia delle parole trappola si legge come quota di risposte giuste con un obiettivo.
  - Lo SME ha accettato ogni testo nuovo o cambiato, EN e IT (tabella in `docs/reviews/w9-copy.md`).
- **Non cambia**: `LIMITS`, le soglie, il motore.
- **Accettazione**: accettata sul ramo integrato da Tester, SME e UX (D-85).

### D-83 w9 P-SESSION: la scheda sulla stessa regola tenuta sotto la sfumatura, la simulazione sul telefono, focus e aree
- **Problema**: il round RC v0.9 (D-80) ha trovato la scheda sulla stessa regola per metà sotto «Avanti» fisso a 1024×640 in 3 su 7 esecuzioni complete sotto carico (B-02), la domanda della simulazione chiusa in un riquadro interno sul telefono con testo grande (M-03), parole italiane sottolineate senza spiegazione (M-04), nessun focus sulla prima domanda degli esercizi (M-10) e piccole mancanze di focus, aree e etichette (da m-22 a m-30).
- **Posizioni**: UX voleva un anello di focus più leggero sulla domanda; il Tester ha tenuto il token `--focus` da 2px per il suo contrasto. FE proponeva di non fissare nulla nella simulazione sul telefono a ogni dimensione; UX ha tenuto il riquadro a Normale sui telefoni alti. Lo SME ha chiesto che un glossario italiano, quando ci sarà, entri nelle parole toccabili.
- **Decisione**:
  - **B-02**: una scheda comincia «sotto la sfumatura» quando il suo bordo alto è all'altezza del bordo alto della sfumatura o più in basso, non solo sotto lo spazio libero sopra di essa (una scheda ferma in quei 16px restava con il titolo sotto la sfumatura). L'effetto del verdetto misura il pannello dove arriva (senza il suo scivolamento d'entrata) e lo spostamento è tenuto rispetto al punto in cui lo scorrimento del verdetto si ferma, in coordinate del documento, da un `ResizeObserver`, 12 fotogrammi, `scrollend` e due timer; cresce soltanto, si azzera solo quando cambia la scheda e finisce al primo tasto, tocco, clic o rotella di chi studia. `fit.spec` interroga `cardReadable` finché vale a pagina ferma e ha una variante con CPU 4 volte più lenta. D-45 e D-78 non cambiano.
  - **M-03**: sotto i 720px a Grande e Più grande la simulazione non fissa nulla; la domanda cresce e scorre la pagina; la figura è alta da 140 a 180px. A Normale il riquadro resta; il suo avviso diventa un pulsante che mostra tutta la domanda (la parte in `Mock.tsx` la applica chi integra, dopo P-COPY).
  - **M-04**: in italiano sono sottolineate e toccabili solo le parole segnate e quelle del pacchetto italiano delle parole trappola (più avanti anche un glossario italiano). L'inglese non cambia.
  - **M-10, m-22**: la prima domanda degli esercizi riceve il focus; la domanda mostra l'anello del token su `:focus-visible` con 6px di distanza.
  - **Aree**: uscita con area di 44px centrata (m-23); 8px tra i pallini nella finestra bassa (m-24); schede e sottoschede larghe almeno 44px, collegamento per saltare alto 44px (m-25); le eccezioni delle parole in linea e delle caselle a 390px in UI-SPEC 11 (m-24, m-26).
  - **Etichette**: gli esercizi su un argomento nominano il capitolo con `ChapterName` (m-27); «La tua risposta» sotto l'etichetta sul telefono (m-28); «Impostazioni» accanto all'ingranaggio a ogni larghezza, modifica di UI-SPEC 3 (m-29).
  - **Test**: `language-pack.spec` verifica che «Back» sia visibile entro 10 s prima del clic (m-30).
- **Non cambia**: nessuna chiave i18n, nessuna modifica al motore o al formato salvato, `LIMITS` e le soglie.
- **Accettazione**: accettata sul ramo integrato da Tester, SME e UX (D-85).

### D-84 Contenuti w9: nomi delle regole, correzioni della revisione SME e registro del rilascio (M-08, M-12, M-15, M-16, m-31, m-32)
- **Problema**: le etichette delle regole mostravano le chiavi grezze (senza accenti, refusi, solo italiano anche nell'interfaccia EN, "Figura 654"). La revisione SME dei contenuti della RC v0.9 ha trovato una spiegazione sbagliata sul segnale di curva (M-15), una voce del glossario che confonde salvagente e isola di traffico (M-16) e tredici difetti minori (m-31). Lo smoke dal vivo dopo un rilascio usava le specifiche di main sul sito pubblicato (M-12), e `wave-5-po.md` non aveva la sezione v0.6.3 (m-32).
- **Pareri**: l'SME ha voluto correggere il termine dei delineatori in tutte e sei le righe, non solo in quella citata dalla revisione, perché le sei si leggano allo stesso modo. BE ha chiesto di modificare i file EN nel bank e ricostruirli, non a mano, controllando la differenza riga per riga. Il Tester ha chiesto controlli nella build che tengano le chiavi delle regole e gli accenti. Il PO ha chiesto di scrivere la procedura di rilascio dove sono registrati i rilasci v0.6.x.
- **Decisione**:
  - **Nomi delle regole**: `content/lang/it/rules.json` e `content/lang/en/rules.json` hanno una voce per ogni chiave `capitolo:sotto-argomento` (656). I nomi italiani tengono il testo della chiave con accenti, refusi e maiuscole corretti e alcuni nomi fissi di segnali; una chiave sbagliata ("polizia postale") prende il nome che dicono i suoi quiz ("polizia stradale"). Le 43 etichette "Figura NNN" sono `null` e mostrano il nome del capitolo. Il valore EN è una traduzione; l'interfaccia EN la mostra con il nome italiano tra parentesi. Le stringhe dei sotto-argomenti in `quiz.json` restano come sono (sono chiavi). `build-content` controlla chiavi, null, accenti e traduzioni e riscrive i file in ordine di chiave. I nomi in italiano naturale restano dopo la v1.
  - **Correzioni dei contenuti**: il testo dell'SME in `docs/reviews/w9-content.md`, sezione 3. File EN modificati nel bank e ricostruiti; il `why.json` del bank prima allineato al repo; la differenza è di 9 righe why, 41 meaning e 8 del glossario, 1 riga why IT e le regole 27 (EN) e 38 (EN e IT) delle note. Nessuna risposta cambia.
  - **Ambito scelto dall'SME**: tutte e sei le righe dei delineatori dicono "complementary signs"; `disimpegnano` e `scalzarsi` sono corretti con le loro voci principali.
  - **Procedura di rilascio**: dopo il deploy di Pages, lo `@smoke` dal vivo usa le specifiche del tag pubblicato, da un worktree sul tag, dopo che il bundle dal vivo riporta la versione del tag. Scritta in `docs/test-reports/wave-5-po.md` con il registro della v0.6.3 e l'elenco "Still owed" (aggiunto "Later (BE)" della D-65).
- **Non cambiato**: `LIMITS`, i gate, il motore, le risposte, `quiz.json`.
- **Accettazione**: accettata sul ramo integrato da Tester, SME e UX (D-85).

### D-85 Integrazione w9: quattro pacchetti su main, le correzioni dell'integrazione, DEF-07 chiuso
- **Problema**: i quattro pacchetti w9 (D-80) e il triage sono entrati in `w9/integrate` senza conflitti di testo, ma restavano quattro giunture: il motore leggeva `rules.json` come una mappa semplice mentre il file pubblicato è `{ version, lang, note, names }`, quindi ogni nome di regola tornava in silenzio alla chiave del bank, e la vista inglese ha bisogno anche del nome italiano; `word.hintSave` non era collegato; la parte di M-03 in `Mock.tsx` aspettava P-COPY; il nome inglese del capitolo 8 diceva ancora "Additional" invece del termine SME "complementary".
- **Pareri**: SME: il suggerimento italiano non deve promettere un significato che l'italiano non ha, e una domanda senza parole sottolineate non deve invitare a toccare. UX: l'avviso che apre la domanda tiene il testo esistente (D-80 vieta chiavi nuove in P-SESSION); si legge come un pulsante perché lo è. Tester: i nomi delle regole vanno provati sulla forma del file pubblicato, non solo su una mappa semplice.
- **Decisione**:
  - **Nomi delle regole** (`api.ts`): `ruleNames()` legge la mappa `names` di un rules.json (una mappa semplice è ancora accettata). In inglese il pacchetto carica anche `lang/it/rules.json`, e una regola con nome mostra «glossa EN (nome IT)», con il nome del bank se manca quello italiano; `null` tiene l'argomento. `revision.test.tsx` ora permette quel solo file italiano in inglese (le note inglesi non leggono mai quelle italiane), e `legacyRestore.test.ts` prova la forma pubblicata e le parentesi.
  - **Suggerimento sulle parole** (`Session.tsx`): l'inglese tiene `word.hint`. L'italiano mostra `word.hintSave` solo se la domanda ha una parola da toccare, e nessun suggerimento se non ne ha. La chiave esce dal contratto i18n.
  - **Domanda intera nella simulazione** (`Mock.tsx`): la modifica di P-SESSION, con l'effetto di layout rieseguito all'apertura, così il riquadro sparisce subito; una nuova domanda ricomincia nel riquadro. Nuovo caso in `fit.spec.ts` a 1024×640 Più grande.
  - **Capitolo 8 (EN)**: "Complementary and roadworks signs" (SME, seguito di D-84); manifest ricostruito con `build-content --strict`, nessun altro contenuto cambia.
  - **File senza pacchetto tenuti dai pacchetti**: `tests/model/engine/audit.test.ts` (P-ENGINE), `tests/e2e/layers.spec.ts` e il mock di `api` in `tests/ui/daily.test.tsx` (P-SESSION), i testi in `tests/e2e/flows.ts`, `fit.spec.ts` e `tests/ui/i18n-dates.test.ts` (P-COPY).
  - **D-78**: la sua riga della regola con un solo errore è sostituita da D-82 (la riga delle regole richiede 2 errori).
  - **Accettazione di D-81 - D-84** sul ramo integrato, da Tester, SME e UX, sulle prove qui sotto. **DEF-07 è chiuso** (Tester e SME): 0 date irraggiungibili in linea su ogni base, compresa la base di verifica giudicata 15.000.000, senza cambiare alcun limite. UX accetta la fine più tarda della finestra senza data nelle letture precoci (D-81).
- **Risultati** (in locale, codice integrato):
  - `tsc -b` ed `eslint .` puliti; `check-i18n --strict` 822 chiavi, 0 errori, 0 avvisi; `npm test` 58 file, 933 superati, 8 saltati.
  - Controlli da un worktree congelato a `290db5b` (file del motore identici a `w9/engine` `5fe2475`), tutte le 12 basi, `--n 50 --sets gate,guess,stress,bar,goal,book,lapse,import --goal-n 30 --book-n 30 --workers 18 --strict`: ogni riga tranne quella dei tempi è identica byte per byte all'esecuzione di P-ENGINE su ogni base, quindi ogni riga di D-49 passa e nessuna data irraggiungibile risulta in linea (3.000.000 0 su 1545, 11.000.000 0 su 1519, 15.000.000 0 su 1504). La riga dei tempi non è passata nell'esecuzione su 1.000.000, 4.000.000 e 11.000.000 (replay da 540 a 902 ms) mentre i runner CI di altri progetti tenevano la macchina a carico 33-45; da sola a macchina tranquilla (carico 3,5) `STRESS_STRICT=1` dà replay 203-209 ms (limite 500), e la base 1.000.000 rieseguita intera a macchina tranquilla esce con 0 (replay 234 ms).
  - Build `VL_RELEASE=1`; e2e completi su un proprio `vite preview` (127.0.0.1:4481, `PW_LOCAL=1 PW_BASE_URL`, 3 worker): 66 superati, 2 saltati (i casi del telefono sul sito pubblicato). La prima esecuzione ha trovato due giunture, corrette nei test: il percorso a 5 giorni di studio di `goal-fit.spec.ts` aspettava uno spostamento che D-81 giustamente non dà più (la data che rientra è oltre la finestra di 6 mesi), e il nuovo caso dell'avviso serviva un testo più lungo del più lungo del bank.
- **Effetto noto** (UX, PO): nei primi 20 giorni di studio chi è indietro spesso non riceve alcun «Chiedi di spostare», perché il limite basso del ritmo e i margini per le date lontane e precoci portano la prima data che rientra oltre la finestra di 6 mesi; la scheda mostra allora solo «Tieni il mio piano» e la riga «nessun minuto». Accettato come dice D-81; il round di usabilità della v1 lo osserva.

### D-86 Smoke Windows della v0.9.0: un link di ripristino rinominato, corretto in avanti con la v0.9.1
- **Problema**: il rilascio v0.9.0 (run 51763604915) ha prodotto l'installer e la Release in bozza, ma lo smoke su Windows si è fermato al limite di 30 minuti del job: W2.5 (salva una copia, azzera, ripristina con le finestre native) è andato in timeout tre volte a 10 minuti. L'app installata era a posto. Il test cercava ancora il link di Benvenuto come "I have a saved copy", mentre il lavoro sui testi w9 (m-13, D-82) lo ha rinominato "I have used Via Libera before and saved a copy", con un link per lingua. `tests/windows` gira solo in `release.yml`, quindi nessun controllo delle PR lo ha visto; lo stesso flusso passa sulla build web con il nome attuale.
- **Pareri**: Tester: un controllo rinominato deve far fallire una PR, non un tag; la v0.9.0 non è pubblicata e resta com'è (i tag non si spostano mai). PO: correzione in avanti come v0.9.1 con lo stesso contenuto, nessuna modifica all'app. BE: senza una 0.9 pubblicata, la prova generale di aggiornamento gira di nuovo sulla v0.9.1 e la prova vera aspetta il primo tag successivo (D-59); il resto del percorso di rilascio non cambia.
- **Decisione**:
  - W2.5 in `tests/windows/smoke.spec.ts` clicca il link inglese di ripristino con il suo nome esatto attuale.
  - Nuovo `tests/ui/windowsStrings.test.ts` (gira in `npm test` su ogni PR): ogni nome di pulsante, etichetta e testo cercato dai test Windows deve corrispondere a una stringa inglese dell'app, con i segnaposto riempiti da valori d'esempio. Fallisce sul vecchio nome.
  - La v0.9.0 resta una bozza non pubblicata con il suo tag; la v0.9.1 si rilascia da main come le v0.6.x, con le note della v0.9.0 più una riga.
- **Accettazione**: Tester e PO, su un `release.yml` della v0.9.1 verde (smoke Windows compreso) e sullo `@smoke` dal vivo.

## Rilascio della v1.0 (25/12/2026)

### D-87 v1.0.0: la stessa app della v0.9.1, e la prova di aggiornamento passa da una minor all'altra sul primo rilascio di una minor nuova
- **Problema**: la v1.0.0 deve dimostrare che l'app per Windows che un utente ha già si aggiorna a lei. Il piano di rilascio (D-59) prova gli aggiornamenti solo dentro la stessa major.minor: senza una 1.0 pubblicata, la v1.0.0 avrebbe solo la prova generale locale e nessuna prova vera, e `VL_UPDATE_PROOF` non serve, perché ripete solo una prova dentro la minor. Il testo del compito parla di una 0.9.0 installata, ma la 0.9.0 non è mai stata pubblicata (una bozza, D-86), quindi nessun utente ce l'ha; la 0.9.1 è la stessa app (D-86) ed è la versione che gli utenti hanno ricevuto.
- **Pareri**: Tester: il percorso degli utenti, dalla 0.9.1 alla 1.0.0 sull'endpoint vero, va provato nel run della v1.0.0, non in una patch successiva; una variabile del repository impostata per un solo run vale meno di una regola con un test. BE: una regola in `release-plan.mjs`: finché nessuna release della major.minor del tag è pubblicata (e non su un -rc), la prova parte anche dalla release pubblicata più recente di una versione precedente; la prova generale resta, e `update-proof` gira già dopo `publish`. Costo: un job Windows sul primo rilascio di ogni minor nuova. PO: accettato, nessuna impostazione del repository cambia; la v1.0.0 porta l'app della v0.9.1 con solo versione, README e note cambiati. SME: nessuna modifica ai contenuti, nessun veto. UX: solo README e note di rilascio.
- **Decisione**:
  - `release-plan.mjs` riceve la regola della prova tra minor; `release-plan.test.ts` copre la v1.0.0 (prova dalla 0.9.1, bozze e pre-release escluse), una v1.0.0 fallita corretta in avanti dalla v1.0.1, la v1.0.1 dopo una v1.0.0 pubblicata, un -rc, e una release più nuova mai usata come partenza. Anche la v0.7.0 ora prova dalla 0.6.1.
  - La v1.0.0 si rilascia come le v0.6.x. README in inglese e in italiano: link web e dell'installer, passi per SmartScreen, privacy con l'avviso sui dati del sito, fonti e "non affiliata". Note di rilascio della v1.0.0 in inglese e in italiano. Informazioni e Aiuto mostrano la versione della build (`VITE_APP_VERSION` dal tag), quindi nessuna stringa cambia.
  - La prova parte dalla 0.9.1, non dalla 0.9.0. Il controllo statico che il `latest.json` della 1.0.0 si verifica con la chiave pubblica della v0.9.0 è registrato nel rapporto finale.
- **Accettazione**: Tester e PO, su un `release.yml` della v1.0.0 verde con `update-proof` verde dalla 0.9.1, il link stabile dell'installer a 200 e lo `@smoke` dal vivo con i test del tag. Nessun gate né limite è cambiato.

## Proposte respinte o modificate
| Proposta | Da | Esito |
|---|---|---|
| JS 200 KB / precache 7 MB come soglie | PO | Modificata: numeri del PRD 300 KB / 8 MB (D-10) |
| "Non lo so" nell'esercitazione | BE | Respinta dall'SME (D-06) |
| "Non lo so" conta come semplice errore in E | PO, UX | Modificata per veto dell'SME: minimo 0,5 (D-06) |
| Rilasciare 413 descrizioni delle figure come testo alternativo nella v1 | FE, SME | Dopo la v1 (D-12) |
| Test di aggiornamento in ogni rilascio | QA | Modificata: workflow manuale alla v0.6 e alla RC (D-08) |
| Esecuzione delle soglie a ogni push su main | QA | Modificata: sui tag e manuale (D-07) |
| 500 o 600 studenti simulati | QA | Modificata: 300 studenti di soglia più personas che tirano a indovinare e di stress (D-07) |
| Data irraggiungibile "zero casi mancati" | PRD, SME | Modificata: 100% sui casi chiari, recall ≥ 0,95 complessivo (D-07) |
| Riprendere il test iniziale a ogni avvio prima di 25 risposte | FE, QA, UX | Modificata: Oggi con "Finish the check" come passo 1 (D-03) |
| Simulazione riaperta dopo la scadenza consegnata e contata | QA, FE | Modificata: abbandonata, non contata (D-34) |
| Schede in una barra in basso sugli schermi stretti | FE | Modificata: le schede vanno a capo (D-11) |
| Presa di controllo "Use it here" in una seconda finestra | FE | Respinta: solo messaggio (D-21) |
| Minuti fino a 180 | FE, QA | Modificata: 120 (D-09) |
| Screenshot nell'aiuto all'installazione | UX, PRD | Modificata: testo e immagini disegnate (D-28) |
| Eliminare la schermata di Ripasso | FE | Respinta (D-33) |
| Una sola scheda di suggerimento per il tour | FE | Modificata: tre suggerimenti in linea (D-30) |
| Mantenere la finestra minima 960×600 | PLAN | Modificata: 1024×640 (D-11) |
| Rilasciare why.it, il testo IT delle parole trappola e notes.it, e caricare il pacchetto della lingua attiva (round di revisione) | Revisore | Rinviata, non fatta da FE: i testi italiani sono contenuti che l'SME scrive e controlla (D-14, D-18), e non ne esiste ancora nessuno in `content-src/`. Finché non vengono rilasciati, uno studente IT non vede alcun Perché; la lacuna resta aperta rispetto a US-13 e blocca il rilascio. FE collega il caricamento quando arrivano i file |
| Controllo E2E che Oggi non cambi dopo un ripristino e un cambio di lingua (round di revisione) | Revisore | Rinviata al prossimo round del Tester: coperta nel codice (D-40) ma non ancora da un percorso Playwright; neanche i test UI con jsdom girano sul Node attuale |
| Fissare il pulsante del Riepilogo in fondo alla finestra (round di revisione) | Revisore | Modificata: messo subito sotto l'esito, dove resta visibile senza una barra fissa sopra l'elenco di revisione (D-40) |
| Far fallire ogni build quando manca `listCheckedOn` e togliere la frase senza data dalle Info (round di revisione 2) | Revisore | Modificata: falliscono solo le build di rilascio (`VL_RELEASE=1`) e `build-content --strict`. Non esiste ancora un controllo datato e FE non deve inventarne uno; far fallire ogni build fermerebbe tutto il lavoro di sviluppo e CI finché l'SME non aggiunge `content/list-check.json`. La frase senza data resta solo nelle build di sviluppo; un rilascio non può arrivarci (D-41) |
| Tenere "Practise due mistakes" come unico pulsante, con "Practise these anyway" con contorno (round di revisione 2) | Revisore | Modificata: quando niente è in scadenza l'unico pulsante è pieno, "Practise these mistakes (N)", perché è l'unica azione della schermata (US-11) |
| Aggiungere a `drive.mjs` gli screenshot di Large / Larger, tema scuro, sessione italiana, lightbox, Regole, Reset e simulazione con l'affermazione più lunga (round di revisione 2) | Revisore | Rinviata al Tester: `drive.mjs` è un file del Tester. FE ha fatto entrare la simulazione nello schermo a tutte e tre le dimensioni del testo riducendo la figura e aggiungendo un bordo di scorrimento visibile; gli screenshot devono confermarlo |
| Rilasciare i pacchetti di aiuto italiani (why.it, testo delle parole trappola, notes.it) (round di revisione 2) | Revisore | Ancora rinviata all'SME (D-14, D-18): non esiste ancora alcun pacchetto italiano. Finché non viene rilasciato, uno studente italiano vede "Nessuna spiegazione per ora." con la risposta ufficiale, mai un Perché in inglese. US-13 resta non accettata e blocca il rilascio |
| Percorso Playwright: Oggi prima del salvataggio uguale a Oggi dopo un ripristino da zero (round di revisione 2) | Revisore | Rinviata al prossimo round del Tester; la correzione del ripristino (D-41) è nel codice |
| Non montare affatto la live region nella simulazione o nel test iniziale (round di revisione 3) | Revisore | Modificata: la regione viene invece svuotata a ogni cambio di route e a ogni nuova affermazione dell'esercitazione (D-42). La simulazione ne ha bisogno per gli avvisi a 5 e 1 minuto e per il tempo scaduto (UI-SPEC 5.7), quindi resta montata in tutta l'app |
| Verifica Playwright che la live region sia vuota sull'affermazione 1 della simulazione (round di revisione 3) | Revisore | Rinviata al Tester: i percorsi e2e e `drive.mjs` sono file del Tester, e per arrivare a una simulazione serve l'intero percorso del primo avvio. FE ha aggiunto un test unitario (`src/ui/shared/LiveRegion.test.ts`) e un aggancio `data-testid="live-region"` per la verifica |
| Rilasciare why.it e caricare il pacchetto in base alla lingua dell'interfaccia (round di revisione 3) | Revisore | Ancora rinviata all'SME (D-14, D-18): non esiste alcun pacchetto italiano in `content-src/`. FE collega il caricamento quando arriva. Fino ad allora l'italiano resta fuori da ogni rilascio; US-13 resta non accettata |
| Scrivere `docs/audits/quota-<date>.md` (round di revisione 3) | Revisore | Non spetta a FE: l'audit delle quote sulle 61 simulazioni è lavoro di SME e BE (D-02, S-03) e blocca ancora il rilascio. FE ha cambiato il testo in modo che nessun conteggio sembri un fatto (D-42) |
| Affermazione come h1 visibile (lang="it") nel test iniziale, nell'esercitazione e nella simulazione (round di revisione 3) | Revisore | Respinta: un'affermazione può occupare più righe e un h1 cambierebbe la sua scala tipografica; ogni sessione mantiene un h1 solo per screen reader che nomina la sessione, e il focus passa ancora al testo dell'affermazione a ogni nuova affermazione (UI-SPEC 11) |
| Nome del file di backup `via-libera-YYYY-MM-DD.json` come in UI-SPEC 5.12 (round di revisione 3) | Revisore | Modificata: il codice mantiene `via-libera-progress-YYYY-MM-DD.json` (lo usano già lo store, i test e il messaggio di file salvato, e "progress" dice allo studente che cos'è il file); UI-SPEC 5.12 dovrebbe adottare il nome del codice |
| Sostituire il segno di spunta sulla risposta scelta con un'etichetta "Your answer" (round di revisione 3) | Revisore | Rinviata al round di usabilità, come proposto dal revisore: oggi segue UI-SPEC 5.6 |
| Etichetta "new to you" sulle righe di Errori nate da "I don't know" nel test iniziale (round di revisione 3) | Revisore | Rinviata al Tester, che deve confermarla su una riga: nessuna modifica FE in questo round |
| Griglia 3 + 2 per le scelte della data nella Configurazione (round di revisione 3) | Revisore | Non modificata: la griglia ad adattamento automatico dà già 3 + 2 riquadri di uguale larghezza a entrambe le dimensioni previste; è stato corretto solo il riempimento hover |
| Ridisegnare le figure 42 e 43 con il pannello sotto il triangolo (revisione della wave 2) | Revisore | Respinta: nelle immagini del database sorgente il pannello di 42 e 43 è sopra il triangolo, come lo disegniamo. Verificato fianco a fianco, insieme alle altre figure con pannello (89, 91, 150, 164, 182, 217, 280, 282, 901-948), che corrispondono anch'esse. L'SME deve confermare |
| Riga sull'argomento debole e pulsante dopo l'elenco di revisione, come in UI-SPEC 5.8 (revisione della wave 2) | Revisore | Non modificata: il pulsante resta sotto l'esito (D-40), con la riga sull'argomento debole come suo motivo; UI-SPEC 5.8 dovrebbe adottare quest'ordine |
| Il totale di Oggi non corrisponde alle dimensioni dei passi, 12 contro 11 + 4 (revisione 2 della wave 2) | Revisore | Respinta: il totale è la somma dei minuti mostrati dei passi aperti. Un passo chiuso non mostra alcuna dimensione in Oggi, quindi i 4 minuti venivano da un'altra schermata |
| Ridurre a una riga le risposte in bianco di un Riepilogo, "8 not answered" (revisione 2 della wave 2) | Revisore | Non modificata: D-43 le elenca, le prime cinque aperte. È corretta solo l'etichetta "Show all" (D-44) |
| Il pulsante di Errori conta ogni riga elencata (revisione 2 della wave 2) | Revisore | Modificata: un blocco ne contiene 20, quindi un elenco più lungo dice "Practise 20 of these mistakes"; fino a 20 il pulsante mostra il numero di righe (D-44) |
| Regole per l'inglese: ricostruire notes.en e caricarlo; esecuzione di Oggi con un passo di regole (revisione 3 della wave 2) | Revisore | Non spetta a FE: notes.en è un contenuto dell'SME (D-18, D-43) e il caricamento lo legge già quando arriva; la cattura di Oggi è un'esecuzione del Tester. US-22 resta non accettata per l'inglese |
| Allineare la sfumatura dell'esercitazione a un confine di riga (revisione 3 della wave 2) | Revisore | Modificata: la pagina scorre invece in modo che il Perché finisca sopra la sfumatura (D-45), così nessuna riga del Perché ci finisce dentro; l'allineamento richiederebbe di misurare le righe a ogni ridimensionamento per lo stesso risultato |
| Dividere le note lunghe sulle regole perché una scheda entri in 1024x640 a Normal (revisione 3 della wave 2) | Revisore | Rinviata all'SME: le schede sono le note così come sono scritte (contenuto, D-18). FE ha aggiunto la sfumatura e ha spostato in alto la riga "written for this app" (D-45) |
| Pagina Esercizi: solo il nome inglese nell'elenco chiuso degli argomenti (revisione 3 della wave 2) | Revisore | Non modificata: un elenco nativo mostra il testo dell'opzione scelta; l'elenco a tutta larghezza (D-45) mostra già il nome intero a tutte le dimensioni del testo |
| Risultato a Larger: meno padding, oppure le due righe fisse sopra le schede (revisione 3 della wave 2) | Revisore | Rinviata: il revisore lo trova accettabile a Larger; una modifica al layout del Risultato richiede una propria verifica a tutte le dimensioni, al prossimo round |
| Nome del file di backup via-libera-YYYY-MM-DD.json (revisione 3 della wave 2) | Revisore | Non modificata: resta via-libera-progress-YYYY-MM-DD.json come già registrato (riga del round di revisione 3 qui sopra); UX deve aggiornare UI-SPEC 5.12 |
| Aggiungere alle catture il pannello di consegna con tutte le risposte date (revisione 3 della wave 2) | Revisore | Codice fatto (D-45); lo screenshot è un'esecuzione del Tester |
| Aggiornare UI-SPEC a D-42..D-45 (revisione 3 della wave 2) | Revisore | Non spetta a FE: compito di UX quando verrà assegnato |
| Riepilogo, esito in italiano: mettere il punto dentro lo span colorato (revisione 1 della wave 3) | Revisore | Respinta: il punto è già nello stesso span rosso. Un ingrandimento a pixel di `largest/it-1024x640/32-debrief.png` mostra un punto rosso; a quella dimensione l'anti-aliasing lo fa sembrare scuro |
| Esercitazione: VERO e FALSO non devono spostarsi quando compare l'esito (revisione 1 della wave 3) | Revisore | Respinta: il focus passa già a Next con `preventScroll`. Lo spostamento è lo scorrimento di D-44 e D-45, che porta il Perché aperto e l'esito sopra il Next fisso; lo controlla `verdict-focus.spec.ts`. UI-SPEC 5.6 dovrebbe dire che la pagina può scorrere per mostrare l'esito |
| Esercitazione, risposta sbagliata: prima il significato in inglese, poi il Perché (revisione 1 della wave 3) | Revisore | Respinta: D-45 mette il Perché per primo dopo una risposta sbagliata, così il motivo sta accanto all'esito; l'ordine segue l'esito di proposito. Da rivedere nel round di usabilità con Arjun (P2) |
| Lacune delle catture: metà delle pagine lunghe, stati non visti, zoom 200%, 1366x625, 390x844, screen reader, Configurazione con data vuota (revisione 1 della wave 3) | Revisore | Non spetta a FE: le catture sono un'esecuzione del Tester (`drive.mjs`). US-18 e la riga 390x844 del PRD restano non dimostrate fino ad allora; Elena (P4) dipende da esse |
| Il piè di pagina delle Info mostra "Version dev" (revisione 1 della wave 3) | Revisore | Non modificata: le build di sviluppo non hanno versione; il Tester conferma che la build con tag mostra il numero vero |
| Aggiornamenti di UI-SPEC da D-43 a D-47 (2, 3, 4, da 5.5 a 5.13, 7, 8, 11) e altezza della strada "circa 96px, cresce con la dimensione del testo" (revisione 1 della wave 3) | Revisore | Non spetta a FE: compito di UX quando verrà assegnato. 5.12 dovrebbe adottare `via-libera-progress-YYYY-MM-DD.json`; 5.6 l'etichetta "Your answer" |
| Nota delle regole "Passaggio a livello" elencata sotto Definizioni generali (revisione 1 della wave 3) | Revisore | Non spetta a FE: i tag dei capitoli sono contenuto in `content/lang/*/notes.json`; l'SME deve confermare il tag |
| Ricatturare il set scuro con una figura con lettere (121, 146) nel test iniziale, nella simulazione e nel lightbox (revisione 2 della wave 3) | Revisore | Non spetta a FE: le catture sono un'esecuzione del Tester (`drive.mjs`); il fondo è corretto e testato (D-48) |
| Scrivere `content/list-check.json` dopo aver controllato la pagina del MIT (revisione 2 della wave 3) | Revisore | Non spetta a FE: contenuto dell'SME (D-17). FE ha tolto l'affermazione non verificata dalla riga senza data (D-48) |
| Nascondere "Ripassa le parole" quando nessuna parola salvata ha un significato o una nota (revisione 2 della wave 3) | Revisore | Respinta: "Review words" esercita le affermazioni da cui vengono le parole, il che è utile anche senza nota. La scheda vuota ora dice "Nessuna spiegazione per ora." (D-48) |
| Significato in inglese sotto gli esempi VERO e FALSO della scheda della parola (revisione 2 della wave 3) | Revisore | Rinviata all'SME: gli esempi e i loro significati sono contenuto (`traps.json`); FE mostra un significato appena il contenuto ne ha uno |
| Nome del file di backup via-libera-YYYY-MM-DD.json (revisione 2 della wave 3) | Revisore | Non modificata: resta `via-libera-progress-YYYY-MM-DD.json` come già registrato due volte sopra; UX deve aggiornare UI-SPEC 5.12 |
| Riepilogo, esito in italiano: punto dentro lo span colorato (revisione 2 della wave 3) | Revisore | Respinta di nuovo: il punto è già nello span rosso (vedi la riga della revisione 1 della wave 3) |
| Una sola regola per "question" contro "statement" in inglese (revisione 2 della wave 3) | Revisore | Non spetta a FE: il PO sceglie la regola e UX aggiorna UI-SPEC 6 e 7; FE allinea poi Info, scheda di segnalazione e Progressi |
| Scelta della dimensione del testo in Benvenuto o Configurazione; catturare il primo avvio a Large e Larger (revisione 2 della wave 3) | Revisore | Non ancora di FE: il PO decide in DECISIONS; la cattura è del Tester |
| Aggiornamenti di UI-SPEC: 5.8 ordine del Riepilogo, 5.10 altezza della strada, da D-44 a D-48 (revisione 2 della wave 3) | Revisore | Non spetta a FE: compito di UX quando verrà assegnato |
| Storici preparati per gli stati non catturati (avviso sulla data, stati vuoti, simulazione a 5:00, 390x844, zoom 200%) (revisione 2 della wave 3) | Revisore | Non spetta a FE: è lo strumento del Tester |
| Il confronto di Oggi prima e dopo un ripristino dovrebbe ignorare la riga "Restored" e i suggerimenti in attesa (revisione 2 della wave 3) | Revisore | Non spetta a FE: è il confronto del Tester in `drive.mjs` |
| Il significato inglese di "segnale di precedenza" si legge come "right of way" (revisione 2 della wave 3) | Revisore | Non spetta a FE: formulazione dell'SME nel glossario |
| DEF-07: opzioni a due stati A1, A2 (entrambe le forme), B0, C2, C3 | BE (misurate) | Respinte dal Tester e dall'SME: nessuna arriva a 0,7; A2 senza la regola dei casi chiari mostra 86 date irraggiungibili come in linea (D-49) |
| DEF-07: B3 con la divisione stimata | BE (misurata) | Respinta per ora: è stimata sul simulatore. Insieme ad A2 resta un compito successivo sul modello, da giudicare su una nuova base tenuta da parte e su studenti veri quando ci saranno (D-49) |
| DEF-07: C1, uno studente mai pronto è un caso chiaro solo se l'E vero all'esame è sopra 2,3 o 2,8 | BE, terzo revisore | Respinta dal Tester e dall'SME: allenta una definizione di sicurezza e non sposta la precisione (D-49) |
| DEF-07: minimo di 0,70 per i casi chiari mostrati "non raggiungibile" | Tester | Modificata: 0,75, cioè il tetto del 25% in tempi stretti del terzo revisore, perché più severo; in più la riga dell'SME a 0,95 sui casi chiari con ore finite. Il Tester conferma sulla voce (D-49) |
| DEF-07: testo dei tempi stretti "you may just make it, or not" | BE | Respinta da tutti e tre i pareri: troppo morbida. Si usa il testo dell'SME (D-49) |
| DEF-07: testo dei tempi stretti "is too close to call ... you might be ready, or might not" | Terzo revisore | Modificata: il testo dell'SME, che mette prima il rischio come chiede il Tester; l'SME è responsabile della formulazione sulla data d'esame (D-49) |
| DEF-07: testo di non raggiungibile "you are unlikely to be ready by {date}" | Terzo revisore | Non modificata: l'SME mantiene `review.goal.behind`, che è legato ai minuti al giorno. L'errore di 1 su 4 resta aperto nei difetti successivi; l'SME può rivedere il testo insieme a quelli (D-49) |
