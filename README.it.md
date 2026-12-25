[English](README.md) · **Italiano**

# Via Libera

Un'app gratuita, che funziona anche offline, per prepararti all'esame di teoria della patente B, in italiano o in inglese.

- Fai un breve test iniziale, poi segui un piano di studio giornaliero che si adatta a ogni tua risposta.
- Il piano parte dagli argomenti in cui sei più debole e tiene conto del tempo che hai, così il tuo obiettivo per l'esame resta raggiungibile.
- Le domande restano in italiano, come all'esame vero: 30 domande vero o falso, 20 minuti, si passa con al massimo 3 errori.

Stato: **v1.0.0**, la prima versione stabile (25/12/2026). Le novità di ogni versione: [`docs/RELEASE-NOTES.md`](docs/RELEASE-NOTES.md). Come è stata costruita e provata: [`docs/it/FINAL-REPORT.md`](docs/it/FINAL-REPORT.md).

## Come ottenerla

- **App web**: https://abhishekpcnair.github.io/via-libera/, niente da installare.
- **App per Windows**: [scarica il programma di installazione](https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe), sempre l'ultima versione. Si installa solo per il tuo account di Windows, senza diritti di amministratore. Non è firmata, quindi Edge e Windows SmartScreen mostrano un avviso: in Edge conserva il file scaricato, e nella finestra blu di SmartScreen clicca su «Ulteriori informazioni» e poi su «Esegui comunque». Tutte le versioni e le loro note: [Releases](https://github.com/abhishekpcnair/via-libera/releases). Controlla una volta al giorno se c'è una nuova versione, mai durante una sessione. Dettagli e prove: [`docs/WINDOWS.md`](docs/WINDOWS.md#in-italiano).

### Cosa aspettarti dall'app web

- Apri il link in Edge o Chrome. La prima visita scarica l'app, le domande e le figure (circa 5 MB); dopo funziona anche senza internet.
- Per installarla: Aiuto, poi «Scarica l'app per Windows», poi «Installa», oppure dal menu del browser (in Edge: App, poi «Installa Via Libera»). Poi si apre in una finestra tutta sua.
- I tuoi progressi restano solo in quel profilo del browser. Ogni tanto salva una copia nelle Impostazioni: se cancelli i dati del browser, vanno persi.
- L'app non fa richieste ad altri siti: niente pubblicità, niente statistiche, niente caratteri o script da altri siti.
- Le pagine Aiuto, Informazioni, Licenze e Privacy sono dentro l'app, in italiano e in inglese.

## Privacy

I tuoi progressi restano sul tuo dispositivo. Nessun account, nessun tracciamento, e nessun nostro server conserva i tuoi dati. Una copia di sicurezza è un file che salvi e tieni tu.

Nell'app web i progressi stanno nei dati del sito del browser. Se cancelli i dati del sito, o la cronologia del browser con «cookie e dati dei siti», li perdi per sempre. Ogni tanto salva una copia (Impostazioni, «Salva una copia») e tieni il file: «Ripristina da una copia» li riporta, nell'app web o nell'app per Windows.
I file dell'app web sono distribuiti da GitHub Pages. Come ogni servizio di hosting, GitHub vede il tuo indirizzo internet quando i file vengono scaricati. Non riceve mai le tue risposte.

## Sviluppo

Serve Node 22.

```sh
npm ci
npm run dev         # avvia l'app in locale
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm test            # Vitest: modello, store, calibrazione
npm run build       # build di produzione in dist/
npm run e2e         # percorsi Playwright
npm run content     # rigenera content/ a partire dalle domande
```

Struttura: `src/model` (motore di apprendimento), `src/store` (salvataggio dei dati sul dispositivo e copia di backup), `src/ui`, `src/i18n`, `content/` (domande, figure, testi di aiuto), `docs/` (piano, PRD, design, decisioni).

## Fonti

- Domande: il listato ufficiale dei quiz ministeriali per la patente B.
- Figure: disegni originali fatti per questo progetto con l'aiuto dell'IA.
- Dati delle domande da [Ed0ardo/QuizPatenteB](https://github.com/Ed0ardo/QuizPatenteB) (MIT), vedi `content/LICENSE-QuizPatenteB` e `content/SOURCES.md`.
- I testi di aiuto (significati, spiegazioni, note, aiuto sulle parole) sono stati scritti con l'aiuto dell'IA e controllati a campione. Testi di aiuto e figure possono contenere errori. Fa fede il testo del Ministero.

Via Libera **non è affiliata** al Ministero delle Infrastrutture e dei Trasporti.

Problemi, spiegazioni sbagliate o richieste di rimozione: apri una [segnalazione (issue) su GitHub](https://github.com/abhishekpcnair/via-libera/issues).

## Licenza

Codice: MIT, vedi `LICENSE`. Dati delle domande: vedi `content/LICENSE-QuizPatenteB`.
