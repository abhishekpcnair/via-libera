[English](../EXAM-AND-CONTENT.md) · **Italiano**

# Esame e contenuti (SME)

Responsabile: SME. I numeri qui sotto sono stati contati su `patente-src/bank/` il 20/12/2026. Il veto dello SME vale per tutto questo file. Le decisioni citate come D-nn sono in `DECISIONS.md`.

## 1. Formato dell'esame
- 30 quesiti vero/falso in italiano, 20 minuti; l'esame si supera con al massimo 3 errori. Una risposta lasciata in bianco conta come errore.
- Costanti nel sorgente: `EXAM_N=30`, `EXAM_SECS=1200`, `EXAM_MAX=3`.
- I quesiti non vengono mai tradotti durante una simulazione d'esame né durante il test iniziale.

## 2. Quota per capitolo (tabella ministeriale)
Un quesito per capitolo, due per cinque capitoli: `DOUBLE=[4,11,12,16,21]` in `patente-web.html` (riga 1706). Fonte: la "scheda di sintesi" del MIT allegata alla circolare 19281 del 05/07/2024. 20 × 1 + 5 × 2 = 30.

**Riscontro ancora da produrre (D-02, prima della v0.2)**: quella circolare riguarda il listato 2024, e i 25 capitoli vengono dal repo QuizPatenteB. Lo SME conta i quesiti per capitolo nelle 61 schede d'esame raccolte dalle autoscuole (1.830 quesiti) e scrive `docs/audits/quota-<date>.md`. La tabella resta valida se almeno il 95% delle schede ha esattamente 2 quesiti in ciascuno dei cinque capitoli e 1 negli altri; altrimenti lo SME la fissa in base ai conteggi e DECISIONS lo registra. Lo stesso file conferma che i 25 capitoli corrispondono uno a uno agli argomenti ministeriali. La pagina About indica la fonte della tabella.

| # | Capitolo | Quota | Quesiti | Non verificati |
|---|---|---|---|---|
| 0 | Definizioni generali e doveri | 1 | 531 | 15 |
| 1 | Segnali di pericolo | 1 | 662 | 4 |
| 2 | Segnali di divieto | 1 | 521 | 23 |
| 3 | Segnali di obbligo | 1 | 433 | 9 |
| 4 | Segnali di precedenza | **2** | 243 | 1 |
| 5 | Segnaletica orizzontale e ostacoli | 1 | 260 | 3 |
| 6 | Semafori e vigili | 1 | 253 | 2 |
| 7 | Segnali di indicazione | 1 | 603 | 5 |
| 8 | Segnali complementari e di cantiere | 1 | 181 | 3 |
| 9 | Pannelli integrativi | 1 | 263 | 3 |
| 10 | Limiti di velocità | 1 | 256 | 5 |
| 11 | Distanza di sicurezza | **2** | 135 | 2 |
| 12 | Norme di circolazione | **2** | 379 | 5 |
| 13 | Precedenza e incroci | 1 | 415 | 1 |
| 14 | Sorpasso | 1 | 156 | 1 |
| 15 | Fermata, sosta e arresto | 1 | 191 | 8 |
| 16 | Norme varie e autostrade | **2** | 332 | 14 |
| 17 | Luci e dispositivi acustici | 1 | 176 | 2 |
| 18 | Cinture, casco e sicurezza | 1 | 135 | 2 |
| 19 | Patente, punti e documenti | 1 | 234 | 26 |
| 20 | Incidenti stradali | 1 | 102 | 4 |
| 21 | Alcool, droga e primo soccorso | **2** | 141 | 0 |
| 22 | Responsabilità e assicurazione | 1 | 149 | 4 |
| 23 | Consumi e ambiente | 1 | 103 | 0 |
| 24 | Veicolo e manutenzione | 1 | 285 | 4 |
| | **Totale** | **30** | **7.139** | **146** |

3.983 quesiti hanno una figura (413 figure; 3.919 quesiti dopo le esclusioni): tutti quelli dei capitoli 1-4, 7-9 e 13, la maggior parte del 5 e del 6.

