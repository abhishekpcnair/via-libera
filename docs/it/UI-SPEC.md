[English](../UI-SPEC.md) · **Italiano**

# Via Libera: specifica dell'interfaccia (concordata nel round 1)

Responsabile: UX. Fonte: `PLAN.md`, sezione "UI redesign". Fonte dei token: il blocco `:root` di `patente-web.html` (righe 8–75). Le domande aperte sono state chiuse in `DECISIONS.md` (D-nn qui sotto); la sezione 13 riporta le risposte.

Nota sulla traduzione: le stringhe dell'interfaccia tra virgolette restano come nell'originale. Dove l'originale dà la coppia EN / IT, sono riportate entrambe; le stringhe solo in inglese sono il testo dell'interfaccia inglese e non sono tradotte qui.

## 1. Direzione

- Un istruttore di guida calmo seduto accanto a te. Carta calda, inchiostro scuro, parole semplici.
- Nessun aspetto istituzionale: niente blu ministeriale, stemmi, tricolore o forme da timbro.
- La striscia di strada è l'unico segno del marchio: una banda d'asfalto di 6px con la linea di mezzeria tratteggiata lungo il bordo superiore della finestra, e la stessa strada disegnata in grande in Progressi.
- Una cosa per schermata. Una colonna da 720px. Un solo pulsante pieno.

## 2. Token

### Invariati (chiaro / scuro)

| Gruppo | Token |
|---|---|
| Superfici | `--ground` #F4F1EA / #1B2126 · `--panel` #FCFAF6 / #252D34 · `--panel-2` #F7F4EE / #2A333B · `--sunk` #EAE5DA / #303A43 |
| Testo | `--ink` #23282C / #E2E6E8 · `--ink-2` #4A5257 / #B4BCC1 · `--ink-3` #656C70 / #9AA4AA (mai su `--sunk`) |
| Linee | `--line` #E0DACD / #36404A · `--line-2` #C9C1B1 / #46525D · `--line-ctl` #8F8778 / #6F7B84 |
| Significato | `--rosso` #B23A42 / #F0908F · `--rosso-w` #F8E8E6 / #3B2A2D · `--verde` #155239 / #95E6C1 · `--verde-w` #E3F0E7 / #22392F · `--verde-half` #86B9A0 / #3F7F63 · `--blu` #2F5F93 / #93B8EA · `--blu-w` #E7EEF6 / #25323F · `--giallo` #7E5E12 / #E5C26E · `--giallo-w` #F6EBD0 / #3A3322 |
| Strada | `--asphalt` #3C4247 / #12171B · `--dash` #EDEFEC / #3A444D · `--road-verde` #2F7D5B / #6FC9A0 |
| Evidenziazioni | `--mark-neg` #F9DC8C / #5A4A17 · `--mark-neg-ink` ink / #F3E9C8 · `--mark-abs` = `--blu` |
| Pulsanti | `--btn-bg` = `--ink` · `--btn-fg` = `--panel` (scuro: `--ground`) · `--scrim` |
| Spaziature | `--s-1`…`--s-8`: 4, 8, 12, 16, 24, 32, 48, 64px |
| Raggi, ombre | `--r-1` 4 · `--r-2` 8 · `--r-3` 12 · `--r-pill` 999 · `--shadow-1`, `--shadow-2`, `--shadow-3` |
| Tipografia | `--fz` 1 / 1.125 / 1.25 (le 3 dimensioni del testo) · `--fs-min` 14 · `--fs-meta` 15 · `--fs-body` 17 · `--fs-s` 18 · `--fs-title` 19 · `--fs-ans` 19 · `--fs-stop` 24 · `--fs-head` 30 · `--fs-num` 40 · `--fs-q` 29 · `--fs-q-en` 19 · `--lh-tight` 1.2 · `--lh-ui` 1.5 · `--lh-read` 1.5 |
| Font | `--ui` Archivo · `--serif` Source Serif 4 (entrambi ospitati in locale, file statici, solo pesi 400 e 600) |
| Curve di animazione | `--e-out`, `--e-inout` |

### Modificati o aggiunti

| Token | Valore | Perché |
|---|---|---|
| `--t-1` | 150ms (era 120) | Limite inferiore della regola 150–200 ms |
| `--t-2` | 200ms (invariato) | Limite superiore |
| `--t-3`, `--t-4`, `--e-in` | rimossi | Niente animazioni lunghe o di uscita |
| `--fs-q-short` | `calc(24px*var(--fz))` | Dimensione della domanda quando l'altezza della finestra è ≤ 700px |
| `--col` | 720px | L'unica colonna |
| `--focus` | `var(--ink)` | Anello da 2px, scostamento 2px. Non blu, perché il blu significa aiuto |
| `--tap` / `--tap-ans` | 44px / 56px | Altezze minime delle aree cliccabili |
| alias `--shadow` | rimosso | Usare direttamente `--shadow-1` |

Il blocco tipografico `max-width:719px` resta. Sotto i 720px c'è un unico layout fluido di ripiego (sezione 4): utilizzabile, non rifinito.

**Contrasto**: un test legge i token e verifica 4.5:1 per il testo e 3:1 per i controlli e la grafica con significato. Oggi tre coppie grafiche non passano (`--verde-half` su `--panel` in entrambi i temi, `--road-verde` su `--asphalt`); l'avanzamento sulla strada e le mezze barre ricevono un segnale non cromatico (spunta, motivo o etichetta), oppure token più scuri.

### Regole sui colori

