[English](../TECH-DESIGN-FE.md) · **Italiano**

# Progetto tecnico: front end

Responsabile: ingegnere front-end. Copre `src/ui`, `src/i18n`, la PWA e la shell Tauri.
Il motore (`src/model`) e lo store (`src/store`) sono descritti nel progetto back-end; questo file dice solo come li usa l'interfaccia. Le decisioni citate come D-nn sono in `DECISIONS.md`.

## 1. Da dove partiamo
`patente-web.html` è già React 18. Usa gli hook e un wrapper `h('div.card.ok', props, …kids)` attorno a `createElement`, circa 45 componenti in un solo script, circa 1.000 righe di CSS globale con nomi di classe brevi, un unico `App` che tiene `view` in `useState`, e `localStorage` più un server per i dati.

## 2. Decisioni in breve
| Tema | Decisione |
|---|---|
| Markup | TSX. `h()` viene eliminato. |
| Routing | Router hash nostro, circa 40 righe. Nessuna libreria di routing. |
| Stato | `useSyncExternalStore` sullo snapshot del motore; `useReducer` per una sessione in corso. Nessuna libreria di stato. |
| i18n | `t()` tipizzata nostra; ESLint segnala il testo letterale nel TSX. |
| CSS | `tokens.css` + `base.css` globali, CSS Modules per ogni schermata e componente. |
| PWA | `vite-plugin-pwa`, `generateSW`, precache di tutto, aggiornamento su richiesta. |
| Desktop | Tauri 2, stessa build, nessun service worker, un piccolo adattatore di piattaforma. |
| Bundle | Un solo bundle. Niente `React.lazy` (solo il grafico di Progressi, se risulta pesante). |

## 3. Struttura delle cartelle
```
src/
  main.tsx            mount, load prefs, take the window lock, register the service worker (web only)
  app/                App.tsx, router.ts, AppShell (nav, gear), providers.tsx, ErrorBoundary
  ui/
    screens/          Welcome Setup Check Result Today Practice Session Debrief Mistakes
                      Progress Revision Settings About   (one folder each: X.tsx, X.module.css)
    session/          Answers Verdict MockRail MockConfirm SessionBar useSession.ts
    shared/           Button Notice EmptyState Skeleton Segmented Stepper Dialog Fig Lightbox
                      Statement MarkedText WhyLine NoteFold Road MockChart TopicBar Hint
    hooks/            useEngine useView usePrefs useLiveRegion useReducedMotion useFocusOnRoute
    dev/              Gallery (dev builds only)
  i18n/               index.ts (t, useT, setLang) it.json en.json
  platform/           index.ts  web.ts  tauri.ts   (save file, open link, update check, persist)
  styles/             tokens.css base.css fonts.css
```
- `Words` è una sezione dentro `Mistakes`; `Verdict` sta sotto `session/`.
- Regola: `ui/` importa `model/` e `store/` solo attraverso `hooks/`. `model/` non importa mai React. Lo fa rispettare la regola ESLint `no-restricted-imports`.

## 4. Routing
- Route hash, così GitHub Pages (servito sotto `/via-libera/`) e Tauri funzionano entrambi senza riscritture lato server, e il tasto Indietro funziona.
- Route: `#/welcome #/setup #/check #/result #/today #/practice #/mistakes #/mistakes/words #/progress #/settings #/about #/session #/revision/:chapter`, più `#/dev/gallery` nelle build di sviluppo.
- `router.ts` esporta `useRoute()` (analizza `location.hash`, ascolta `hashchange`) e `go(path)`. Un hash sconosciuto porta a `#/today`.
- Controlli di accesso in `App.tsx` (D-03):
  - nessuna lingua scelta → `welcome`;
  - `checkState = none` e configurazione non completata → `setup`, poi `check` (il test iniziale);
  - `checkState = partial` o `done` → l'app è aperta; finché il test iniziale è incompleto, il primo passo di Oggi è "Finisci il test iniziale";
  - un ripristino dalla schermata di benvenuto salta la configurazione e va a `today`;
  - il blocco è già in mano a un'altra finestra → un solo messaggio: "Via Libera è già aperta in un'altra finestra."
