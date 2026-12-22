# Audit del Perché (italiano), parte 02

Audit D-13, SME. Data: 2026-12-22.

## Ambito
- `content/quiz.json`, righe 600..899 (base 0), solo `checked=1`: 298 righe (escluse 780 e 812, `checked=0`).
- Testo controllato: `content/lang/it/why.json[qid]`. Tutte le 298 voci lette una per una, nessun campione.
- Nessuna voce mancante.

## Come ho visto le figure
- Tutte le 298 righe hanno una figura. Figure distinte: 21 (3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 905, 906, 908, 910, 911).
- Per ognuna ho letto `content/fig/index.json` (it, en, mustShow, note) e il sorgente SVG, poi ho convertito gli SVG in PNG (ImageMagick) e li ho guardati in un foglio unico.
- Punti verificati sul disegno: verso delle curve (4 destra, 5 sinistra, 6/905/906 prima a destra, 7 prima a sinistra); 3 è una cunetta; 8 cancello, 9 locomotiva a vapore, 14 tram; 10 croce semplice, 11 doppia croce; 13 barre 3-2-1 da sinistra; 17 scende verso destra, 18 sale verso destra, tutte e due con 10%; 19 si stringe dai due lati; 905 pannello 3,8 km senza frecce, 906 pannello 2,8 km con due frecce; 908 A doppia croce, B STOP; 910 A pannelli, B triangolo con cancello; 911 A pannelli, B croce semplice.

## Conteggi
| Classe | Numero |
|---|---|
| Controllate | 298 |
| A (contraddice la risposta, regola sbagliata, figura descritta male) | 0 |
| B (poco chiaro, non semplice, altra affermazione, impreciso) | 1 |
| C (solo stile, non corretto) | alcune, vedi sotto |
| Correzioni in `fix-02.json` | 1 |

Limiti D-13: A = 0 (rispettato), B <= 6 su 300 (rispettato).

## Classe A
Nessuna.

## Classe B
- `986c5462ab` (riga 793, figura 13, FALSO): "I pannelli raffigurati sono segnali di prescrizione".
  - Prima: "I pannelli non danno obblighi o divieti. Sono pannelli integrativi che indicano la distanza dal passaggio a livello."
  - Dopo: "I pannelli non danno obblighi o divieti. Fanno parte dei segnali di pericolo e indicano la distanza dal passaggio a livello."
  - Motivo: i pannelli distanziometrici non sono pannelli integrativi (quelli stanno sotto un altro segnale e ne precisano il senso). Appartengono ai segnali di pericolo del passaggio a livello. La polarità era già giusta; il termine portava fuori strada.

## Classe C (non corrette)
- Una sola frase che ripete l'affermazione: `6c4f14ec93` (826), `fa999683e5` (850), `ebcf66fa9a` (893), `6b34280b18` (605).
- Ripetizione nella seconda frase: `9c1435c89e` (603).
- Breve ma corretto: `e4f2e3dbdc` (894).

## Note
- Polarità controllata a mano su tutte le 298 voci: nessun contrasto con la chiave.
- Le voci con "La parola solo / esclusivamente rende falsa la frase" danno anche la regola, quindi restano.

## Verification

Second SME pass. Date: 2026-12-22.

### How I saw the figures
- Read the SVG source of all 21 figures in the range and `content/fig/index.json`.
- Checked from the path data: 3 is a dip; 4 bends right, 5 left; 6, 905, 906 bend right first, 7 left first; 13 has 3, 2, 1 bars from the left; 17 is high on the left (descent), 18 high on the right (climb), both 10%; 19 narrows on both sides; 905 panel `3,8 km` with no arrows; 906 panel `2,8 km` with two arrows; 908 A double cross, B STOP; 910 A panels, B triangle with gate; 911 A panels, B single cross.

### Fixes re-checked: 1
- `986c5462ab` (793, figure 13, FALSE): correct. The countdown panels belong to the danger signs of the level crossing, not to the supplementary panels. The new text agrees with the answer and the figure. No change.
- Wrong fixes: 0.

### Unchanged entries checked
- I read all 297 unchanged entries against statement, answer and figure. The 40 below are the recorded sample; every one is a figure row and all 21 figures are covered.
- Figure 3: 600, 603. Figure 4: 606, 616, 621, 626. Figure 5: 632, 651, 656. Figure 6: 657, 681. Figure 906: 661. Figure 905: 677. Figure 7: 684, 705. Figure 8: 708, 715, 724, 728. Figure 9: 736, 749, 755, 758. Figure 10: 759, 764, 770. Figure 11: 772, 785. Figure 908: 778. Figure 13: 787, 795. Figure 910: 789. Figure 911: 790. Figure 14: 808, 822. Figure 15: 849. Figure 16: 859. Figure 17: 879, 884. Figure 18: 895. Figure 19: 898.
- Class A misses: 0. Left/right, single/double cross, descent/climb, distance/extent panel and the A/B labels all match the drawings.

### Class B added: 1
- `9d7ececc3e` (622, figure 4, FALSE): "In curva bisogna sempre stare vicino al margine destro" is too broad. Row 651 is FALSE because the rule does not apply on a one-way road, so the two reasons disagreed.
  - After: "Su una strada a doppio senso, in curva bisogna stare vicino al margine destro. Andare a sinistra è pericoloso per chi arriva dal senso opposto."

### Noted, not changed
- `9a9710b7d0` (822): "Se i binari non lasciano spazio a destra, si può sorpassare a sinistra" is loose (the left side is allowed on one-way roads or when the rails run at the side). It agrees with the answer. Class C.
- Rows 780 and 812 are `checked=0` and have no Why; out of scope.

### Counts after verification
| Item | Number |
|---|---|
| Fixes re-checked | 1 |
| Wrong fixes | 0 |
| New Class A | 0 |
| Class B total | 2 (limit 6) |
| Fixes in `fix-02.json` | 2 |