Regole per il motore:
- Sia il calcolo di E (errori attesi) sia l'estrazione dei quesiti della simulazione usano esattamente questa tabella. Il fallback del sorgente `1+EXTRA*c.n/N` (quando il database non ha 25 capitoli) non viene ripreso nella nuova app: un database senza 25 capitoli fa fallire la build.
- In una simulazione, i due quesiti di un capitolo con quota 2 vengono da sottoargomenti diversi e da figure diverse.
- La tappa "All topics" (Tutti gli argomenti) usa il 7% per i cinque capitoli con quota 2 e il 10% per gli altri. Tra una simulazione e l'altra passano 7 giorni fino a quella tappa, 3 giorni dopo, 2 giorni da "Mock-ready" (Pronto per le simulazioni) in poi (D-20).
- Un capitolo piccolo con quota 2 pesa molto di più per singolo quesito. Distanza di sicurezza ha 135 quesiti per 2 quesiti all'esame; Segnali di pericolo ne ha 662 per 1. Il criterio di selezione deve pesare in base alla quota, non alla dimensione del capitolo.
- 656 sottoargomenti in totale (da 10 a 63 per capitolo). I sottoargomenti non hanno una quota ufficiale; dentro un capitolo il peso di un sottoargomento è la sua parte dei quesiti del capitolo.

## 3. Quale listato
| Listato | Stato | Nella v1 |
|---|---|---|
| "Patenti AB (italiano)", PDF del 26/09/2021 | In uso agli esami. Verificato il 18/12/2026: 1.805 dei 1.830 quesiti di 61 schede d'esame delle autoscuole corrispondono parola per parola. | Sì, l'unico database |
| Circolare 19281 del 05/07/2024, 7.185 quesiti in un italiano più semplice | Pubblicato; l'entrata in vigore è rinviata a un decreto successivo. A novembre 2026 il decreto non risulta emanato. | No. Secondo database dopo la v1, indicizzato per `qid`, disattivato finché lo SME non conferma la data di entrata in vigore |

- Il testo del database viene da `Ed0ardo/QuizPatenteB` (MIT, etichettato "edizione 2023") ed è stato confrontato con il testo estratto dal PDF 2021 (7.020 righe): 6.962 identiche, 31 quasi identiche (simili al 97% o più, stessa risposta), 0 risposte in conflitto.
- Gli altri 25 quesiti delle schede (1,4%) sono classificati nel file di audit della quota: riga esclusa, riga verificata con una differenza di testo, oppure assente dal database. Se più di 5 sono righe escluse, lo Step 0 (ricostruzione dal PDF) è obbligatorio nella v0.2 (D-02).
- La pagina About deve dire quale listato usa l'app, quando è stato verificato l'ultima volta, e invitare l'allievo a confermarlo con la sua autoscuola.

## 4. Esclusioni
- **Non verificati: 146 quesiti** hanno `q[6]=0` (non trovati nel listato 2021). PLAN.md dice 186, ma era il risultato del primo passaggio. L'attuale `quiz.json` dice 146 e fa fede questo numero.
- **Decisione (veto SME): tutti i 146 sono esclusi dalla v1 ovunque**, non solo dalle simulazioni. Un'app pubblica non deve insegnare un quesito che non possiamo ricondurre al listato ministeriale. Tornano solo se lo Step 0 (ricostruzione dal PDF) li ritrova.
- **Id duplicati: 9 coppie** condividono un `qid` (stesso testo, stessa risposta, tutte verificate; 6 coppie stanno in due sottoargomenti e una coppia nei capitoli 15 e 16). `build-content` tiene una riga per coppia come indicato in `content-src/dedupe.json` (qid → `chapter:subtopic` da tenere, scelto dallo SME; la coppia 15/16 resta nel capitolo 15). Un duplicato non elencato, o con testo o risposta diversi, fa fallire la build (D-01).
- **Database v1: 7.139 − 146 − 9 = 6.984 quesiti.** Di questi, 3.504 sono veri (3.572 prima delle esclusioni). La build fallisce se il conteggio, i 25 capitoli o il numero di quesiti veri cambiano senza una voce in DECISIONS. Gli altri documenti rimandano qui e non ripetono i numeri.

