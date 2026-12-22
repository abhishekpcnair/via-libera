# Audit Perché (IT) - parte 08

## Scope
- `content/quiz.json` rows 2400..2699 (0-based), only `checked=1`: **296 entries**, all read one by one (rows 2609, 2635, 2646, 2671 are not checked and are out of scope).
- Chapters 5 (segnaletica orizzontale) and 6 (semafori).
- Text audited: `content/lang/it/why.json[qid]` (not modified). Fixes are in `fix-08.json`.

## Counts
| Class | Count |
|---|---|
| A (wrong rule / polarity / figure) | 1 |
| B (unclear, or imprecise wording) | 4 |
| C (style only, not fixed) | 0 listed |
| Fixes written | 5 |

No polarity error found: every Perché agrees with the stored answer.

## Figure rows
- 278 of the 296 entries have a figure; 32 distinct figures: 154, 155, 445, 501, 502, 505, 506, 509, 512, 513, 515, 517, 528, 531, 534, 535, 537, 543, 545, 546, 547, 553, 563, 564, 565, 566, 567, 568, 574, 595, 596, 670.
- For all 32 the `index.json` entry (it/en alt, mustShow) was read. The SVG source was read in full for 28 of them. For 545, 547, 564 and 565 only the title, labels and colours of the SVG were read; the arrow layout of those four was taken from `index.json` mustShow, not re-derived from the paths.
- No Perché describes a figure wrongly. Checked in particular: vehicle positions A/B/C in 595 and 596 (A from the right, C from the left, B on the side road; island in C's lane in 595, dashed lines and no island in 596), side of the solid/dashed line in 566 and 567, lane arrows in 574, lane letters in 553, the three heads in 155.

## Class A
### 9b13eaf0c9 (row 2425, V, fig 543)
- Statement: "Le strisce di guida in figura debbono essere lasciate alla sinistra del veicolo quando si svolta a sinistra"
- Old: "Perché, svoltando a sinistra, si seguono le strisce di guida tenendole alla propria sinistra. Così si gira intorno al centro dell'incrocio."
- New: "Perché, svoltando a sinistra, si tengono le strisce di guida alla propria sinistra. Il centro dell'incrocio resta invece alla propria destra."
- Reason: wrong rule in the second sentence. With guide lines the left turn is made leaving the centre of the junction on the right, without going around it (same rule as row 2424, qid 3e388a78af). "Si gira intorno al centro" says the opposite.

## Class B
| qid | row | Old | New | Reason |
|---|---|---|---|---|
| 0b516024a5 | 2446 | Perché l'isola di traffico e la striscia continua chiudono le altre strade. A C resta solo la svolta a destra. | Perché l'isola di traffico occupa la corsia di C e non si può attraversare. C non può andare diritto: gli resta solo la svolta a destra. | "chiudono le altre strade" is vague; in fig 595 the island lies in C's own lane. |
| 35d6fdd516 | 2488 | Perché il divieto di sosta riguarda l'area della fermata segnata. Questa segnaletica non indica 20 metri prima dello zig zag. | Perché il divieto di sosta vale solo nell'area di fermata segnata. Questa segnaletica non vieta la sosta nei 20 metri prima dello zig zag. | Second sentence was not a clear Italian sentence. |
| 5b8f39be54 | 2551 | Perché le strisce pedonali si trovano in tutti i centri abitati, anche in quelli piccoli. | Perché le strisce pedonali possono trovarsi in qualsiasi centro abitato, anche in quelli piccoli. | "si trovano in tutti" overstates; the statement says "può trovarsi". |
| d1694e6276 | 2583 | Perché per invertire la marcia bisogna per forza occupare l'altra corsia. Quindi la frase è impossibile. | Perché per invertire la marcia bisogna per forza occupare anche l'altra corsia. Non si può fare restando nella propria corsia. | "la frase è impossibile" is unclear for a learner. |

## Notes
- Row 2602 (61a88af9bd, V, fig 528): the Perché follows the stored answer (50 on the road = velocità consigliata). Not changed; the answer itself is outside this audit.

## Verification (second SME)

### How the figures were seen
- All 32 SVG sources in `content/fig/` were read in full, including 545, 547, 564 and 565, which the first audit took from `index.json`.
- The arrow layout of 547, 564, 565 and 574 was re-derived from the path coordinates and transforms (the local raster tool does not draw the arrow heads). Result: 547 left / straight / straight-right; 564 A left, B left or right, C right; 565 A left, B straight-left, C straight-right, oncoming half above a solid line; 574 left lane straight-left, middle straight, right lane straight-right, car in the left lane. All match `index.json` and the Perché texts.
- 595 and 596: A is in the upper lane heading left, C in the lower lane heading right, B comes up the side road. In 595 the hatched island sits in C's lane in front of the side road, with a solid centre line on both sides; in 596 all lines are broken and there is no island.
- 566 and 567: the car is in the lower lane; the line nearer to it is broken in 566 and solid in 567.

### Re-check of the 5 fixes
| qid | row | Result |
|---|---|---|
| 9b13eaf0c9 | 2425 | Correct. Agrees with V, with row 2424 and with fig 543 (centre of the junction stays on the right). |
| 0b516024a5 | 2446 | Correct. In fig 595 the island is in C's lane; C can only turn right. |
| 35d6fdd516 | 2488 | Correct. Agrees with F and with rows 2484 and 2491. |
| 5b8f39be54 | 2551 | Correct. Agrees with V. |
| d1694e6276 | 2583 | Correct. Agrees with F. |

Wrong fixes: 0. No fix changed.

### Entries the auditor did not change
All 291 unchanged entries were read against statement and answer. 47 were checked in detail with the figure open, covering all 32 figures:
2408, 2417, 2427, 2428, 2434, 2437, 2447, 2448, 2453, 2458, 2460, 2465, 2468, 2476, 2484, 2487, 2493, 2496, 2499, 2503, 2508, 2513, 2516, 2521, 2533, 2536, 2542, 2557, 2558, 2573, 2602, 2603, 2607, 2614, 2615, 2616, 2617, 2618, 2621, 2623, 2629, 2639, 2644, 2645, 2651, 2674, 2691.

- Class A misses: **0**. No Perché contradicts its answer or misdescribes its figure.
- Class B, 1 added to `fix-08.json`:

| qid | row | Old | New | Reason |
|---|---|---|---|---|
| 842be518c0 | 2623 | Perché le strisce di guida aiutano a svoltare in modo corretto. Non vietano la svolta. | Perché le strisce di guida sono tratteggiate e indicano solo la traiettoria dentro l'incrocio. Non vietano la svolta. | In fig 506 the guide lines continue the lanes straight across the junction; they are not turning guides. |

### Totals after verification
| Class | Count |
|---|---|
| A | 1 |
| B | 5 |
| Fixes in `fix-08.json` | 6 |

- Row 2602 (61a88af9bd): agreed with the auditor's note; the Perché follows the stored answer and fig 528 shows a 50 with no circle.