- VERO e FALSO: stessa dimensione, stesso riempimento `--panel`, stesso bordo `--line-ctl`, testo `--ink`. Mai verdi o rossi, né prima né dopo.
- `--verde` e `--rosso` compaiono solo in un esito (esito dell'esercizio, righe del riepilogo, pallini della simulazione dopo la consegna, riga superato/non superato).
- `--blu` significa solo aiuto: Perché, significato in inglese, glossario, regole, suggerimenti, link all'Aiuto. Mai un pulsante principale, mai un anello di focus.
- `--giallo` significa "controlla questo": l'avviso sull'obiettivo, la scheda del backup, il timer dei 5 minuti.
- `--mark-neg` evidenzia le parole trappola, e solo dopo la risposta.
- Il colore non è mai l'unico segnale: ogni esito ha un'icona e una parola; la risposta scelta ha un bordo da 3px e una spunta.

## 3. Navigazione

- Barra superiore sotto la striscia di strada, 56px: logotipo a sinistra, poi **Today · Practice · Mistakes · Progress**, ingranaggio a destra. IT: **Oggi · Esercizi · Errori · Progressi**, ingranaggio = Impostazioni.
- Sotto i 720px la barra ha due righe: il logotipo a sinistra e l'ingranaggio con la sua parola ("Settings" / "Impostazioni") sul bordo destro, poi le quattro schede su una riga tutta loro, distribuite sulla larghezza. Ogni scheda e l'ingranaggio sono larghi almeno `--tap`. Con i testi più grandi una scheda che non ci sta va a capo su una seconda riga invece di far scorrere la pagina di lato (WCAG 1.4.10). A ogni larghezza l'ingranaggio mostra accanto la sua parola, e ogni scheda e sottoscheda è larga almeno `--tap` (m-25, m-29, D-83).
- Scheda di navigazione corrente: testo `--ink` e sottolineatura da 2px. Nessuna icona sulle schede di navigazione.
- Errori ha due sotto-schede: **Mistakes | Words** (Errori | Parole).
- Progressi ha due sotto-schede: **Progress | Stats** (Progressi | Statistiche); Statistiche è `#/progress/stats` (5.14, D-72).
- Le Impostazioni contengono Aiuto e informazioni (Help & About).
- Durante il test iniziale, gli esercizi e la simulazione, la barra è sostituita da una barra di sessione da 48px: testo di avanzamento a sinistra, uscita a destra. La simulazione mostra il timer al centro.
- **Esercizi e test iniziale**: l'uscita è **Pause** (Pausa). Apre un pannello: "Continue" (pieno) e "Stop for now". Nel test iniziale, da 25 risposte in su, il pannello offre anche "See my result now" (5.3). I progressi sono sempre salvati. Esc equivale a Pausa.
- **Simulazione**: non c'è pausa. L'uscita è **Leave the mock** (Esci dalla simulazione), con una sola conferma (5.7). Esc apre la stessa conferma.
- Al primo avvio la barra non mostra le schede di navigazione finché non si vede il Risultato o non si interrompe il test iniziale.
- **Indietro** non perde mai risposte e non apre mai una finestra di dialogo: porta a Oggi, e Oggi mostra "Continue".
- Una seconda finestra dell'app mostra un solo riquadro con il messaggio: "Via Libera is already open in another window." [Try again]. Dopo un aggiornamento dell'app in un'altra scheda del browser: "Reload to continue." [Reload].

## 4. Regole di layout per ogni schermata

- Colonna da 720px, centrata, su `--ground`. Schede su `--panel` con `--line` e `--r-3`.
- **1280×800**: 48px di margine superiore sotto la barra, 24px tra le schede, domande a `--fs-q`.
- **Layout basso (altezza ≤ 700px, es. 1024×640)**: 24px di margine superiore, 16px tra le schede, domande a `--fs-q-short`, titoli di pagina a 24px, striscia di strada a 4px. È il caso normale nell'app Windows (finestra 1100×680), quindi va progettato per primo.
- **Layout stretto (larghezza < 720px)**: una colonna fluida con margini laterali da 16px, la figura sopra la domanda, la barra superiore come nella sezione 3. Nessun componente nuovo. Utilizzabile, non rifinito (D-11). Sotto i 600px la schermata di benvenuto aggiunge una riga: "Via Libera is made for a computer screen. It also works here."
- **Regola di adattamento**: prima della risposta, la domanda, la figura e i pulsanti di risposta stanno nella pagina senza scorrimento a 1280×800 e 1024×640, con tutte e 3 le dimensioni del testo. Se non ci stanno, prima si riduce la figura (minimo **180px**), poi scorre l'area della domanda; i pulsanti restano fissi. Dopo la risposta la pagina può scorrere e "Next" resta fisso.
- Gli elementi fissi (barra di sessione, pulsanti di risposta, griglia di pallini, Next) restano fissi solo se la finestra è alta almeno 560px. Sotto quella soglia, e con zoom al 200%, la pagina scorre normalmente e niente viene tagliato o coperto.
- **Figure**: ogni figura si apre ingrandita con un clic o Invio (Lightbox; Esc chiude). Consentito nel test iniziale, negli esercizi e nella simulazione.
- Un solo pulsante pieno (`--btn-bg`) per schermata. Le altre azioni sono contornate o link testuali.
- **Caricamento**: uno scheletro grigio a blocchi della colonna dopo 300ms; niente prima. Nessuno spinner.
- **Errore**: una sola scheda nella colonna: cosa è successo, che i progressi sono al sicuro (solo se è vero) e un pulsante. Un piccolo link "Copy details" copia la versione dell'app, la schermata e il testo dell'errore (nessuna risposta).

## 5. Schermate

### 5.1 Benvenuto / lingua
- **Scopo**: scegliere la lingua dell'interfaccia.
- **Layout**: striscia di strada, logotipo, una riga di promessa, due grandi pulsanti uguali "Italiano" e "English". Ognuno mostra la sua riga nella propria lingua. Sotto, in piccolo: "Free. No account. Your progress stays on this device." / "Gratis. Senza account. I tuoi progressi restano su questo dispositivo."
- Sotto ancora, due link testuali affiancati, uno per lingua: **"I have a saved copy"** (`lang="en"`) e **"Ho una copia salvata"** (`lang="it"`). Ognuno apre il ripristino (5.12) nella propria lingua; una copia senza lingua tiene quella del link. Un ripristino riuscito salta la configurazione e porta a Oggi.
- **Ritorno** (Indietro dalla configurazione, D-73): la stessa schermata; il pulsante della lingua attuale porta "Current" / "In uso" nella sua lingua. Scegliere una lingua porta alla configurazione con i dati inseriti; una lingua diversa ricarica prima i suoi testi di aiuto e l'interfaccia.
- **Principale**: nessun pulsante pieno; i due pulsanti della lingua sono uguali (l'unica eccezione alla regola del pulsante pieno unico).
- **Stati**: caricamento = solo logotipo. Errore (contenuti non caricati) = "The questions did not load. Check that you are connected to the internet, then try again." [Try again].
- Il Benvenuto bilingue segna la lingua in uso in entrambe le lingue, «In uso / Current», ogni parte con il suo `lang` (m-13, D-82).

### 5.2 Data e minuti
- **Scopo**: due dati per il piano. Entrambi hanno un valore predefinito, quindi basta un clic per andare avanti.
- **Data dell'esame**: tre scelte: "No date yet" (preselezionata) · "In about 1 / 2 / 3 months" · "Pick a date" (apre il campo data). Scegliendo "Pick a date" il focus resta sul pulsante di scelta, così le frecce continuano a scorrere le scelte; con Tab si arriva poi agli elenchi di giorno, mese e anno.
- **Minuti al giorno**: 15 · 20 · 30 · 45 · 60, con 30 preselezionato. (Nelle Impostazioni si può scegliere qualsiasi valore a passi di 5.)
- **Principale**: "Start the check" / "Inizia il test". Non c'è il pulsante Salta. Il pulsante resta fissato in fondo alla finestra mentre le schede scorrono, così si vede a 390×844; sul telefono le schede sono compatte (margine interno 16px, spazi 8px).
- **Focus**: il focus da tastiera su una scelta è l'anello `--focus` da 2px a 4px fuori dal riquadro, così non si confonde con il bordo in inchiostro della scelta fatta; un clic mostra solo la scelta fatta.
- **Indietro** (D-73): un link testuale "Back" / "Indietro" sopra il titolo, come "Back to Settings", verso Benvenuto. I dati inseriti restano come bozza (chiave `setupDraft`), anche con l'Indietro del browser; "Start the check" la cancella.
- **Errore**: una data passata → "Pick a date in the future." in linea.
- La configurazione offre «Testo più grande» / «Larger text» con lo stesso controllo delle Impostazioni, applicato subito (m-14, D-82).

### 5.3 Test iniziale
- **Scopo**: misurare il livello di partenza. 60 domande, nessun esito mostrato, nessun timer.
- **Prima la scheda introduttiva**: "60 statements, about 15 to 25 minutes. You can pause. No right or wrong is shown. If you don't know, say so: at the exam a blank answer counts as an error, but here it helps the plan." Principale: "Begin" / "Comincia". "Begin" è attivo subito e non aspetta mai la copia offline (D-65). Sotto, mentre l'app si salva per l'uso senza internet: una barra con un valore preciso (`role=progressbar`, testo del valore "120 file su 458"), il numero in testo ("Saving the app for use without internet: 120 of 458 files." / "Salviamo l'app per usarla anche senza internet: 120 file su 458.") e una riga di stato "You can begin now: the figures load from the internet." / "Puoi già cominciare: le figure si caricano da internet.". Dopo 30 s senza file nuovi (e fino ad altri due file) la riga di stato dice "Saving is slow or has stopped. You can begin anyway: the figures load from the internet." / "Il salvataggio è lento o si è fermato. Puoi cominciare lo stesso: le figure si caricano da internet.". Se il salvataggio non riesce la barra sparisce e la riga di stato dice "We could not save the app for use without internet. You can begin anyway. We will try again the next time you open the app." / "Non siamo riusciti a salvare l'app per usarla anche senza internet. Puoi cominciare lo stesso. Riproviamo la prossima volta che apri l'app.". Quando il worker subentra, la stessa riga dice "Ready to use without internet." / "Ora funziona anche senza internet." per 4 s, poi il riquadro sparisce. Senza totale la barra è vuota. Niente quando l'app era già pronta offline, o senza service worker. Mentre il test iniziale usa le figure dalla rete, le risposte aspettano che la figura sia caricata o fallita, al massimo 8 s. Sopra la scheda, solo prima di "Begin", un solo link testuale "Back" / "Indietro" (`nav.back`) verso la configurazione con i suoi dati (D-73); è l'unico link per tornare indietro nell'introduzione.
- **Layout**: barra di sessione "12 of 60" / "12 di 60" con una sottile linea di avanzamento. Figura (se c'è) sopra la domanda a 1280×800, alta al massimo 220px; nel layout basso la figura sta a sinistra (180px) e la domanda a destra. Domanda in serif, `lang="it"`. Poi VERO e FALSO affiancati (50% ciascuno, alti 64px), e "I don't know" / "Non lo so" come pulsante contornato a tutta larghezza sotto (44px). L'etichetta "Non lo so" segue la lingua dell'interfaccia; non è una formula d'esame.
- **Dopo un tocco**: lo stato premuto resta 150ms, poi la domanda successiva. Nessun esito, niente inglese. Un link testuale "Change my last answer" / "Cambia l'ultima risposta" torna indietro di un passo, una sola volta. C'è anche subito dopo una ripresa, per la risposta data prima della pausa. Mentre si è tornati su quella risposta, una riga discreta dice quale: "You are changing your answer to statement 12." / "Stai cambiando la risposta alla domanda 12."
- **Tasti**: V, F, N, mentre il focus è nel gruppo delle risposte o sulla domanda (sezione 11, D-70). Nessuna indicazione sui pulsanti.
- **Uscita** (D-03):
  - Prima di 25 risposte: "Stop for now" porta a Oggi. Il primo passo di Oggi è "Finish the check (12 of 60)".
  - Da 25 risposte in su: il pannello Pausa offre anche "See my result now" → Risultato, con l'etichetta "A first guess". Il primo passo di Oggi resta "Finish the check".
  - Alla ripresa si arriva alla prima domanda senza risposta.
- **Stati**: una figura che non si carica → la domanda viene sostituita con un'altra; non si registra nulla.

### 5.4 Risultato
- **Scopo**: dire a che punto è chi studia e cosa succede dopo. Tutti i numeri sono stime.
- **Layout**, dall'alto in basso:
  1. Titolo, come intervallo finché l'intervallo è più ampio di 2 errori: "If you took the exam today: about 6 to 9 errors. You pass with 3 at most." / "Oggi faresti circa 6-9 errori. Si passa con al massimo 3." Con un intervallo stretto: "about 7 errors" / "circa 7 errori". Sopra 10: "More than 10 errors. That is normal at the start." / "Più di 10 errori. All'inizio è normale."
  1a. Sotto, il conteggio del test stesso: "In the check: 21 errors out of 60." / "Nel test: 21 errori su 60." ("Non lo so" conta, come una risposta in bianco all'esame), poi una riga tranquilla: "That is where you start. The plan works on your weak topics first." / "Si parte da qui. Il piano lavora prima sui tuoi punti deboli." (testo da confermare dall'SME). Quando il risultato è pronto il focus va sull'h1.
  2. Se il test iniziale è stato interrotto prima: l'etichetta "A first guess" / "Una prima stima" e "Finish the check for a better one."
  3. "Likely weak so far" / "Probabili punti deboli": fino a tre capitoli come righe, ciascuna con una barra ("2 of 5 right"). Un capitolo compare solo con almeno 3 risposte e 2 sbagliate. Se non ce ne sono: "No clear weak topic yet."
  4. Ore: "A first guess: 14 to 24 hours of study to be ready." Nessun numero singolo e nessuna data prima di 5 giorni di studio.
  5. Frase sull'obiettivo, una tra: "At 30 minutes a day you could be ready between early March and April." · "Your date looks reachable." · "Your date looks hard to reach. We will check again after a few days of study." Nessuna scheda di avviso in questa schermata.
  6. Righe fisse: "To be safe, aim for about 2 errors or fewer in your mocks." / "Per stare tranquillo, punta a circa 2 errori o meno nelle simulazioni." e "At the exam, a blank answer counts as an error." / "All'esame, una risposta lasciata in bianco conta come errore."
- **Principale**: "See today's plan" / "Vedi il piano di oggi". I suggerimenti compaiono nella schermata successiva.
- Nel layout basso, le voci 3 e 4 stanno su due colonne dentro la colonna da 720px.
- Il titolo usa la scala dell'esame da 30 domande: «In un esame da 30 domande oggi faresti circa …» (m-06). Con meno di 5 giorni di studio la riga dell'obiettivo è `first-run.result.goalFirstGuess`, senza stato e senza collegamento alle opzioni (B-03, D-82).

### 5.5 Oggi
- **Scopo**: il percorso del giorno.
- **Layout**: riga di saluto con quello che resta oggi ("Today: 3 steps, about 30 minutes"). Le risposte del test iniziale contano per il primo giorno. Un percorso verticale numerato (la strada, disegnata come una linea con le fermate). Solo il passo successivo è una scheda aperta: titolo, motivo in una riga, quantità e durata ("10 statements, about 4 minutes") e il pulsante pieno. I passi fatti si riducono a una riga con la spunta; i passi successivi sono righe chiuse in `--ink-3`.
- **Riga del motivo**: una frase per ogni codice motivo (sezione 6), senza decimali. Esempio: "Right of way: your weakest topic. 2 questions in the exam."
- **Tipi di passo**: blocco di esercizi · errori da ripassare · simulazione · "Rules for this topic" (5.13) · "Finish the check (12 of 60)".
- **Principale**: "Start" / "Inizia", oppure "Continue" / "Continua" quando un passo è a metà (per una simulazione: "Continue: 12 minutes left").
- **Vuoto (tutto fatto)**: "Done for today. See you tomorrow." con un solo link contornato "Practise more". Nessun pulsante pieno.
- **Riga del ritmo** (una volta, dopo 5 giorni di studio, quando si studia meno del previsto): "You planned 30 minutes a day and study about 12. At this pace you are ready around 20 April." con le opzioni dell'obiettivo (5.11).
- **Bentornato** (dopo 7 o più giorni di inattività): "Welcome back. Your plan is updated for today." Nessun conteggio dei giorni saltati.
- **Dopo una simulazione fatta oggi**: una riga discreta nello stesso blocco: "Mock done today. Its mistakes are saved in Mistakes for review." / "Simulazione fatta oggi. I suoi errori sono salvati in Errori." (testo da confermare dall'SME).
- **Simulazione in corso** (U-07): mentre una simulazione è in corso, una scheda semplice sotto il riepilogo delle tappe: "Mock in progress, time left 12:34" / "Simulazione in corso, tempo rimasto 12:34" (mm:ss, dal tempo della simulazione, che scorre anche ad app chiusa) e il pulsante pieno "Continue the mock" / "Continua la simulazione", che apre la simulazione. La scheda ha l'unico pulsante pieno, quindi nel frattempo il pulsante della tappa aperta è contornato. Il tempo non è una regione live: non viene mai annunciato ogni secondo. La scheda sparisce quando il tempo è scaduto.
- **Spazio avvisi**: al massimo un avviso, sotto il percorso. Priorità: avviso sull'obiettivo (5.11) → "New version ready" [Update] → scheda del backup → scheda di installazione. Nessuno il primo giorno o mentre i suggerimenti sono aperti. Un avviso chiuso non torna per almeno 7 giorni.
  - **Avviso di aggiornamento** (solo app Windows, D-54, D-59): "È pronta una nuova versione." [Aggiorna] (contornato) [Non ora] (testo), in una scheda semplice sotto il percorso. Compare quando il controllo all'avvio o quello giornaliero ha trovato una versione; mai il primo giorno, mai con un suggerimento aperto e mai quando l'avviso sull'obiettivo occupa lo spazio. "Non ora" lo nasconde per 7 giorni e lascia vuoto lo spazio per questa visita. Durante l'installazione la riga di stato dice "Aggiornamento in corso. L'app si riavvia da sola." e i due pulsanti sono disattivati; se l'installazione non riesce dice "L'aggiornamento non è riuscito. I tuoi progressi sono al sicuro. Riprova più tardi." e [Aggiorna] funziona di nuovo. Sul web non compare mai.
  - **Scheda del backup** (`--giallo-w`): "Save a copy of your progress" [Save a copy] [Not now]. La prima volta dopo 3 giorni di studio (dopo il primo giorno completato se il browser può cancellare i dati salvati), poi ogni mese.
  - **Scheda di installazione**: "Use Via Libera like an app" [Install] [Not now]. Solo dopo 3 giorni di studio; "Not now" la toglie per sempre.
  - **Avviso sui contenuti** (raro, insieme a un aggiornamento): una frase, mostrata una volta.
- **Riga offline** (discreta, non è un avviso): "Getting ready to work without internet…" finché il download non è completo, con dopo, fuori dalla regione live, il numero ("120 of 458 files saved." / "120 file su 458 salvati."), poi "Ready to use without internet." una volta. Se il download non riesce: "We could not save the app for use without internet. We will try again the next time you open the app." / "Non siamo riusciti a salvare l'app per usarla anche senza internet. Riproviamo la prossima volta che apri l'app." (D-65).
- **Errore**: piano non costruito → "We could not build today's plan. Your progress is safe." [Try again].

### 5.6 Esercizi (sessione ed esercizio libero)
- **Scopo della scheda Esercizi**: esercitarsi fuori dal piano. Tre scelte, ciascuna in un riquadro: "What the coach suggests" (piena), "Choose a topic", "Full mock exam".
- **Layout della sessione**: come il test iniziale, senza "Non lo so". Barra di sessione: "8 of 10" e il motivo del blocco.
- **Risposta scelta**: bordo `--ink` da 3px e un'icona con la spunta (`aria-pressed`); non cambia colore.
- **Pannello dell'esito**: scorre in vista sotto i pulsanti (senza spostarli). Riga superiore in inchiostro: icona + "Correct. The answer is VERO." / "Giusto. La risposta è VERO." su `--verde-w`, oppure "Not right. The answer is FALSO." / "Non è giusto. La risposta è FALSO." su `--rosso-w`. La parola della risposta resta in italiano.
- **Perché** (Why), dentro il pannello: aperto se la risposta è sbagliata, chiuso se è giusta. Filetto blu a sinistra. Termina con la riga fissa in piccolo "Explanation written for this app. The official answer is above." / "Spiegazione scritta per questa app. La risposta ufficiale è qui sopra."
- **Senza Perché** (nascosto da chi studia o ritirato): "No explanation yet." / "Nessuna spiegazione per ora."
- **Solo per chi usa l'inglese**: "English meaning" dentro il pannello dell'esito, con la stessa riga fissa; le parole del glossario si possono toccare dopo la risposta. Chi usa l'italiano: spiegazione delle parole trappola e "Add to my words" al tocco.
- **"True, on the same rule" / "Vera, sulla stessa regola"** (D-56, D-60): solo dopo una risposta sbagliata negli esercizi (mai dopo "Non lo so", nel test iniziale o in una simulazione), una scheda sotto il pannello dell'esito mostra un'affermazione VERA (`lang="it"`, con la sua figura; chi usa l'inglese vede anche il significato in inglese). È sulla stessa regola di quella sbagliata: stessa figura, oppure parole di contenuto in comune (il nome del sottoargomento e le frasi fisse non contano). Una sola parola di predicato ("indica", "consentito", "vietato" e simili) non basta: se quella sbagliata non ha figura serve un'altra parola in comune o due di qualsiasi tipo; se ha una figura e la scheda un'altra o nessuna, servono due altre parole in comune (D-61). Non è mai un errore aperto, mai una lettura mostrata negli ultimi 14 giorni, mai una domanda di questa sessione o del piano di oggi. Se nessuna affermazione va bene **non c'è scheda**: niente la sostituisce.
- **"This explanation looks wrong"**: un piccolo link alla fine del Perché. Apre un pannello:
  - "Hide this explanation for me" (pieno; nulla lascia il dispositivo).
  - "Tell us on GitHub (needs a free account)". Sotto: "This sends: the question number, the language and the app version."
- **Principale**: "Next" / "Avanti"; il focus passa lì dopo la risposta. Ultimo elemento: "Finish". Scheda finale: "10 done, 8 correct" ed esattamente un pulsante per tornare a Oggi (o al passo successivo).
- In italiano sono sottolineate e si possono toccare solo le parole trappola e le parole con una spiegazione in italiano (il pacchetto delle parole trappola, e un glossario italiano quando ci sarà), così un tocco non finisce mai su «nessuna spiegazione» (M-04, D-83). Il suggerimento sotto il verdetto è `word.hint` in inglese; in italiano è `word.hintSave`, mostrato solo se la domanda ha una parola da toccare (D-85).
- Gli esercizi su un argomento scelto nominano il capitolo nella barra (in inglese con il nome italiano tra parentesi) (m-27). La prima domanda di un blocco riceve il focus, come nel test iniziale (M-10, D-70).
- Sotto i 720px l'etichetta «La tua risposta» sta sotto VERO / FALSO (m-28).
- La scheda sulla stessa regola comincia sotto la sfumatura quando il suo bordo alto si fermerebbe tra il fondo del testo e il bordo alto della sfumatura; lo spostamento resta finché chi studia non preme un tasto, tocca, clicca o usa la rotella (B-02, D-83). Il titolo dice «sullo stesso tema» (m-08, D-82).

### 5.7 Simulazione d'esame
- **Conferma**: "30 statements, 20 minutes, no help, no pause. You pass with 3 errors at most." Principale: "Start the mock" / "Inizia la simulazione".
- **Layout**: barra di sessione con il timer (mm:ss) al centro e "Leave the mock" a destra. Area della domanda come nel test iniziale. Sotto: la griglia di 30 pallini (2 righe da 15, numerati 1–30; pieno = con risposta, anello = domanda corrente, vuoto = senza risposta); i pallini portano alla domanda. Niente "Non lo so".
- **Risposta**: un tocco segna il pulsante come scelto e resta sulla domanda; la risposta si può cambiare. **"Next" / "Avanti" è il pulsante pieno** fino all'ultima domanda.
- **Hand in** / Consegna: contornato finché non si è risposto a tutte e 30, poi pieno. Chiede sempre: "Hand in the mock?" oppure "4 not answered. They count as errors. Hand in?" [Go back] [Hand in].
- **Leave the mock**: "The mock ends and is not counted. Your answers still help the plan." [Go back] [Leave]. Una simulazione abbandonata non compare nel grafico delle simulazioni.
- **Tempo scaduto**: consegna automatica, con un breve avviso.
- **App chiusa a metà simulazione**: il tempo continua a scorrere. Riaperta in tempo → Oggi mostra "Continue: 12 minutes left". Riaperta troppo tardi → "Time ran out while the app was closed. This mock is not counted."
- Aiuto in inglese e Perché sono disattivati. Una figura che non si carica mostra "Figure not available"; si può comunque rispondere alla domanda.
- Sotto i 720px a Grande e Più grande non è fissato nulla: la domanda cresce, scorre la pagina e la figura sopra è alta da 140 a 180px (M-03, D-83). Dove la domanda scorre ancora nel suo riquadro, l'avviso sotto è un pulsante che mostra tutta la domanda; la domanda successiva ricomincia nel riquadro (D-85).
- Nella finestra bassa e larga i pallini distano 8px, così le aree da 44px non si sovrappongono (m-24).
- La domanda 1 riceve il focus all'apertura (M-10). La finestra di consegna ha una riga di stato, «Tutte le 30 risposte date · restano 8:52» (m-17). Una simulazione avviata da una tappa del piano nasconde la riga «presto» nella conferma; «significati in inglese» si vede solo in inglese (M-02, M-05, D-82).

### 5.8 Riepilogo
- **Layout**: esito a parole: "Passed: 2 errors." / "Superato: 2 errori." oppure "Not passed: 6 errors. You pass with 3 at most." / "Non superato: 6 errori. Si passa con al massimo 3." Una volta, in piccolo, solo in IT: "(all'esame: idoneo / respinto)". Se prima della consegna sono state cambiate risposte, una riga sotto: "Hai cambiato 8 risposte. 4 volte una risposta giusta è diventata sbagliata." oppure "… Nessuna risposta giusta è diventata sbagliata." (D-55, D-61). Poi la riga fissa "To be safe, aim for about 2 errors or fewer in your mocks." Poi le domande sbagliate, ciascuna con la risposta corretta e il Perché chiuso. Poi una riga sull'argomento più debole.
- **Principale**: un solo passo successivo, scelto dal motore: "Practise these 6" oppure "Back to today".
- **Vuoto**: nessun errore → "No errors. Nothing to review."
- La prima simulazione proposta dal piano mostra la riga del punto di partenza e nessuna riga «presto». La riga dell'argomento richiede almeno 2 errori e più della metà di essi; la riga delle regole elenca solo le regole con almeno 2 errori (m-09, sostituisce la riga a un errore di D-78). In inglese ogni riga sbagliata può mostrare il significato inglese (M-05, D-82).

### 5.9 Errori | Parole
- **Errori**: raggruppati per argomento; argomenti ordinati per peso all'esame × errori aperti; righe per data di ripasso. Ogni riga: domanda (2 righe), ultima risposta, un'etichetta "due today", oppure "new to you" per le domande a cui nel test iniziale si è risposto "Non lo so"; una miniatura da 88px per la figura (apre il lightbox; il nome è "Ingrandisci la figura", descritto dalla domanda della riga). Ogni riga ha una freccia da 44px "Mostra la risposta e il perché" (anche un clic sulla domanda) che apre la domanda intera, la risposta ufficiale in inchiostro e il perché, per chi usa l'inglese con il significato in inglese, segnati come scritti per questa app. Un argomento mostra le prime 3 righe, poi "Mostra tutte le 7 di questo argomento" / "Mostra meno". Se c'è una riga nuova, una riga sopra gli argomenti spiega l'etichetta: "Nuova per te: nel test iniziale hai scelto Non lo so." I nomi degli argomenti usano ChapterName: in inglese "Right of way (Precedenza e incroci)" con la parte italiana in `lang="it"`. Una riga in alto: "34 learned" (errori chiusi). Principale: "Practise due mistakes (12)". Vuoto: "No mistakes yet. They appear here after your first practice."
- **Parole** (IT: "Parole che non conosco"): parola, significato (EN) o nota personale (IT), la domanda da cui viene. Principale: "Review words". Vuoto: "Tap a word after answering to keep it here."
- Quando gli errori da ripassare sono più di quelli del piano di oggi: «Il piano di oggi ne include N; il resto è ripasso in più, facoltativo.» (M-07, D-82).

### 5.10 Progressi
- **Layout**: (1) la strada con sei fermate: **Check → Trap words → All topics → Mistakes under control → Mock-ready → Book the exam** (IT: Test iniziale → Parole trappola → Tutti gli argomenti → Errori sotto controllo → Pronto per le simulazioni → Prenota l'esame). La fermata corrente è segnata con spunta ed etichetta, non solo con il colore, con una riga su cosa fa avanzare. "Test iniziale" si raggiunge quando il test iniziale è finito, o interrotto con 25 risposte o più. (2) Stato dell'obiettivo, una frase; dice sempre la verità, anche dopo "Keep my plan". (3) Grafico delle simulazioni: errori per simulazione rispetto a una linea a 3; le simulazioni abbandonate non compaiono. (4) Barre degli argomenti, prima i più deboli: "6 of 10 right" e il peso all'esame ("2 questions in the exam"). Una barra apre "Rules for this topic". EN: "Right of way (Precedenza e incroci)".
- **Prenota l'esame** mostra: "To be safe, aim for about 2 errors or fewer in your mocks."
- Sotto-schede **Progress | Stats** in alto (D-72). Le barre degli argomenti finiscono con un link testuale "Come lo calcola l'app" verso Statistiche, con il focus sul titolo "Argomenti e regole".
- **Regola per prenotare**: finché "Prenota l'esame" non è la fermata corrente, una riga sotto quella fermata dice la regola e il consiglio: "Prenota l'esame dopo 3 simulazioni di fila, in 3 giorni diversi, con 2 errori o meno, e nessuna delle ultime 5 sopra i 5 errori. Spesso le autoscuole prenotano qualche settimana prima." Nel layout basso (strada orizzontale) la stessa riga segue "Vai al piano di oggi".
- **Parole trappola** (fermata corrente): la riga "Prossimo passo" dice dove si incontrano ("Il piano di Oggi ti dà blocchi di frasi con parole trappola."), seguita da un link di testo "Vai a Esercizi".
- **Argomenti**: sotto il titolo, "In cima gli argomenti che ti possono costare più errori all'esame: conta quanto sbagli e quante domande escono su ognuno." I nomi usano ChapterName (in inglese "Right of way (Precedenza e incroci)", la parte italiana in `lang="it"`). Tornando da "Regole di questo argomento" ("Chiudi" o "Fine"), il focus torna alla riga dell'argomento che le ha aperte.
- **Prima stima**: il primo giorno la parola dello stato dell'obiettivo porta l'etichetta "Prima stima" (D-71), nella scheda e nella riga semplice, e la riga del motivo (`studyDays`, `gaps` o `margin`) segue la riga dell'obiettivo.
- **Tabella del grafico**: la tabella per lettori di schermo del grafico delle simulazioni è ritagliata dentro un blocco, quindi non allarga mai la pagina (WCAG 1.4.10, controllato a 320px in IT e EN).
- **Principale**: "Go to today's plan".
- **Vuoto**: il grafico mostra "Your first mock appears here." Nel layout basso la strada è orizzontale e alta 96px.
- Nessun titolo con la percentuale di probabilità di superare l'esame, da nessuna parte.

### 5.11 Avviso sull'obiettivo (scheda in Oggi e in Progressi; mai nelle Impostazioni, mai nel primo Risultato)
- **Un solo verdetto** (D-71, U-02): Risultato, scheda di Oggi e Progressi mostrano l'unico stato che il facade dà per la giornata; nessuna schermata lo calcola da sé.
- **Prima stima** (U-03): il primo giorno la riga di stato (o, senza data, la frase sull'obiettivo) porta l'etichetta "First estimate" / "Prima stima", parole su `--giallo-w`. Prima di una simulazione superata la frase senza data non ha un giorno più vicino: "Con 30 minuti al giorno, oggi una data dal 2 aprile in poi sembra raggiungibile. La stima si restringe man mano che studi."
- **Riga del motivo** (U-04, D-68): una riga discreta sotto la frase quando il facade dà un motivo. `studyDays`: "Finora meno di 5 giorni di studio: per questo la stima è ancora ampia." `gaps`: "I giorni senza studio abbassano il tuo ritmo, così la data si sposta più avanti." `margin`: "La data tiene un margine di sicurezza, per non arrivare all'esame al limite." Testi da confermare dall'SME. Nel Risultato e nella scheda dell'obiettivo (Oggi, Progressi).
- `--giallo-w`. "At 30 minutes a day you will not be ready by 12 March."
- Uno o due pulsanti, di pari peso:
  - "Study 50 minutes a day" / "Studia 50 minuti al giorno": solo quando il nuovo totale è 120 o meno. Cambia i minuti.
  - "Ask to move your exam to about 2 April" / "Chiedi di spostare l'esame verso il 2 aprile", con la nota "Check with your driving school first: your exam application has a deadline and a limited number of attempts." / "Prima chiedi all'autoscuola: la pratica per l'esame ha una scadenza e i tentativi sono limitati." (testo di w6/fix-2). Cambia solo la data salvata nell'app. Sulla scheda compatta di Oggi, la riga "Neanche 120 minuti al giorno renderebbero sicura questa data." apre lo stesso paragrafo della nota, così "Inizia" del passo resta visibile a 1024×640 (D-77).
- Link testuale: "Keep my plan" / "Tieni il mio piano"; sulla scheda compatta di Oggi sta accanto al pulsante per spostare l'esame (D-77). Dopo, la scheda si riduce alla riga di stato dell'obiettivo in Progressi e torna dopo 7 giorni o quando lo scarto cresce di 10 minuti al giorno o più.
- L'obiettivo non viene mai abbassato.
- **Data passata**: "Your exam date has passed." [Set a new date].
- **Nessuna data**: Progressi dice "At this pace you are ready between 10 March and 2 April."
- Finché l'obiettivo è una prima stima (meno di 5 giorni di studio) la scheda è leggera: l'etichetta «Prima stima» e una riga, nessuna parola di stato, nessun motivo, nessun pulsante (B-03, D-82). Nessun `moveTo` dalla prima stima e mai oltre oggi + 6 mesi (D-81); una data senza opzioni mostra solo la riga «nessun minuto». «Anche 120 minuti al giorno» va solo con `behind`. Spostare la data richiede due passi (chiedi, poi «Ho chiesto all'autoscuola: imposta come data il …» o Annulla); l'avviso di spostamento riceve il focus e offre «Annulla la modifica» e OK; entrambe le modifiche sono annunciate (M-01).

### 5.12 Impostazioni
- Ordine: Lingua · Dimensione del testo (Normale, Grande, Più grande) · Tema (Come il sistema, Chiaro, Scuro) · Minuti al giorno (selettore, da 10 a 120 a passi di 5) · Data dell'esame · Scorciatoie da tastiera (attive/disattivate) · Backup (Salva una copia / Ripristina da una copia) · Aiuto e informazioni · Azzera.
- Le modifiche valgono subito; nessun pulsante Salva. Un discreto "Saved" compare nell'area live.
- **Salva una copia**: il file si chiama `via-libera-2027-03-03.json`. Dopo: "Salvata come via-libera-progress-2027-03-03.json nei download (sul telefono: nell'app File o Download). Per recuperarla: Impostazioni, poi Ripristina da una copia." (va bene anche sul telefono, che non mostra una cartella Download). Durante il salvataggio il pulsante è `aria-disabled`, mai `disabled`, così il focus da tastiera resta lì; la riga sopra dice "un altro dispositivo", non "un altro computer".
- **Ripristina** mostra cosa contiene il file ("412 answers, last one on 3 March") prima di unirlo. Non sostituisce mai. Messaggi:
  - "This is not a Via Libera copy. Nothing was changed."
  - "This copy comes from a newer version of the app. Update the app first. Nothing was changed."
  - "Restored. 2 study sessions could not be read and were left out."
  - "Restored: 412 answers."
- **Azzera** è l'ultima voce, contornata in `--rosso`. Il pulsante pieno della finestra di dialogo è "Save a copy first"; per azzerare si digita RESET o CANCELLA (maiuscole o minuscole).
- **Aiuto e informazioni**: come funziona (e "Show the hints again"), i tasti, un solo utente per profilo del browser, come spostare i progressi tra l'app web e l'app Windows, fonti e licenze, "non affiliata al Ministero", la data in cui è stato controllato l'elenco delle domande d'esame, privacy, contatti.
- **Aiuto, ordine delle schede** (web): Come funziona · Usala sul telefono (Android: menu di Chrome, «Aggiungi a schermata Home» o «Installa app»; iPhone: Condividi in Safari, «Aggiungi alla schermata Home»; i progressi restano sul telefono e si spostano con una copia) · Scarica l'app per Windows (5.12 sotto) · Aiuto con l'italiano (solo in inglese: domande in italiano come all'esame; significato e spiegazione in inglese dopo ogni risposta negli esercizi, mai nel test iniziale o nelle simulazioni; tocca una parola, le parole tenute in Errori, poi Parole) · Prenotare l'esame (prenota l'autoscuola, o il candidato da privatista alla Motorizzazione; prenota quando Progressi raggiunge «Prenota l'esame»; le date si riempiono qualche settimana prima) · Tastiera (Tab e Invio, V, F, N, le frecce per le parole della domanda dopo una risposta e per le domande numerate della simulazione, Esc) · Una persona per browser · Spostare i progressi · Lettori di schermo · Domande o problemi. L'app Windows non ha le schede telefono e Windows, ma al loro posto la scheda Aggiornamenti.
- **Scarica l'app Windows** (solo web, nell'Aiuto): (1) "Use it like an app" (installazione dal browser). (2) Un pulsante per l'ultimo programma di installazione. Poi i passaggi in testo, ciascuno con un'immagine disegnata senza testo: l'avviso di download del browser ("Keep", poi "Keep anyway"), poi l'avviso di Windows ("More info", poi "Run anyway"). Una riga: "The installer may download a Windows component once, so stay connected while it installs."
  - Dalla 0.6.0 (`windowsInstallerPublished()`, D-28, D-54) i titoli sono numerati: "1. Usala come un'app", "2. Oppure scarica il programma di installazione". Il pulsante apre `releases/latest/download/ViaLibera-setup.exe`, cioè il file stesso, non una pagina della Release (W5). I tre passaggi sotto sono un elenco numerato. In fondo, la riga sugli aggiornamenti: "L'app Windows controlla una volta al giorno se c'è una nuova versione, mai durante una sessione. Per controllare subito: Informazioni, poi «Cerca aggiornamenti»." A 1024×640, in EN e IT, il pulsante è visibile una volta portata la scheda in vista.
- **Aggiornamenti nell'app Windows** (D-54, D-59):
  - L'Aiuto non ha la scheda "Scarica l'app per Windows". Ha una scheda "Aggiornamenti" con la stessa riga.
  - Informazioni comincia con una scheda "Aggiornamenti", sopra "Che cos'è Via Libera", così a 1024×640 il pulsante è visibile senza scorrere: "Versione 0.6.0", poi un pulsante contornato, poi una riga di stato (regione live). La riga della versione in fondo non si ripete.
  - Il pulsante è "Cerca aggiornamenti", oppure "Aggiorna" quando è stata trovata una versione (anche dopo un'installazione non riuscita). "Aggiorna" dopo "L'aggiornamento non è riuscito" chiede di nuovo a GitHub prima di scaricare, quindi un nuovo tentativo non riusa mai il file o la firma falliti (D-60). Una versione trovata prima nello stesso giorno viene offerta di nuovo dopo un riavvio ("La versione 0.6.1 è pronta." con "Aggiorna") solo se è più recente di quella installata. La riga di stato, per stato: niente prima del primo controllo; "Controllo in corso…" (pulsante disattivato); "Hai già l'ultima versione."; "Controllo non riuscito. Sei connesso a internet?"; "La versione 0.6.1 è pronta."; "Aggiornamento in corso. L'app si riavvia da sola."; "L'aggiornamento non è riuscito. I tuoi progressi sono al sicuro. Riprova più tardi." Nessuno stato mostra una scheda di errore.
  - Mai durante una sessione: l'app non controlla e non installa mentre è aperto un test iniziale, un esercizio o una simulazione.
- L'Aiuto ha una sezione «Hai già fatto l'esame?» dopo la prenotazione (m-16). Un salvataggio della copia riuscito, o un ripristino, toglie il promemoria «Salva una copia» di Oggi (M-11). Il collegamento Aiuto è largo almeno `--tap` (m-21).

### 5.13 Regole di questo argomento
- **Scopo**: leggere le brevi note sulle regole di un capitolo. Si arriva da un passo di Oggi e da una barra degli argomenti in Progressi.
- **Layout**: titolo del capitolo; una regola per scheda (da 2 a 4 schede), nella lingua dell'interfaccia, con la riga fissa "scritta per questa app". Barra di sessione "2 of 3".
- **Principale**: "Next" / "Avanti"; all'ultima scheda "Done" → torna da dove si era partiti.
- **Vuoto**: un capitolo senza note non viene mai proposto.

### 5.14 Statistiche (D-72; storia `docs/stories/stats-and-back.md`)
- **Scopo**: mostrare il modello al lavoro con parole semplici: cosa ha capito l'app dalle risposte e come pianifica la giornata. Non cambia nessun numero mostrato dalle altre schermate (D-71).
- **Posizione**: la seconda sotto-scheda di Progressi, **Progress | Stats** (Progressi | Statistiche), `#/progress/stats`. Non è una scheda principale.
- **Riquadri, in ordine**: Se l'esame fosse oggi (errori previsti, intervallo, probabilità di passare come "circa n simulazioni su 10", il grafico giorno per giorno con l'intervallo, la soglia a 3 e i quadratini delle simulazioni) · I tuoi esercizi (risposte e minuti al giorno, giuste per settimana, con la riga che gli esercizi sono scelti difficili) · Argomenti e regole (giuste probabili su 10 con un intervallo e una parola su quanto è sicura la stima, per capitolo e regola) · Errori e ripassi · Simulazioni · Come è stato scelto il piano di oggi (ogni passo, il motivo e i numeri dietro) · L'app ci prende? (giuste previste contro giuste vere, dopo 300 risposte) · Cosa questi numeri non vedono.
- **Regole**: solo numeri interi, ogni stima con "circa" o un intervallo; ogni grafico ha un `aria-label` di una frase e una tabella "Mostra come tabella"; nessun significato affidato solo al colore; nessun termine del modello sullo schermo.
- **Principale**: nessuno, tranne "Finisci il test" nello stato vuoto (meno di 25 risposte nel test iniziale).
- **Stati**: elencati nella storia, sezione 6.
- **Come realizzata** (D-74): l'intervallo del giorno è quello del Risultato; la fascia del grafico parte dal primo giorno di `statsDaily`; i gruppi di stime sono la stima arrotondata su 10; l'elenco degli argomenti apre le regole di ogni capitolo in un riquadro chiuso; l'indice della pagina è una riga di pulsanti testuali che portano il focus al titolo di ogni scheda.
- **Correzioni dalla revisione** (D-75): il numero di simulazioni superate è mostrato tra 1 e 9 ("9 o più", "1 o meno"); i giudizi sulle stime avvertono invece di promettere una correzione; la riga "Calcolato alla prima apertura di oggi" aspetta il merge di D-71. Secondo giro (D-76): "9 o più" / "1 o meno" solo quando round(10 × pass) è 10 / 0; i giudizi sulle stime dicono da che parte sbaglia la stima d'esame in alto.
- Giorni, settimane e grafici cominciano dal giorno della prima risposta (m-10). Un argomento con meno di 20 risposte proprie mostra «Ancora poche risposte» (M-09, `TOPIC_OWN_MIN`). La riga sul piano come in 5.9 (M-07). Nomi delle regole ovunque: in italiano il nome italiano; in inglese «glossa EN (nome IT)»; un nome `null` mostra l'argomento (M-08, D-84).

## 6. Stringhe chiave

| EN | IT |
|---|---|
| Today · Practice · Mistakes · Progress | Oggi · Esercizi · Errori · Progressi |
| Knowledge check | Test iniziale |
| Mock exam | Simulazione d'esame |
| Start / Continue / Next / Pause | Inizia / Continua / Avanti / Pausa |
| Hand in / Leave the mock | Consegna / Esci dalla simulazione |
| Why? | Perché? |
| I don't know | Non lo so |
| Words I don't know | Parole che non conosco |
| Save a copy / Restore | Salva una copia / Ripristina |
| I have a saved copy | Ho una copia salvata |
| You pass with 3 errors at most | Si passa con al massimo 3 errori |
| Your progress is safe | I tuoi progressi sono al sicuro |
| Rules for this topic | Regole di questo argomento |

**Codici motivo** (una frase ciascuno; `{topic}` è il nome del capitolo):

| Code | EN | IT |
|---|---|---|
| `share`, rank 1–3 | {topic}: your weakest topic. 2 questions in the exam. | {topic}: il tuo punto più debole. 2 domande all'esame. |
| `share`, other | {topic}: you often get this wrong. | {topic}: qui sbagli spesso. |
| `due` | Mistakes that are due again today. | Errori da ripassare oggi. |
| `explore` | {topic}: we have not seen enough of this yet. | {topic}: l'abbiamo visto ancora poco. |
| `contrast` | {topic}: similar sentences, different answers. | {topic}: frasi simili, risposte diverse. |
| `mock` | Time for a full mock exam. | È ora di una simulazione completa. |
| `rules` | {topic}: read the rules again. | {topic}: rileggi le regole. |
| `check` | Finish the check for a better plan. | Finisci il test iniziale per un piano migliore. |

## 7. Regole bilingui

- L'interfaccia è tutta in IT o tutta in EN. Il cambio è immediato e conserva tutti i progressi.
- Le domande, VERO e FALSO sono sempre in italiano, in entrambe le lingue, e portano `lang="it"`. "Non lo so" segue la lingua dell'interfaccia.
- In italiano si dice "domande"; in inglese "statements".
- Chi usa l'inglese riceve il significato in inglese, il glossario e il Perché in inglese, solo dopo aver risposto, mai nel test iniziale o in una simulazione.
- Chi usa l'inglese vede i nomi dei capitoli in inglese con il nome italiano: "Right of way (Precedenza e incroci)". I titoli dei sottoargomenti restano in italiano con `lang="it"`.
- Chi usa l'italiano riceve il Perché in italiano semplice e le spiegazioni delle parole trappola.
- In italiano si dà del tu. I layout devono reggere stringhe più lunghe del 35% rispetto all'inglese. Nessun testo nelle immagini.
- Date e numeri seguono la lingua dell'interfaccia ("12 March" / "12 marzo").

## 8. Suggerimenti del primo avvio

Tre suggerimenti in linea in Oggi, alla prima visita dopo il Risultato. Ognuno è un piccolo blocco con filetto blu accanto alla cosa che spiega, chiuso con "Got it" / "Ho capito". Nessuno sfondo oscurato, nessun blocco del focus (focus trap), niente viene attenuato.

1. Sotto il passo aperto: "This is your next step. Do the steps in order."
2. Sotto la riga del motivo: "This says why the coach chose it."
3. Sotto la scheda di navigazione Progressi: "Here you see how close you are to the exam."

Non ricompaiono più; "Show the hints again" si trova nell'Aiuto. Nessun avviso viene mostrato mentre un suggerimento è aperto.

- **Passo salvato** (U-08): il numero di suggerimenti chiusi viene salvato dopo ogni "Ho capito" (`prefs.hintStep`), così dopo un ricaricamento o un riavvio si riprende dal suggerimento successivo; l'ultimo salva anche che sono stati visti.
- **Focus**: "Ho capito" sposta il focus sul "Ho capito" del suggerimento successivo e, dopo il terzo, sul pulsante Inizia (o Continua) della tappa aperta; il focus non resta mai sulla pagina. Il suggerimento successivo viene prima portato in vista.
- **Telefono** (sotto 720px): la barra in alto va a capo e un suggerimento sospeso sotto la scheda Progressi coprirebbe il titolo della pagina. Lì il suggerimento 3 sta in linea sotto il riepilogo delle tappe di Oggi, senza freccia, così "Oggi" resta leggibile.

## 9. Regole di scrittura

- Parole semplici, frasi brevi, seconda persona. Niente codici, sigle, termini del modello, decimali o percentuali di "probabilità di superare l'esame". L'unica eccezione è Statistiche (5.14, D-72): la probabilità di passare come numero intero di simulazioni su 10 ("circa 3 simulazioni su 10"), mai come percentuale né come titolo.
- I numeri sono concreti: "circa 7 errori", "da 14 a 24 ore", "12 da ripassare oggi". Sempre "circa" o un intervallo per le stime.
- In inglese si dice "statements"; in italiano "domande". Si dice "mock", non "simulation test"; "mistakes", non "errors log".
- I pulsanti sono verbi. Ogni passo concluso finisce con esattamente un pulsante "avanti".
- Nessun rimprovero e nessun incitamento: niente punti esclamativi, niente serie di giorni consecutivi, niente "Bravo".
- Gli errori dicono cosa è successo, se i progressi sono al sicuro e cosa fare.
- I testi di aiuto (Perché, significato, note, regole) sono sempre indicati come scritti per questa app; la risposta ufficiale è mostrata a parte, in inchiostro.

## 10. Animazioni

- Si muovono solo due cose: l'esito (dissolvenza e scorrimento di 8px, `--t-2`, `--e-out`) e il cambio di passo (dissolvenza incrociata, `--t-1`).
- Niente coriandoli, contatori, pulsazioni, luccichii o transizioni di pagina.
- `prefers-reduced-motion`: tutto è istantaneo. Non c'è un interruttore delle animazioni nelle Impostazioni.

## 11. Accessibilità

- Contrasto WCAG 2.1 AA in entrambi i temi, dimostrato da un test che legge i token (4.5:1 per il testo; 3:1 per controlli e grafica con significato).
- Focus: anello `--focus` da 2px, scostamento 2px, sempre visibile. Ordine di tabulazione: VERO → FALSO → Non lo so → Pausa. La domanda non si raggiunge con Tab.
- Aree cliccabili di almeno 44px; pulsanti di risposta di almeno 56px (64px di default). Eccezioni accettate: le parole dentro il testo della domanda sono bersagli in linea (eccezione in linea di WCAG 2.5.8), alte da 33 a 41px (m-26); nella griglia stretta della simulazione a 390px le caselle sono larghe circa 32px e alte 44px, ognuna con la sua area, senza sovrapposizioni (m-24). Il pulsante di uscita della barra di sessione è disegnato alto 32px con un'area di 44px (m-23). Il collegamento per saltare è alto almeno 44px (m-25). La domanda non è una tappa del tasto Tab, ma mostra l'anello di focus (2px `--focus`, 6px di distanza) quando il focus ci arriva dalla tastiera (m-22, D-83).
- **Tasti**: V e F (e N nel test iniziale) funzionano mentre il focus è dentro il gruppo delle risposte e, nel test iniziale, negli esercizi e nella simulazione, anche sul testo della domanda, dove va il focus a ogni nuova domanda (D-70). "Scorciatoie da tastiera" nelle Impostazioni li disattiva. I tasti sono elencati nell'Aiuto, non sui pulsanti. Non c'è un tasto Invio globale.
- L'esito è un'area `aria-live="polite"`, annunciata una volta per risposta; il focus passa a "Avanti" dopo la risposta. Nel test iniziale, il focus passa al titolo della nuova domanda.
- Il timer viene annunciato quando mancano 5 minuti e 1 minuto, non ogni secondo. A 5 minuti diventa `--giallo` con un'icona a forma di orologio.
- I pallini della simulazione hanno un nome ("Statement 12, answered") e si raggiungono con un solo Tab; tra un pallino e l'altro ci si sposta con i tasti freccia.
- Tutto funziona con la sola tastiera (Tab e Invio) e con zoom al 200%.
- **Figure**: portano un'etichetta neutra ("Figure" / "Figura") nella v1. Alle domande con figura non si può rispondere con il solo lettore di schermo; l'Aiuto lo dice. Figure descritte e lettura ad alta voce sono nel backlog dopo la v1 (D-12).
- L'impostazione della dimensione del testo scala tutti i token `--fs-*`.

## 12. Eliminato dalla vecchia app

Le schede del mazzo (Drill, Fix, Cards, Chapters, Add) · le etichette K/C/L/R/D · il pallino di stato e i messaggi di sincronizzazione · Revenge Round e la terminologia SIDA · la funzione per incollare immagini · i filtri degli esercizi · il titolo con la percentuale di probabilità di superare l'esame · l'interruttore del tema nell'intestazione (spostato nelle Impostazioni) · Oggi a due colonne con anello e pannello laterale · gli esami personali passati · il tour in finestra modale · il pulsante Salta nella configurazione.

## 13. Domande aperte: chiuse nel round 1

| OQ | Risposta | Decisione |
|---|---|---|
| OQ1 layout per telefono | Un unico layout fluido di ripiego sotto i 720px; utilizzabile, non rifinito | D-11 |
| OQ2 pausa nella simulazione | Nessuna pausa; il tempo scorre; "Leave the mock" | D-34 |
| OQ3 tasti | Solo dentro il gruppo delle risposte; si possono disattivare | D-35 |
| OQ4 "Non lo so" negli esercizi | No, solo nel test iniziale | D-06 |
| OQ5 tema | "Come il sistema" è il valore predefinito | D-38 |
| OQ6 testo alternativo | Etichetta neutra nella v1; figure descritte dopo la v1 | D-12 |
| OQ7 "Non lo so" nel titolo del Risultato | Contato come risposta data a caso (giusta una volta su due), e la schermata dice che all'esame una risposta lasciata in bianco conta come errore | D-06 |
| OQ8 test iniziale breve | No; il test da 60 domande si può interrompere da 25 risposte | D-03 |
| OQ9 termini per l'esito | "Superato / Non superato", con i termini d'esame una volta nel riepilogo | D-38 |
