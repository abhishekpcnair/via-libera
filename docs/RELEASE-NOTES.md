# Release notes

Newest first. Each tag's Release page links here. Italian lines follow each English list.

## v1.0.0

The first stable release. The app is the v1 release candidate v0.9.1 with no change to the screens, the plan or the
questions; what is new since v0.6.3 is listed under v0.9.0.

- **Web app**: https://abhishekpcnair.github.io/via-libera/. **Windows app**: the installer
  `ViaLibera-setup.exe` on this page, always the latest version. It is unsigned: in SmartScreen click "More info",
  then "Run anyway".
- If you have the Windows app 0.9.1 or older, it offers this version by itself (About, "Check for updates" to look
  now). Your answers stay as they are. This update from 0.9.1 to 1.0.0 is tested on a real install in the release run.
- Your progress stays on your device. In the web app, clearing the browser's site data deletes it: save a copy in
  Settings now and then.
- The README now gives both links, the SmartScreen steps, privacy and the sources in one place. The final report on
  how v1 was built and tested is in `docs/FINAL-REPORT.md`.

In italiano:

- La prima versione stabile. L'app è il candidato al rilascio v0.9.1, senza modifiche a schermate, piano o domande;
  le novità dalla v0.6.3 sono elencate sotto la v0.9.0.
- **App web**: https://abhishekpcnair.github.io/via-libera/. **App per Windows**: il programma di installazione
  `ViaLibera-setup.exe` in questa pagina, sempre l'ultima versione. Non è firmato: in SmartScreen clicca su
  «Ulteriori informazioni» e poi su «Esegui comunque».
- Se hai l'app per Windows 0.9.1 o precedente, ti propone da sola questa versione (Informazioni, «Cerca
  aggiornamenti» per cercarla subito). Le tue risposte restano come sono. L'aggiornamento dalla 0.9.1 alla 1.0.0 è
  provato su un'installazione vera durante il rilascio.
- I tuoi progressi restano sul dispositivo. Nell'app web, se cancelli i dati del sito del browser, li perdi: ogni
  tanto salva una copia nelle Impostazioni.
- Il README ora riunisce i due link, i passi per SmartScreen, la privacy e le fonti. Il rapporto finale su come è
  stata costruita e provata la v1 è in `docs/it/FINAL-REPORT.md`.

## v0.9.1

- The v1 release candidate, the same app as v0.9.0. v0.9.0 was not published: a check of the Windows app looked for a
  link by its old name. The check is fixed and a new test keeps those names in step with the app. What is new since
  v0.6.3 is listed under v0.9.0.

In italiano:

- Il candidato al rilascio della v1, la stessa app della v0.9.0. La v0.9.0 non è stata pubblicata: un controllo dell'app
  per Windows cercava un link con il suo vecchio nome. Il controllo è corretto e un nuovo test tiene quei nomi allineati
  all'app. Le novità dalla v0.6.3 sono elencate sotto la v0.9.0.

## v0.9.0

The release candidate for v1. It carries the work since v0.6.3 (waves 6 to 8) and the fixes from the v0.9 usability
round, the calibration re-check and the content re-audit.

**New since v0.6.3**

- **Stats**, a new sub-tab of Progress: "If the exam were today", your practice days, topics and rules, mistakes and
  reviews, mocks, and how today's plan was picked.
- Back from Setup and from the check's start card, without losing what you entered.
- The plan adds a rules step before the rules you keep missing, names rules in the debrief, and checks how many mocks
  count on one day. "Book the exam" also needs enough fresh statements.
- In a mock and in practice V, F and N answer while the focus is on the statement. A compact mock clock on short
  windows.
- One goal state for the whole day, with a cap on "Study N minutes".

**Goal advice you can trust**

- More careful goal figures in the first weeks: until you have studied on 20 days, a date has to fit with a bigger
  margin before it shows as on track. The hours on Result do not change.
- In your first days (under 5 study days) the goal card and the Result say the estimate is a first guess and give no
  advice: no "move your exam", no "study more minutes". No suggested date is ever more than 6 months away.
- Moving the exam date now asks first and can be undone.

**Clearer screens**

- Mocks offered by the plan are no longer called early; your first one is your starting point.
- Mistakes and Stats say how many due mistakes today's plan includes. Stats starts at your first day and says
  "Too few answers yet" for a topic until you have answered 20 of its statements.
- Clearer wording on the Result (errors on the 30-question exam scale), the mock debrief, the trap-word goal and Stats.
  Larger text can be chosen during setup. Help explains what to do after a failed exam.
- Rule names read properly: accents and spelling fixed, and in English each rule has an English name with the
  Italian one in brackets. Rules that only had a figure number show their topic.
- On a phone with large text the mock question is no longer cut into a small scrolling box: it shows whole and the
  page scrolls, with a smaller figure above it. Where a question still scrolls in its box, the cue under it opens the
  whole question.