## 5. Pacchetti di contenuto e stato di accuratezza
| Pacchetto | Dimensione | Come è stato fatto | Stato oggi | Necessario prima della v1 |
|---|---|---|---|---|
| `quiz.json` | 7.139 | Repo MIT, confrontato con il PDF 2021 | Affidabile dopo le esclusioni | Controlli di build della sezione 4 |
| `en.json` (significato) | 7.130, tutti gli id | Traduzione AI, una volta, offline | Non controllato da una persona | Audit; le parole trappola devono mantenere la loro forza e l'inglese non deve suggerire la risposta |
| `why.json` | 7.130, tutti gli id | AI, a partire dalla risposta ufficiale; per i quesiti con figura è stata usata una descrizione di ogni immagine | **Controllato in parte**: i 458 quesiti sbagliati da un allievo sono stati controllati sulle immagini; 91 riscritti (circa il 20%). Il resto non è controllato, alcune spiegazioni sono deboli | Audit più un passaggio completo sui capitoli dei segnali |
| `gloss.json` | 5.012 forme di parola | AI, una glossa inglese per forma | Non controllato; una glossa ignora il contesto | Audit delle 300 forme più frequenti e di tutte le parole trappola |
| `notes.json` | 14 regole, 37 parole | Dai `REGOLE.md`/`TRAPPOLE.md` personali di un allievo | Corrette ma personali, in inglese, carenti su assicurazione e figure degli incroci | Da riscrivere, vedi sezione 7 |

- **Copertura (D-14)**: `en` (significato), `why.en` e `why.it` devono coprire tutti i 6.984 id e nessun altro id (non i 146 esclusi). `gloss` è esente. Se un Perché viene ritirato dopo una segnalazione, l'app mostra "No explanation yet" con la risposta ufficiale.
- **Nomi inglesi degli argomenti (D-18)**: `lang/en/topics.json` contiene i nomi dei 25 capitoli, scritti dallo SME e controllati per intero. I titoli dei sottoargomenti restano in italiano.
- Il `notes.json` personale non viene distribuito e la build non lo legge mai.

Il tasso di riscrittura del 20% in `why.json` viene da un campione difficile (quesiti sbagliati da un allievo, per lo più con figura). È un avvertimento, non una stima. Ogni pacchetto va considerato non verificato finché il suo audit non è superato.

## 6. Difficoltà a priori
Ogni quesito riceve una difficoltà a priori `b` (in logit, 0 = quesito medio) in `content/priors.json`, generata da `tools/build-content`. Non si usano dati personali.

`b = r_sub + f_trap + f_len + f_fig + f_tf`, limitato a ±1,5.

