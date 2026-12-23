# Via Libera on Windows

The Windows app is the same app as the web version, in its own window. It is free. It is built and tested by the
release workflow (`release.yml`) on every tag from v0.6.0. This page says what the app does on Windows and how each claim is
tested. "Tested" names the step in `release.yml` (jobs `windows-smoke`, `update-rehearsal`, `update-proof`). "Not tested"
means no job checks it.

Italian version below: [In italiano](#in-italiano).

## Download

- Stable link (always the latest version):
  `https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe`.
  Tested: `publish` checks that the link returns the file with the installer's exact size, after each release.
- The same file, with the version in its name, is on each Release page (`Via.Libera_<version>_x64-setup.exe`).
  Tested: `publish` checks that `ViaLibera-setup.exe` is byte-equal to it (SHA-256 in the job summary).
- In the web app: Settings, then Help, then "Get the Windows app".

## The two download warnings

The installer is not signed yet (code signing comes after v1). So you see two warnings. Both are expected.

1. **Edge download warning.** Edge may say the file "isn't commonly downloaded". Open the downloads list, choose the file's
   "..." menu, then "Keep", then "Keep anyway".
2. **SmartScreen** ("Windows protected your PC"). Choose "More info", then "Run anyway".

Not tested: the warnings themselves, which depend on the browser and on Windows. Help in the web app shows the same steps.

## Install

- Per user. It needs no administrator rights and shows no admin prompt.
  Tested: the installer's manifest asks for `asInvoker` (read with `mt.exe`); `setup.exe /S` exits 0; the uninstall entry is
  under `HKCU`; nothing new appears under `Program Files`, `Program Files (x86)` or the `HKLM` uninstall keys.
- The app goes to `%LOCALAPPDATA%\Via Libera`. Tested: the exe is there with the release's version.
- The installer is under 15 MB. Tested.
- Window: 1100 by 680 to start, never smaller than 1024 by 640. Tested: `src/platform/tauri-conf.test.ts` checks these four
  sizes in the app's configuration; `windows-smoke` step W2.4 checks that the window is at least 1024 by 640 at start. **Not
  tested**: the exact 1100 by 680 on the runner's screen.
- One app at a time: opening it again brings the open window to the front. Tested: a second launch leaves one process and
  the window title "Via Libera". **Not tested**: that the open window comes to the front.

## WebView2

The app shows its pages with Microsoft Edge WebView2, which Windows 10 and 11 normally already have. If it is missing, the
installer downloads a small Microsoft component once. It needs internet for that.

- Tested: the installer contains the WebView2 bootstrapper step (`MicrosoftEdgeWebview2Setup`).
- **Not tested**: the download itself. The test machine already has WebView2. This is a known risk.

## Where your progress lives

- In `%LOCALAPPDATA%\it.vialibera.app`, on this Windows account only. No study data is sent anywhere.
  Tested: the folder is there after a silent uninstall (see below).
- The app's address inside the window is `http://tauri.localhost`, fixed from 0.6.0 so the progress stays readable after
  every update. Tested: the page origin.
- Works without internet. Tested: a practice block with the app's own update check blocked by the firewall, and no request
  outside the app in the request log.
- The app only talks to its own pages. Tested: the request log of the smoke steps holds only `http://tauri.localhost` and the
  app's internal channel. Each step loads the app again once the log is on, so every start's loading (page, scripts, fonts,
  content, figures) is in it. Not in it: what the app requests between two steps.

## The web app and the Windows app keep separate progress

The browser and the Windows app each keep their own progress. To move it: in the one you used so far, Settings, then
"Save a copy". In the other one, Settings, then "Restore from a copy" (on a new install: "I have a saved copy").
Tested: in the Windows app, Save a copy, Delete all progress, then restore the copy, through the Windows Save and Open
dialogs; the answer count and Today's plan are the same before and after. The step runs 5 times on each tag and its
summary gives the pass count. 2 failures in 5 fail the tag (the D-08 fallback rule); 1 failure is a warning and a defect,
and the reinstall check below carries the data part (D-61).

## Updates

- The app asks GitHub once a day whether there is a new version: at launch, or when a new day starts while it is open. It sends no study data. It never checks or
  installs during the check, a practice block or a mock. Tested in `src/platform/updater.test.ts` (Tauri plugin
  mocked): one check at launch and none again that day, none during a session and one when it ends, the store closed
  before the install. Not tested on Windows: that the request carries no study data (the Rust plugin sends only the
  version and the platform).
- When an update is ready, Today shows "A new version is ready." with "Update" and "Not now" ("Not now" for 7 days).
  Tested: `src/platform/UpdateNotice.test.tsx` and `tests/e2e/windows-app.spec.ts` (the app in a browser over a stand-in
  Tauri bridge).
- In the app, Settings, then About, has "Check for updates". Tested: the same two files for every line it can show, and
  `windows-smoke` step W3.3 on the runner against the real endpoint. Before the first published release carries
  `latest.json` (the rc and v0.6.0) that endpoint answers 404, so W3.3 can only see "Could not check"; from v0.6.1 it needs
  "You have the latest version.".
- After "The update did not finish", "Update" asks GitHub again before it downloads, so a retry never reuses the failed file.
  Tested: `src/platform/updater.test.ts` (a bad signature, then the right one, "Update" twice) and
  `tests/e2e/windows-app.spec.ts` (the same in the browser, and again after a restart).
- An update keeps every answer. Tested: `update-rehearsal` (on `-rc` tags, and on every tag while no release of its
  minor is published, D-59) installs a build, gives it 50 answers, then updates it through About from a local server;
  `update-proof` (on the first tag after the first published release of a minor, D-59) does the same from the published
  previous version to the new one through GitHub. Both check the new version in About, in the uninstall entry and in the
  exe, the same 50 answers and the same Progress page, and still nothing in `HKLM` or `Program Files`.
- A damaged or forged update is refused and nothing changes. Tested: an update with the wrong signature ends in "The update
  did not finish", with the old version and the 50 answers unchanged; a file with one changed byte fails the signature check.
- Offline, the check fails without a message. Tested (`windows-smoke` W2.6): with the app's outbound traffic blocked and the
  day of the last check cleared, the launch check runs (its day is stored again), About then says "Could not check. Are you
  online?", and Today shows no notice and no error.

## Uninstall

Windows Settings, then Apps, then "Via Libera", then Uninstall.

- A silent uninstall (`uninstall.exe /S`) removes the app and keeps your progress, so a reinstall finds it again.
  Tested: the uninstall entry and the exe are gone, `%LOCALAPPDATA%\it.vialibera.app` is still there; after the same
  installer runs again, the answer count and Today's plan are the ones from before the uninstall (D-08, D-61).
- The normal uninstall window may offer to delete the app data too. Not tested.
- To delete your progress yourself: in the app, Settings, then "Delete all progress", before you uninstall.

## Known risks

- The installer is unsigned, so Edge and SmartScreen warn (above).
- The WebView2 download path is not tested.
- The real update proof runs after the new version is already the latest. The rehearsal on the x.y.0 tag runs the same path
  first, before anything is published.
- Until a published release carries `latest.json`, the real endpoint cannot be tested: a bad public key, a TLS error or a
  broken redirect would look the same as "Could not check" in W3.3. The rehearsal covers signature checks and install over a
  local endpoint; the HTTPS path through GitHub is first used by `update-proof`, after v0.6.1 is public.

---

## In italiano

L'app per Windows è la stessa app della versione web, in una finestra sua. È gratuita. Il workflow di rilascio la costruisce e
la prova a ogni tag dalla v0.6.0. Le prove sono le stesse della parte inglese qui sopra.

### Scaricare

- Link fisso (sempre l'ultima versione):
  `https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe`.
- Nell'app web: Impostazioni, poi Aiuto, poi "Scarica l'app per Windows".

### I due avvisi

Il programma di installazione non è ancora firmato, quindi compaiono due avvisi. Sono previsti.

1. **Avviso di Edge sul download.** Apri l'elenco dei download, scegli il menu "..." del file, poi "Mantieni", poi
   "Mantieni comunque".
2. **SmartScreen** ("Windows ha protetto il PC"). Scegli "Ulteriori informazioni", poi "Esegui comunque".

### Installare

- Per il solo utente. Non servono diritti di amministratore.
- L'app va in `%LOCALAPPDATA%\Via Libera`.
- Finestra: 1100 per 680 all'avvio, mai più piccola di 1024 per 640. Provato: le quattro misure nella configurazione
  dell'app, e che all'avvio la finestra sia almeno 1024 per 640. **Non provato**: la misura esatta di 1100 per 680.
- Una sola app alla volta: se la riapri, compare la finestra già aperta. Provato: un secondo avvio lascia un solo processo.
  **Non provato**: che la finestra aperta venga in primo piano.
- Se manca WebView2 (un componente Microsoft che di solito Windows ha già), il programma lo scarica una volta. Serve internet.
  Questo download non è provato.

### Dove restano i tuoi progressi

- In `%LOCALAPPDATA%\it.vialibera.app`, solo su questo account di Windows. Nessun dato di studio viene inviato.
- Funziona senza internet. Provato: un blocco di esercizi con il controllo aggiornamenti dell'app bloccato dal firewall, e
  nessuna richiesta fuori dall'app nel registro.
- L'app parla solo con le sue pagine. Provato: il registro delle richieste dei passi della prova contiene solo
  `http://tauri.localhost` e il canale interno dell'app. Ogni passo ricarica l'app dopo aver acceso il registro, quindi ogni
  avvio è registrato per intero. Non registrato: quello che l'app chiede tra due passi.
- L'app web e l'app per Windows tengono progressi separati. Per spostarli: in quella usata finora, Impostazioni, poi "Salva
  una copia". Nell'altra, Impostazioni, poi "Ripristina da una copia" (su una nuova installazione: "Ho una copia salvata").

### Aggiornamenti

- Una volta al giorno l'app chiede a GitHub se c'è una nuova versione: all'avvio, oppure quando inizia un nuovo giorno mentre è
  aperta. Non invia dati di studio. Non controlla e non
  installa mai durante il test iniziale, un blocco di esercizi o una simulazione.
- Quando un aggiornamento è pronto, Oggi mostra "È pronta una nuova versione." con "Aggiorna" e "Non ora".
- In Impostazioni, poi Informazioni, c'è "Cerca aggiornamenti". Prima che una versione pubblicata abbia `latest.json` (la rc
  e la v0.6.0) la prova sul runner può vedere solo "Controllo non riuscito"; dalla v0.6.1 deve vedere "Hai già l'ultima
  versione.".
- Dopo "L'aggiornamento non è riuscito", "Aggiorna" chiede di nuovo a GitHub prima di scaricare: un nuovo tentativo non
  riusa mai il file fallito.
- Un aggiornamento tiene tutte le risposte. Un aggiornamento danneggiato o falso viene rifiutato e non cambia nulla.
- Senza internet il controllo fallisce senza messaggi. Provato: con il traffico in uscita dell'app bloccato e il giorno
  dell'ultimo controllo cancellato, il controllo all'avvio parte (il giorno viene salvato di nuovo), Informazioni dice
  "Controllo non riuscito. Sei connesso a internet?" e Oggi non mostra né avvisi né errori.

### Disinstallare

Impostazioni di Windows, poi App, poi "Via Libera", poi Disinstalla. Una disinstallazione silenziosa tiene i progressi.
Provato: dopo una nuova installazione con lo stesso installer, numero di risposte e piano di Oggi sono quelli di prima (D-08,
D-61). Per
cancellarli: nell'app, Impostazioni, poi "Cancella tutti i progressi", prima di disinstallare.

### Rischi noti

- Il programma di installazione non è firmato, quindi Edge e SmartScreen avvisano.
- Il download di WebView2 non è provato.
- La prova reale dell'aggiornamento avviene quando la nuova versione è già l'ultima. La prova generale sul tag x.y.0 percorre
  la stessa strada prima, senza pubblicare nulla.
- Finché nessuna versione pubblicata ha `latest.json`, l'indirizzo reale degli aggiornamenti non si può provare: una chiave
  pubblica sbagliata, un errore TLS o un reindirizzamento rotto sembrerebbero "Controllo non riuscito". La strada HTTPS
  attraverso GitHub è usata la prima volta da `update-proof`, dopo la pubblicazione della v0.6.1.