- Una sessione è stato, non un URL. Se si ricarica la pagina, viene ripristinata dallo store. **Indietro** riporta a Oggi; la sessione è salvata e Oggi mostra "Continua" (per una simulazione d'esame, con il tempo rimasto). Nessun trucco con la cronologia, nessuna finestra di dialogo su Indietro.

## 5. Stato
Tre tipi, tenuti separati (contratto in TECH-DESIGN-BE sezione 5, D-21):
1. **Snapshot del motore**: `useEngine()` avvolge `engine.subscribe` e `engine.getState` con `useSyncExternalStore`. Lo snapshot è immutabile e già in memoria, quindi le letture sono sincrone. Le scritture passano da `engine.answer(ev)` e dalle altre funzioni dello store, mai direttamente dai componenti.
2. **Viste**: `useView(resultView | todayView | debriefNext | mistakesView | progressView)` legge i selettori in `src/model/view.ts`, memorizzati in base alla versione dello snapshot. L'interfaccia non chiama mai `replay` o `buildPlan`. Il piano del giorno è salvato dal motore e non cambia mentre chi studia lo guarda. Nessun Web Worker.
3. **Stato della schermata**: `useState`/`useReducer` nel componente. La sessione usa `useSession` (un reducer: `answer`, `next`, `pause`, `leave`, `handIn`, `tick`). L'esito viene mostrato subito, a partire dalla riga della banca dati; la scrittura arriva dopo. Un errore dello store mostra la scheda di errore.

**Timer della simulazione** (D-34): la sessione salva `startedAt` e `deadline`; ciò che si vede è `deadline − Date.now()`, quindi il rallentamento dei timer nelle schede del browser in secondo piano non conta. Non c'è pausa. Al ripristino: prima della scadenza la simulazione riprende; dopo la scadenza, è segnata come abbandonata e viene mostrato un avviso. Se il tempo scade con la simulazione aperta, la scheda d'esame viene consegnata in automatico.

Provider di contesto: `Bank` (contenuti caricati), `Prefs`, `Lang`. Nient'altro è globale.
Tema, dimensione del testo e lingua sono copiati anche in `localStorage`, e un piccolo script in `index.html` li applica prima del primo rendering (nessuno sfarfallio). Il tema predefinito è "Come il sistema".

## 6. i18n
- `en.json` è l'origine del tipo delle chiavi: `type Key = keyof typeof en`. Una chiave mancante o scritta male fa fallire `tsc`.
- `t(key, params?)`: segnaposto `{name}`; plurali come `key_one` / `key_other` scelti da `Intl.PluralRules`; date e numeri tramite `Intl` con la lingua dell'interfaccia.
- `useT()` aggiorna la schermata al cambio di lingua; non serve ricaricare la pagina. `<html lang>` segue la lingua dell'interfaccia; ogni domanda ha `lang="it"`.
- Il testo formattato usa `<T k="…" parts={{b: <strong/>}}/>`. Nessuna stringa HTML nelle traduzioni.
- Le chiavi prendono il nome dalla schermata: `today.next`, `mock.handIn`. Ogni codice motivo del motore ha una chiave `reason.<code>`; un controllo Vitest verifica che IT ed EN esistano per ogni codice.
- I pacchetti di contenuti (`content/lang/<code>/`) sono dati, caricati da `Bank`, e non fanno parte di `t()`. I nomi dei capitoli in EN vengono da `lang/en/topics.json`.
- VERO e FALSO sono chiavi con lo stesso valore italiano in entrambi i file (è la dicitura dell'esame). "Non lo so" segue la lingua dell'interfaccia ("I don't know"), D-06.

**Regola di lint per le stringhe scritte nel codice** (un avviso dalla v0.1, un errore dalla v0.4)
- `react/jsx-no-literals` (`noStrings: true`, `ignoreProps: false`) su `src/ui/**` e `src/app/**`, con una breve lista di eccezioni per punteggiatura e cifre.
- `no-restricted-syntax` per le stringhe letterali in `aria-label`, `title`, `placeholder`, `alt`.
- `tools/check-i18n.mjs` in CI: `it.json` e `en.json` hanno le stesse chiavi e gli stessi segnaposto, e nessuna chiave inutilizzata.

## 7. Passaggio da `h()` a TSX
Decisione: **TSX**. Motivi: props tipizzate, supporto del lint per i18n e accessibilità, ed è ciò che qualsiasi collaboratore si aspetta.

Perimetro della v0.1 (D-36): il modello, lo store e solo le schermate che servono a US-01 fino a US-03: **Oggi, Sessione (esercizi e simulazione d'esame), Riepilogo, Impostazioni essenziali con backup**. Errori, Parole e Progressi vengono costruiti una volta sola, secondo specifica, nella v0.3.
1. Estrarre quei componenti dallo script lungo i confini `function X(…)` esistenti. Mantenere i nomi.
2. Convertire a mano `h('tag.a.b', props, kids)` in TSX. Nessun codemod.
3. Aggiungere i tipi delle props. Le props `B` (banca dati) e `m` (modello) diventano hook.
4. Sostituire le chiamate `localStorage`/`fetch('/api/…')` con funzioni dello store.
5. Da non portare: Drill, Fix, Cards, Chapters, Add, StatusDot, la coda di uscita (outbox), il testo SIDA, la funzione per incollare immagini.
6. Dividere `Session` (250 righe) in `useSession` più parti di vista.
7. `dangerouslySetInnerHTML` (note) va eliminato: le note vengono costruite come albero di nodi sicuro al momento della build dei contenuti.

Nella v0.1 queste schermate mantengono il vecchio aspetto; il testo viene estratto in `t()` durante la conversione, così nella v0.4 resta solo da tradurre.

## 8. CSS
Decisione: **un `tokens.css`, un piccolo `base.css` e CSS Modules per ogni schermata e componente condiviso.** Niente Tailwind, niente CSS-in-JS.
- `tokens.css`: le attuali proprietà personalizzate (colori, spaziature, raggi, scala tipografica con `--fz`, animazioni) per tema chiaro e scuro. I componenti usano solo token; stylelint vieta colori grezzi e dimensioni dei caratteri in px fuori da `tokens.css`. Un controllo Vitest lo legge e verifica le coppie di contrasto.
- `base.css`: reset, body, anello di focus, `.sr-only`, blocco per il movimento ridotto.
- La v0.1 importa le vecchie regole per le schermate portate come `legacy.css`. La v0.3 le riscrive in moduli ed elimina `legacy.css` alla fine della v0.3.
- Layout: una colonna da 720px; testo della domanda a 29px, o 24px quando la finestra è alta 700px o meno (il caso normale nella finestra desktop). **Un solo breakpoint, 720px**: sotto, una colonna singola fluida con margini di 16px, la figura sopra la domanda e le schede di navigazione che vanno a capo su una seconda riga (D-11). Le barre fisse si applicano solo quando la viewport è alta almeno 560px.
- Font: Archivo e Source Serif 4 come quattro file `woff2` statici (400 e 600 di ciascuno), sottoinsieme latino, ospitati da noi, `font-display: swap`, font dell'interfaccia precaricato. Il vecchio peso 500 diventa 400 o 600.

## 9. PWA
- `vite-plugin-pwa`, `generateSW`. `base: '/via-libera/'`, `scope` e `start_url` del manifest uguali, `display: standalone`, icone 192/512 più maskable. L'indirizzo e il percorso di base sono congelati dal primo tag pubblicato (D-25).
- I contenuti vengono scaricati, non inclusi nel bundle: un passo della build Vite copia la cartella `content/` versionata in `dist/content/` con nomi con hash (la banca dati sorgente non serve). La precache copre l'app, i font, i JSON dei contenuti e le 413 figure: circa 6 MB. `maximumFileSizeToCacheInBytes` portato a 3 MB.
- Nessuna regola di caching a runtime: non ci sono altre richieste. `navigateFallback` è `index.html`.
- **Primo caricamento** (D-31, D-65): il pulsante "Comincia" del test iniziale è attivo subito; le figure si caricano dalla rete finché il service worker non subentra. `src/platform/offline.ts` segue la prima installazione (main.tsx registra tramite `startOffline`) e riporta `saving` (file in Cache Storage rispetto al manifest di sw.js, il numero non scende mai, `stalled` dopo 30 s senza file nuovi e tolto dopo altri due, una lettura di Cache Storage alla volta), `ready`, `failed` (il worker è diventato inutile) o `none` (nessun worker). L'introduzione del test iniziale lo mostra come barra di avanzamento (`OfflineProgress`); Oggi mostra una sola riga di stato discreta finché non si conclude, "Pronta per l'uso senza internet" una volta quando è pronta, e una riga "riproviamo" quando non è riuscita. Il test iniziale tiene ferme le risposte finché una figura dalla rete non è caricata o fallita (al massimo 8 s). Se un'immagine non si carica lo stesso nel test iniziale o negli esercizi, l'interfaccia chiede al motore una domanda sostitutiva e non scrive alcun evento; in una simulazione d'esame resta il segnaposto.
- Aggiornamenti: `registerType: 'prompt'`. "Nuova versione pronta, Aggiorna" compare nello spazio avvisi di Oggi; mai durante una sessione o una simulazione.
- `navigator.storage.persist()` viene richiesto una volta quando viene mostrato il Risultato, e di nuovo dopo l'installazione; la risposta viene salvata (D-25).
- Installazione: una nostra scheda "Installa l'app" nello spazio avvisi di Oggi (da `beforeinstallprompt`), solo dopo 3 giorni di studio; "Non ora" la chiude per sempre. C'è anche una voce nell'Aiuto.
- **Spazio avvisi di Oggi** (D-29): un `Notice` alla volta, con priorità avviso sull'obiettivo, aggiornamento, backup, installazione; nessuno il primo giorno o mentre i suggerimenti sono aperti.

## 10. Shell Tauri 2
- `src-tauri/tauri.conf.json`: `frontendDist: ../dist`; finestra **1100×680**, limitata all'area di lavoro, dimensione e posizione ricordate (plugin `window-state`); `minWidth` 1024, `minHeight` 640; centrata, ridimensionabile; nessun menu.
- Stessa build web con `VITE_TARGET=tauri`: `base: './'`, service worker disattivato (i file sono già locali).
- I dati stanno nell'IndexedDB di WebView2 sotto l'origine dell'app. **L'origine (`http://tauri.localhost`) e l'identificatore del bundle sono congelati dalla 0.6.0**; cambiarne uno nasconderebbe i progressi degli utenti. Registrato come regola di rilascio.
- Plugin e capability, nient'altro: `updater`, `process` (riavvio), `dialog` + `fs` (salvataggio/apertura del backup, limitati al file scelto), `opener` (link GitHub), `single-instance`, `window-state`.
- `platform/` nasconde la differenza: `saveBackup`, `openBackup`, `openExternal`, `checkForUpdate`, `requestPersist`. La versione web usa un download tramite Blob e `<input type=file>`. Il nome del file di backup contiene la data.
- Updater: chiave pubblica nella configurazione; l'endpoint è `latest.json` su GitHub Releases (sovrascrivibile in fase di build per la prova di aggiornamento). Controllo all'avvio e una volta al giorno; stesso avviso della PWA; installazione al clic, poi riavvio. Mai durante una sessione. Un controllo offline fallisce in silenzio.
- CSP: `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'`. L'updater gira in Rust e non richiede voci nella CSP. Nessuno script remoto.
- Bundle: NSIS, `installMode: currentUser`, WebView2 `downloadBootstrapper` (serve una connessione una volta su un PC senza WebView2; la guida all'installazione lo dice).
- Web e Windows tengono dati separati. La schermata di benvenuto ha "Ho una copia salvata"; l'Aiuto spiega come trasferire i progressi.

## 11. Prestazioni
**Le soglie vincolanti sono la tabella della sezione 5 del PRD, sulla macchina di riferimento del PRD** (2 core, 4 GB, 1366×768). I numeri qui sotto sono obiettivi più stretti del team, riportati ma non vincolanti.

| Voce | Obiettivo del team | Soglia PRD |
|---|---|---|
| JS iniziale (gzip) | ≤ 170 KB | ≤ 300 KB |
| CSS (gzip) | ≤ 25 KB | nessuna |
| Font | ≤ 220 KB | nessuna |
| Precache totale | ≤ 7 MB | ≤ 8 MB |
| Installer | ≤ 15 MB | ≤ 15 MB |
| Prima schermata, visita successiva | ≤ 1,0 s | 3 s per diventare interattiva |
| Dal clic sulla risposta all'esito | ≤ 100 ms | ≤ 100 ms |

- Le dimensioni sono controllate in CI (PR e main) con un piccolo script su `dist/`. I tempi sono misurati in locale con rallentamento CPU 4×, mediana di 5 esecuzioni, e sono vincolanti solo per RC e v1.0.
- Le figure hanno `width`/`height`; la figura della domanda successiva viene precaricata.
- Gli elenchi oltre 200 righe (Errori) sono paginati, non virtualizzati.

## 12. Accessibilità
- Prima di tutto elementi semantici: `<button>`, `<nav>`, `<main>`, `<dialog>` nativo per Pausa, conferme e Lightbox (focus bloccato all'interno ed Esc già inclusi).
- Cambio di route: il focus passa all'`<h1>` della schermata (`tabIndex=-1`) e `document.title` si aggiorna.
- Risposte: un gruppo di veri pulsanti, alti almeno 56px. Quello scelto riceve `aria-pressed`, un bordo di 3px e una spunta.
- **Tasti** (D-35): `V`, `F` (e `N` nel test iniziale) funzionano solo mentre il focus è dentro il gruppo delle risposte; un interruttore in Impostazioni, "Scorciatoie da tastiera" (attivo di default), li disattiva; i suggerimenti sono solo nell'Aiuto. Nessun Invio globale: dopo una risposta il focus passa a "Avanti". Nel test iniziale, il focus passa al titolo della nuova domanda (`tabIndex=-1`). Il testo della domanda non è una tappa di tabulazione. La griglia a punti della simulazione è una sola tappa di tabulazione, con i tasti freccia.
- Esito: una sola live region `polite`, montata una volta a livello di app, riempita tramite `useLiveRegion`. Il colore non è mai l'unico segnale.
- Timer della simulazione: il testo visibile si aggiorna ogni secondo con `aria-live="off"`; la live region annuncia solo a 5 e a 1 minuto.
- Domande: `lang="it"`. Figure: un `alt` neutro ("Figure" / "Figura") nella v1; ogni figura si apre nel Lightbox al clic o con Invio, anche nel test iniziale e nella simulazione; dimensione minima di visualizzazione 180px (D-12).
- Anello di focus di 2px da un token, visibile in entrambi i temi; bersagli di almeno 44px.
- Movimento: solo le dissolvenze dell'esito e dei passaggi (150–200 ms); disattivate con `prefers-reduced-motion`. Nessun interruttore in Impostazioni.
- Dimensione del testo: 3 livelli tramite `--fz`; con zoom del browser al 200% a 1024×640 nulla viene tagliato o coperto.
- Suggerimenti (D-30): tre blocchi `Hint` in linea su Oggi, senza overlay e senza bloccare il focus.
- Scheda di errore: "Copia dettagli" copia versione dell'app, route e testo dell'errore; nessuna risposta.
- Controlli: `eslint-plugin-jsx-a11y` sulle PR; `@axe-core/playwright` su ogni schermata nell'esecuzione e2e (zero problemi gravi); un percorso solo da tastiera con Tab e Invio; verifiche sull'albero di accessibilità (TEST-PLAN sezione 2).

## 13. Galleria di sviluppo
`#/dev/gallery` (solo build di sviluppo ed e2e) mostra ogni schermata e ogni stato a partire da fixture predefinite: vuoto, in caricamento, errore, la fixture di adattamento (la domanda più lunga, la figura più alta), ogni avviso, ogni stato dell'obiettivo. Playwright esegue su di essa i controlli di layout della sezione 4 di TEST-PLAN.