| Caratteristica | Fonte | Peso iniziale |
|---|---|---|
| Valutazione del sottoargomento `r` (da 1 a 5) | SME, una per sottoargomento (656) | (r − 3) × 0,4 |
| Parola `abs` (sempre, solo, mai, tutti…), 655 quesiti, 71% falsi | classe `markSplit` | +0,5 quando il quesito è vero (rompe l'abitudine "gli assoluti sono falsi"), −0,15 quando è falso |
| Parola `neg` (non, né, senza…), 1.410 quesiti, 49% falsi | classe `markSplit` | +0,25; +0,15 in più con una seconda negazione |
| Parola `lim` (tranne, salvo, eccetto, purché), 112 quesiti | classe `markSplit` | +0,2 |
| Lunghezza (mediana 95 caratteri, 90° percentile 153) | testo | +0,15 per deviazione standard sopra la mediana, massimo +0,3 |
| Figura | `q[3]` | 0 nei capitoli dei segnali (la valutazione ne tiene già conto); +0,15 altrove, +0,3 in Precedenza e incroci |
| Vero o falso | `q[2]` | 0. Tenuta come caratteristica perché il motore possa imparare la tendenza personale dell'allievo |

- I pesi sono valori iniziali fissati dallo SME. Il BE può ricalcolarli sul simulatore, ma il segno di ogni peso è soggetto al veto dello SME.
- Questa sezione è l'unica specifica della difficoltà a priori (D-19). `b` è centrato su 0; il livello di un nuovo allievo è uno scostamento separato, dal lato dell'allievo, fissato da SME e BE nella v0.2. Nessun numero di errori viene mostrato a un allievo prima che il test iniziale sia completato o chiuso in anticipo.
- Il segnale di trappola usato dall'abilità di lettura è attivo per le classi `neg`, `abs` e `lim`.
- "Non lo so" (D-06): l'allievo non sa la risposta, ma all'esame deve rispondere comunque e, tirando a indovinare, indovina una volta su due. Quindi nel calcolo degli errori attesi la probabilità di risposta giusta non scende mai sotto 0,5, e il Risultato dice "At the exam, a blank answer counts as an error." / "All'esame, una risposta lasciata in bianco conta come errore."
- Un errore si considera chiuso solo dopo risposte giuste in 3 giorni diversi, oppure dopo 2 risposte giuste più 1 giusta su un quesito gemello con la risposta opposta.

**Come si fanno le valutazioni**
1. Criteri: 1 = buon senso; 2 = una regola semplice; 3 = una regola con un numero o un'eccezione; 4 = facile da confondere con un caso vicino (dosso/cunetta, sosta/fermata, corsia/carreggiata); 5 = classico motivo di bocciatura (pannelli integrativi, ordine di precedenza agli incroci, RCA e Fondo di garanzia per le vittime della strada, segnalazioni del vigile, spazio di reazione e spazio di frenatura).
2. Un passaggio per capitolo, leggendo ogni quesito di ogni sottoargomento, dopo aver fissato 2 sottoargomenti di riferimento per livello.
3. Un secondo passaggio, indipendente, su un 20% scelto a caso (circa 130 sottoargomenti). Se lo scarto è di 2 punti o più, il sottoargomento viene rivalutato; l'obiettivo è il 90% di accordo entro 1 punto.
4. Risultato: `content-src/sme-ratings.json` con `r` (da 1 a 5) e una motivazione di una riga per sottoargomento (656 voci), revisionato in una PR. `build-content` lo trasforma in `content/priors.json`, indicizzato per `qid`.

## 7. Pacchetti italiani: `why.it`, `notes.it`, `traps.it`
Lettore: una persona di madrelingua italiana con istruzione di base, o un allievo con un italiano debole. Livello A2–B1.

Regole di stile per tutti e tre:
- Frasi di 20 parole o meno, al presente, in forma attiva. Un'idea per frase.
- Usare il termine chiave del quesito, poi spiegarlo con parole di tutti i giorni. Niente numeri di articolo, niente "ai sensi di".
- Mai usare la risposta stessa come motivazione ("È falso perché non è vero").

| File | Contenuto | Fatto da |
|---|---|---|
| `why.it.json` | Una motivazione per `qid`, 25 parole o meno | Scritta a partire dal quesito in italiano, dalla sua risposta e dalla descrizione della figura; la motivazione inglese controllata serve da controllo incrociato, non è un testo da tradurre |
| `notes.it.json` | Da 2 a 4 brevi note di regola per capitolo (25 capitoli), indicizzate per titolo di capitolo e di sottoargomento; note nuove su assicurazione e incroci | Regole del Codice della strada, riscritte; le righe personali e i riferimenti a vecchie simulazioni vengono eliminati. `notes.en.json` viene ricostruito dalle stesse note |
| `traps.it.json` | Una voce per ogni parola segnalata (27 forme in `MARK_WORDS`, più deve/può/anche/comunque): che effetto ha sulla frase, un esempio vero e uno falso dal database, e la percentuale di falsi nel database quando è almeno il 60% su 30 quesiti | Classi `markSplit` e conteggi del database |

Regole per `traps.it` (D-15): l'esempio vero viene per primo; la percentuale si esprime come "spesso falso, non sempre", mai come percentuale nuda; ogni voce termina con la riga fissa "Non basta la parola: leggi tutta la frase."

Ogni Perché, significato in inglese e nota è mostrato con la riga "Explanation written for this app. The official answer is above." / "Spiegazione scritta per questa app. La risposta ufficiale è qui sopra."

## 8. Metodo di audit
- **Prima le descrizioni delle figure**: le 413 descrizioni da cui sono stati scritti i testi Perché vengono controllate con l'immagine aperta, prima di fare l'audit di qualunque Perché.
- **Per file** (`en`, `why.en`, `why.it`): un campione casuale di 300 elementi, stratificato per capitolo in proporzione a quota × dimensione, almeno 8 per capitolo, metà con figura.
- **Ogni quesito con figura** (3.919 nel database v1; comprende i capitoli dei segnali 1, 2, 3, 4, 7, 8, 9 con 2.856 quesiti, Precedenza e incroci, e i capitoli 5 e 6): ogni motivazione `why`, in entrambe le lingue, viene controllata con la figura aperta.
- **`gloss`**: le 300 forme più frequenti e tutte le parole trappola. **`notes`**, **`traps`**, **`topics.en`**: ogni voce.
- **Controllo di polarità**: uno script segnala ogni Perché la cui formulazione è in disaccordo con le risposte ufficiali; lo SME esamina ogni segnalazione.
- **Errore di classe A** (S1): una motivazione che contraddice la risposta ufficiale o la regola; una descrizione sbagliata di una figura.
- **Errore di classe B** (S2): una traduzione che cambia il significato o la forza di una parola trappola; un testo che suggerisce la risposta prima che si risponda (solo significato e glossa); una motivazione debole o poco chiara.
- **Soglia**: dopo le correzioni, un nuovo campione di 300 deve mostrare **zero errori di classe A** e 6 di classe B o meno (2%). Oltre questa soglia, il tipo di errore ricorrente viene corretto su tutto il file e si estrae un nuovo campione. Sui quesiti con figura non può restare nessun errore di classe A.
- Chi fa l'audit è un agente diverso da chi ha scritto. I risultati vanno in `docs/audits/<file>-<date>.md` con il seme del campione e **una riga che dice come chi ha fatto l'audit ha visto ogni figura** (l'immagine stessa, non una descrizione).
- **Nuova verifica del listato d'esame**: per ogni release distribuita lo SME controlla la pagina del listato sul sito del MIT e registra "verificato il <data>, fonte" nel report go/no-go. La data va in `manifest.json` (`listCheckedOn`) e nella pagina About. Se viene pubblicata la data di entrata in vigore del listato 2024, un aggiornamento mostra un avviso una tantum nella schermata Oggi.

## 9. Attribuzione e avvertenze (About)
**EN**
> Via Libera is a free study aid. It is not affiliated with, or approved by, the Ministero delle Infrastrutture e dei Trasporti or any driving school.
> The statements and figures come from the ministry's question list for licences A and B (edition of 26 September 2021), taken from the open project Ed0ardo/QuizPatenteB (MIT licence). Statements not found in that list are left out.
> English meanings, explanations ("Why"), notes and word help were written for this app with AI assistance and checked on samples. They can contain mistakes. The Codice della Strada and the ministry's list are the only authority.
> A new list was published in 2024. When we last checked ({date}) it was not yet in use. Ask your driving school which list your exam uses.
> The number of statements per topic in a mock follows the ministry's summary table ({quota source}).
> Every number the app shows (errors, hours, dates) is an estimate. The app was checked on simulated learners only.
> Passing mocks here does not guarantee passing the exam. Found a mistake, or own content shown here and want it removed? Open an issue on GitHub.

**IT**
> Via Libera è uno strumento di studio gratuito. Non è collegato al Ministero delle Infrastrutture e dei Trasporti né ad alcuna autoscuola, e non è approvato da loro.
> Le domande e le figure vengono dal listato ministeriale per le patenti A e B (edizione del 26 settembre 2021), ripreso dal progetto aperto Ed0ardo/QuizPatenteB (licenza MIT). Le domande non trovate in quel listato sono escluse.
> Le spiegazioni ("Perché"), le note, l'aiuto sulle parole e le traduzioni in inglese sono state scritte per questa app con l'aiuto dell'intelligenza artificiale e controllate a campione. Possono contenere errori. Fanno fede solo il Codice della strada e il listato ministeriale.
> Nel 2024 è stato pubblicato un nuovo listato. All'ultimo controllo ({date}) non era ancora in uso. Chiedi alla tua autoscuola quale listato vale per il tuo esame.
> Il numero di domande per argomento nelle simulazioni segue la scheda di sintesi del ministero ({quota source}).
> Tutti i numeri mostrati dall'app (errori, ore, date) sono stime. L'app è stata verificata solo su allievi simulati.
> Superare le simulazioni qui non garantisce di superare l'esame. Hai trovato un errore, o vuoi far rimuovere un contenuto di tua proprietà? Apri una segnalazione su GitHub.

`{date}` è `listCheckedOn` da `manifest.json`. La pagina About non mostra il numero di quesiti, così il testo non può diventare obsoleto.

Il testo della licenza MIT di QuizPatenteB è distribuito in `content/` e la pagina About contiene il link.

Pagina sulla privacy, una riga aggiunta: "The Windows app asks GitHub once a day if there is an update. It sends no study data." / "L'app per Windows chiede a GitHub una volta al giorno se c'è un aggiornamento. Non invia dati di studio."
