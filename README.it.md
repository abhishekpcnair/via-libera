[English](README.md) · **Italiano**

# Via Libera

Un'app gratuita, che funziona anche offline, per prepararti all'esame di teoria della patente B, in italiano o in inglese.

- Fai un breve test iniziale, poi segui un piano di studio giornaliero che si adatta a ogni tua risposta.
- Il piano parte dagli argomenti in cui sei più debole e tiene conto del tempo che hai, così il tuo obiettivo per l'esame resta raggiungibile.
- Le domande restano in italiano, come all'esame vero: 30 domande vero o falso, 20 minuti, si passa con al massimo 3 errori.

Stato: fase iniziale di sviluppo (v0.0). Vedi `docs/PLAN.md`.

## Come ottenerla

- **App web**: https://abhishekpcnair.github.io/via-libera/ (in arrivo con la v0.5; si può installare da Edge o Chrome)
- **App per Windows**: scaricala dalla pagina [Releases](https://github.com/abhishekpcnair/via-libera/releases) (in arrivo con la v0.6; non è firmata, quindi Windows SmartScreen mostra un avviso: clicca su "Ulteriori informazioni" e poi su "Esegui comunque")

## Privacy

I tuoi progressi restano sul tuo dispositivo. Nessun account, nessun server, nessun tracciamento.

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
- Figure: disegni originali fatti per questo progetto (MIT), controllati su ogni domanda che le usa.
- Dati delle domande da [Ed0ardo/QuizPatenteB](https://github.com/Ed0ardo/QuizPatenteB) (MIT), vedi `content/LICENSE-QuizPatenteB` e `content/SOURCES.md`.
- Alcuni testi di aiuto (significati, spiegazioni) sono stati scritti con l'aiuto dell'IA e controllati a mano. Fa fede il testo del Ministero.

Via Libera **non è affiliata** al Ministero delle Infrastrutture e dei Trasporti.

Problemi, spiegazioni sbagliate o richieste di rimozione: apri una [segnalazione (issue) su GitHub](https://github.com/abhishekpcnair/via-libera/issues).

## Licenza

Codice: MIT, vedi `LICENSE`. Dati delle domande: vedi `content/LICENSE-QuizPatenteB`.
