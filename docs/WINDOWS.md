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
- Window: 1100 by 680 to start, never smaller than 1024 by 640. Tested: the window size at start.
- One app at a time: opening it again brings the open window to the front. Tested: a second launch leaves one process and the
  window title "Via Libera".

## WebView2

The app shows its pages with Microsoft Edge WebView2, which Windows 10 and 11 normally already have. If it is missing, the
installer downloads a small Microsoft component once. It needs internet for that.

- Tested: the installer contains the WebView2 bootstrapper step (`MicrosoftEdgeWebview2Setup`).
- **Not tested**: the download itself. The test machine already has WebView2. This is a known risk.

## Where your progress lives

- In `%LOCALAPPDATA%\it.vialibera.app`, on this Windows account only. Nothing is sent anywhere.
  Tested: the folder is there after a silent uninstall (see below).
- The app's address inside the window is `http://tauri.localhost`, fixed from 0.6.0 so the progress stays readable after
  every update. Tested: the page origin.
- Works without internet. Tested: a practice block with all outbound traffic of the app blocked by the firewall.
- The app only talks to its own pages. Tested: the request log of the whole smoke run holds only `http://tauri.localhost` and
  the app's internal channel.

## The web app and the Windows app keep separate progress

The browser and the Windows app each keep their own progress. To move it: in the one you used so far, Settings, then
"Save a copy". In the other one, Settings, then "Restore from a copy" (on a new install: "I have a saved copy").
Tested: in the Windows app, Save a copy, Delete all progress, then restore the copy, through the Windows Save and Open
dialogs; the answer count and Today's plan are the same before and after.

## Updates

- The app asks GitHub once a day, at launch, whether there is a new version. It sends no study data. It never checks or
  installs during the check, a practice block or a mock. Tested in `src/platform/updater.test.ts` (Tauri plugin
  mocked): one check at launch and none again that day, none during a session and one when it ends, the store closed
  before the install. Not tested on Windows: that the request carries no study data (the Rust plugin sends only the
  version and the platform).
- When an update is ready, Today shows "A new version is ready." with "Update" and "Not now" ("Not now" for 7 days).
  Tested: `src/platform/UpdateNotice.test.tsx` and `tests/e2e/windows-app.spec.ts` (the app in a browser over a stand-in
  Tauri bridge).
- In the app, Settings, then About, has "Check for updates". Tested: the same two files for every line it can show, and
  `windows-smoke` step W3.3 on the runner.
- An update keeps every answer. Tested: `update-rehearsal` (on `-rc` tags, and on every tag while no release of its
  minor is published, D-59) installs a build, gives it 50 answers, then updates it through About from a local server;
  `update-proof` (on the first tag after the first published release of a minor, D-59) does the same from the published
  previous version to the new one through GitHub. Both check the new version in About, in the uninstall entry and in the
  exe, the same 50 answers and the same Progress page, and still nothing in `HKLM` or `Program Files`.
- A damaged or forged update is refused and nothing changes. Tested: an update with the wrong signature ends in "The update
  did not finish", with the old version and the 50 answers unchanged; a file with one changed byte fails the signature check.
- Offline, the check fails without a message. Tested: no notice and no error with outbound traffic blocked.

## Uninstall

Windows Settings, then Apps, then "Via Libera", then Uninstall.

- A silent uninstall (`uninstall.exe /S`) removes the app and keeps your progress, so a reinstall finds it again.
  Tested: the uninstall entry and the exe are gone, `%LOCALAPPDATA%\it.vialibera.app` is still there.
- The normal uninstall window may offer to delete the app data too. Not tested.
- To delete your progress yourself: in the app, Settings, then "Delete all progress", before you uninstall.

## Known risks

- The installer is unsigned, so Edge and SmartScreen warn (above).
- The WebView2 download path is not tested.
- The real update proof runs after the new version is already the latest. The rehearsal on the x.y.0 tag runs the same path
  first, before anything is published.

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
- Se manca WebView2 (un componente Microsoft che di solito Windows ha già), il programma lo scarica una volta. Serve internet.
  Questo download non è provato.

### Dove restano i tuoi progressi

- In `%LOCALAPPDATA%\it.vialibera.app`, solo su questo account di Windows. Non viene inviato nulla.
- Funziona senza internet.
- L'app web e l'app per Windows tengono progressi separati. Per spostarli: in quella usata finora, Impostazioni, poi "Salva
  una copia". Nell'altra, Impostazioni, poi "Ripristina da una copia" (su una nuova installazione: "Ho una copia salvata").

### Aggiornamenti

- Una volta al giorno, all'avvio, l'app chiede a GitHub se c'è una nuova versione. Non invia dati di studio. Non controlla e non
  installa mai durante il test iniziale, un blocco di esercizi o una simulazione.
- Quando un aggiornamento è pronto, Oggi mostra "È pronta una nuova versione." con "Aggiorna" e "Non ora".
- In Impostazioni, poi Informazioni, c'è "Cerca aggiornamenti".
- Un aggiornamento tiene tutte le risposte. Un aggiornamento danneggiato o falso viene rifiutato e non cambia nulla.

### Disinstallare

Impostazioni di Windows, poi App, poi "Via Libera", poi Disinstalla. Una disinstallazione silenziosa tiene i progressi. Per
cancellarli: nell'app, Impostazioni, poi "Cancella tutti i progressi", prima di disinstallare.

### Rischi noti

- Il programma di installazione non è firmato, quindi Edge e SmartScreen avvisano.
- Il download di WebView2 non è provato.
- La prova reale dell'aggiornamento avviene quando la nuova versione è già l'ultima. La prova generale sul tag x.y.0 percorre
  la stessa strada prima, senza pubblicare nulla.