- In Italian only the words that have an explanation are underlined after the answer.
- Practice on one topic shows the topic in the bar. The first question of a block and of a mock can be answered with
  V and F at once, and the keyboard focus on the question is visible. "Settings" is written next to the gear on a
  computer too. Small fixes to touch targets.
- A fix for the "same topic" card, which on a slow computer could end half behind "Next".
- Saving a copy, or restoring one, clears Today's "Save a copy" reminder.

**Content**

- Corrected explanations: the bend sign allows nothing and a continuous line is never crossed; the A licence; loads
  that stick out; delineators are complementary signs. "Salvagente" no longer reads as a traffic island, and
  "file parallele" is one term in English, "parallel lines of traffic". The Italian explanation on motor tricycles is
  corrected, and the study notes add that traffic officers can authorise parallel lines of traffic.

**If you restored a history from the old app**

- Your expected errors now count the answers from paper tests, and paper tests no longer count toward "Book the exam".

Nothing you have stored changes format; the plan is rebuilt on the day you update.

In italiano:

**Novità dalla v0.6.3**

- **Statistiche**, una nuova scheda di Progressi: «Se l'esame fosse oggi», i giorni di esercizio, argomenti e regole,
  errori e ripassi, simulazioni, e come è stato scelto il piano di oggi.
- «Indietro» dalla configurazione e dalla scheda d'inizio del test, senza perdere quello che hai inserito.
- Il piano aggiunge un passo sulle regole prima di quelle che continui a sbagliare, nomina le regole nel riepilogo e
  controlla quante simulazioni contano in un giorno. «Prenota l'esame» chiede anche abbastanza domande nuove.
- Nella simulazione e negli esercizi V, F e N rispondono mentre il focus è sulla domanda. Un orologio compatto nelle
  finestre basse.
- Un solo stato dell'obiettivo per tutto il giorno, con un limite a «Studia N minuti».

**Consigli sull'obiettivo affidabili**

- Stime dell'obiettivo più prudenti nelle prime settimane: finché non hai studiato in 20 giorni, una data deve
  rientrare con un margine più ampio per risultare in linea. Le ore nel Risultato non cambiano.
- Nei primi giorni (meno di 5 giorni di studio) la scheda dell'obiettivo e il Risultato dicono che la stima è una prima
  stima e non danno consigli: niente «sposta l'esame», niente «studia più minuti». Nessuna data suggerita è oltre 6 mesi.
- Spostare la data dell'esame ora chiede conferma e si può annullare.

**Schermate più chiare**

- Le simulazioni proposte dal piano non sono più dette "presto"; la prima è il tuo punto di partenza.
- Errori e Statistiche dicono quanti errori da ripassare include il piano di oggi. Le Statistiche cominciano dal tuo
  primo giorno e per un argomento dicono «Ancora poche risposte» finché non hai risposto a 20 sue domande.
