# Release notes

Newest first. Each tag's Release page links here. Italian lines follow each English list.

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