- Testi più chiari su Risultato (errori sulla scala dell'esame da 30 domande), riepilogo della simulazione, obiettivo
  delle parole trappola e Statistiche. Il testo più grande si sceglie già all'inizio. L'Aiuto spiega cosa fare dopo un
  esame non superato.
- I nomi delle regole si leggono bene: accenti e ortografia corretti, e in inglese ogni regola ha un nome inglese con
  quello italiano tra parentesi. Le regole che avevano solo un numero di figura mostrano il loro argomento.
- Sul telefono con il testo grande la domanda della simulazione non è più chiusa in un piccolo riquadro da scorrere: si
  vede intera e scorre la pagina, con una figura più piccola sopra. Dove una domanda scorre ancora nel suo riquadro,
  l'avviso sotto apre la domanda intera.
- In italiano, dopo la risposta, sono sottolineate solo le parole che hanno una spiegazione.
- Gli esercizi su un argomento mostrano l'argomento nella barra. Alla prima domanda di un blocco e di una simulazione si
  può rispondere subito con V e F, e si vede quando la domanda ha il focus della tastiera. Anche sul computer accanto
  all'ingranaggio è scritto «Impostazioni». Piccole correzioni alle aree da toccare.
- Corretta la scheda «sullo stesso tema», che su un computer lento poteva finire per metà sotto «Avanti».
- Salvare una copia, o ripristinarla, toglie il promemoria «Salva una copia» di Oggi.

**Contenuti**

- Spiegazioni corrette: il segnale di curva non permette nulla e la striscia continua non si supera mai; la patente A;
  i carichi sporgenti; i delineatori sono segnali complementari. In inglese «salvagente» non si legge più come isola di
  traffico e «file parallele» è un solo termine, «parallel lines of traffic». È corretto il Perché italiano sui tricicli
  a motore, e le note di studio aggiungono che gli agenti del traffico possono autorizzare la marcia per file parallele.

**Se hai ripristinato uno storico dalla vecchia app**

- Gli errori attesi ora tengono conto delle risposte delle prove su carta, e le prove su carta non contano più per
  «Prenota l'esame».

Nulla di quello che hai salvato cambia formato; il piano si ricostruisce il giorno dell'aggiornamento.

## v0.6.3

- **First visit on a phone.** "Begin" no longer waits for the app to be saved for use without internet. Under it a bar
  shows how far saving has got ("120 of 458 files"), and a plain line says when it is slow, has stopped or has failed.
  Until then the figures load from the internet. Thanks to the learner who reported being stuck on "Preparo le figure…".
- Today says "Ready to use without internet." only when it is true. If saving failed, it says the app tries again the
  next time you open it.
- While the app starts, a short "caricamento… / loading…" line shows instead of a blank page.

In italiano:

- **Prima visita da telefono.** «Comincia» non aspetta più che l'app sia salvata per usarla anche senza internet. Sotto,
  una barra mostra a che punto è il salvataggio («120 file su 458») e una riga dice quando è lento, si è fermato o non è
  riuscito. Nel frattempo le figure si caricano da internet. Grazie a chi ci ha segnalato il blocco su «Preparo le figure…».
- Oggi dice «Ora funziona anche senza internet.» solo quando è vero. Se il salvataggio non è riuscito, dice che l'app
  riprova la prossima volta che la apri.
- Mentre l'app si avvia compare una breve riga «caricamento… / loading…» invece di una pagina bianca.

## v0.6.2

- No change to the app. A fix to the release checks: the check that the Windows app updates itself now runs (it was
  skipped on 0.6.1). If you have 0.6.0 or 0.6.1, the app offers "Update" within a day.

In italiano:

- Nessuna modifica all'app. Una correzione ai controlli di rilascio: ora parte la verifica che l'app per Windows si
  aggiorni da sola (sulla 0.6.1 era stata saltata). Se hai la 0.6.0 o la 0.6.1, l'app propone «Aggiorna» entro un giorno.

## v0.6.1

- No change to the app. This release exists to check, on GitHub's Windows runner, that the Windows app 0.6.0 updates
  itself to a new version and keeps every answer. If you have 0.6.0, it offers "Update" within a day, or at once from
  Settings, then About, then "Check for updates".

In italiano:

- Nessuna modifica all'app. Questo rilascio serve a verificare, sul runner Windows di GitHub, che l'app per Windows 0.6.0
  si aggiorni da sola a una nuova versione e tenga tutte le risposte. Se hai la 0.6.0, propone «Aggiorna» entro un giorno,
  oppure subito da Impostazioni, poi Informazioni, poi «Cerca aggiornamenti».

## v0.6.0 (Windows app)

- **Windows app.** Via Libera now also comes as a Windows app: the same app as the web version, in its own window, free.
  Download it from the stable link
  `https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe`, or in the web app:
  Settings, then Help, then "Get the Windows app".
  - It installs for your Windows account only. It needs no administrator rights.
  - The installer is not signed yet, so Edge and Windows SmartScreen warn. In SmartScreen choose "More info", then "Run
    anyway". Help shows both steps.
  - It updates itself: once a day it asks GitHub whether there is a new version, never during a check, a practice block or
    a mock. "Update" keeps every answer. Settings, then About, has "Check for updates".
  - The web app and the Windows app keep separate progress. To move it: "Save a copy" in one, "Restore from a copy" in the
    other.
  - What is tested and what is not: `docs/WINDOWS.md`.
- **"True, on the same rule".** After a wrong answer in practice, a true statement on the same rule (same figure, or a
  shared word) to read. When no statement is on the same rule there is no card. It never shows the answer to one of your
  open mistakes.

In italiano:

- **App per Windows.** Via Libera ora c'è anche come app per Windows: la stessa app della versione web, in una finestra sua,
  gratuita. Link fisso: `https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe`,
  oppure nell'app web: Impostazioni, poi Aiuto, poi «Scarica l'app per Windows».
  - Si installa solo per il tuo account di Windows, senza diritti di amministratore.
  - Il programma di installazione non è ancora firmato, quindi Edge e SmartScreen avvisano. In SmartScreen scegli
    «Ulteriori informazioni», poi «Esegui comunque».
  - Si aggiorna da sola: una volta al giorno chiede a GitHub se c'è una nuova versione, mai durante una sessione.
    L'aggiornamento tiene tutte le risposte. In Impostazioni, poi Informazioni, c'è «Cerca aggiornamenti».
  - L'app web e l'app per Windows tengono progressi separati: «Salva una copia» in una, «Ripristina da una copia» nell'altra.
- **«Vera, sulla stessa regola».** Dopo una risposta sbagliata negli esercizi, un'affermazione vera sulla stessa regola da
  leggere. Se nessuna è sulla stessa regola, la scheda non compare. Non mostra mai la risposta a un tuo errore aperto.
