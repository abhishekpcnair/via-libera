# Why (EN) audit, part 02

Scope: quiz.json rows 600..899, checked=1 only. Figures 3-11, 13-19, 905, 906, 908, 910, 911 opened in fig/index.json and the SVG files.

| | Count |
|---|---|
| Entries checked | 298 |
| Class A (contradicts answer, wrong rule or figure detail) | 2 |
| Class B (unclear, or explains another statement) | 6 |
| Fixes written to fix-02.json | 8 |

Rows 780 and 812 are unchecked and were skipped. No figure mismatch found: every figure detail named in the texts matches index.json and the SVG.

## Class A

### 8c911ce401 (row 728, figure 8, FALSO)

- Statement: Il segnale raffigurato si trova prima del segnale verticale DOPPIA CROCE DI S. ANDREA
- Old: The double St Andrew's cross is at the crossing itself, after this sign, not before it.
- New: The St Andrew's cross, single or double, is used only at level crossings without barriers. This sign warns of a crossing with barriers or half-barriers, so no cross follows it.
- Reason: Old text said the cross comes after this sign, which makes the statement true; the answer is FALSO because the cross belongs to crossings without barriers (figure 8 is the barrier sign).

### 04446075ed (row 749, figure 9, FALSO)

- Statement: Il segnale raffigurato è posto sul secondo pannello distanziometrico a barre rosse
- Old: The sign stands at the start of the approach, about 150 m out, before the red-bar plates, not on the second one.
- New: The sign is mounted above the first distance plate, the one with three red bars, about 150 m from the tracks. The second plate, with two bars, stands on its own.
- Reason: Old text said the sign stands before the red-bar plates; the rule is that it sits on the first (three-bar) plate, as the neighbouring entries say.

## Class B

### c5a49c1148 (row 652, figure 5, FALSO)

- Statement: In presenza del segnale raffigurato è consentita la fermata ma non la sosta
- Old: This is a danger sign for a bend; it says nothing about stopping or parking, so it allows neither.
- New: Stopping and parking are both forbidden on a bend, so it is wrong that stopping is allowed. The sign itself is only a danger warning.
- Reason: Old text drew 'allows neither' from the sign saying nothing, which does not follow.

### fce23f976d (row 733, figure 8, FALSO)

- Statement: In presenza del segnale raffigurato è possibile attraversare i binari se sbarrati da cavalletti a strisce bianche e rosse
- Old: Never cross when the tracks are blocked; the barriers mean a train is coming or the way is closed.
- New: White and red striped trestles across the tracks mean the crossing is closed: you must not cross.
- Reason: Old text spoke of barriers, while the statement is about trestles.

### 6ed3399284 (row 740, figure 9, VERO)

- Statement: Il segnale raffigurato è integrato con il pannello distanziometrico a tre barre rosse
- Old: Distance plates with red bars (three, then two, then one) accompany the sign as you approach the crossing.
- New: The sign is mounted above the distance plate with three red bars. The plates with two bars and one bar follow on their own, nearer the crossing.
- Reason: Old text suggested all three plates go with the sign.

### 6c6245b2ea (row 755, figure 9, FALSO)

- Statement: In presenza del segnale raffigurato è obbligatorio fermarsi prima dei binari se le segnalazioni luminose o acustiche non sono in funzione
- Old: Where there are no barriers there are usually no lights; you must always check and be ready to stop, whatever the signals.
- New: It is the other way round: you must stop when the lights or the bell are working. When they are off, slow down, look both ways and cross only if no train is coming.
- Reason: Old text did not say why the statement is false.

### 4232bef553 (row 790, figure 911, VERO)

- Statement: Nel caso di attraversamento ferroviario senza barriere, i pannelli (A) sono posti prima del segnale (B)
- Old: Without barriers the plates come before the warning sign (B) in the sequence on the road.
- New: At a crossing without barriers you meet the three distance plates (A) first. The St Andrew's cross (B) stands right at the tracks, after them.
- Reason: Old text called B 'the warning sign', the term used elsewhere for the advance triangle.

### 28a0c8ce36 (row 814, figure 14, FALSO)

- Statement: Il segnale raffigurato obbliga a dare la precedenza ai filobus
- Old: It is a warning sign, not a give-way instruction, and about trams.
- New: It is a danger sign that warns of a tram line. It gives no order to give way, and it has nothing to do with trolleybuses.
- Reason: Old sentence was hard to follow.


## Verification

Second SME pass. Each fix was read against the Italian statement, the VERO/FALSO answer, fig/index.json and the rendered SVG.

### Fixes re-checked (8)

| Row | qid | Verdict | Check |
|---|---|---|---|
| 728 | 8c911ce401 | Kept, Class A confirmed | Figure 8 is the picket gate (barriers). The cross belongs to crossings without barriers, so the statement is false for the reason the new text gives. The old text made the statement true. |
| 749 | 04446075ed | Kept, Class A confirmed | Figure 9 is the locomotive. The sign sits above the three-bar plate at about 150 m; agrees with rows 736, 740 and 789. |
| 652 | c5a49c1148 | Kept | Stopping and parking are both forbidden on a bend (art. 158). Figure 5 bends left; the text names no direction. |
| 733 | fce23f976d | Kept | Trestles close the crossing (art. 147); same wording as row 756. |
| 740 | 6ed3399284 | Kept | Agrees with the answer VERO and with row 749. |
| 755 | 6c6245b2ea | Kept | Art. 147: stop when the lights or the acoustic signal work; otherwise check and cross with care. |
| 790 | 4232bef553 | Kept | Figure 911: A is the three plates, B is the single St Andrew's cross. The text names both correctly. |
| 814 | 28a0c8ce36 | Kept | Figure 14 is a tram in a danger triangle. |

Wrong fixes: 0. fix-02.json is unchanged (8 entries, every key is a qid in rows 600..899).

### Unchanged entries checked for missed Class A

All 290 unchanged checked entries were read once. These 40 were checked in full against statement, answer and figure, 38 of them figure rows covering every figure in the range:

600, 603, 616, 621, 626, 632, 648, 651, 657, 661, 677, 684, 709, 715, 722, 724, 739, 748, 758, 763, 764, 770, 772, 778, 783, 785, 789, 791, 795, 806, 808, 813, 822, 849, 859, 879, 884, 895, 897, 899.

Figures rendered and compared with the texts: 3 (dip), 4 (bend right), 5 (bend left), 6 (double bend, first right), 7 (first left), 8 (gate), 9 (locomotive), 10 (single cross), 11 (double cross), 13 (3, 2, 1 bars), 14 (tram), 15 (pedestrian on stripes), 16 (cyclist), 17 (10% down), 18 (10% up), 19 (narrowing both sides), 905 (3,8 km, no arrows), 906 (2,8 km with arrows), 908 (A double cross, B STOP), 910 (A plates, B gate triangle), 911 (A plates, B single cross). No text names a detail the figure does not show.

Missed Class A: 0. No fix added.

### Notes (no fix, not Class A)

- Rows 618 and 649: "sign of requirement" for 'segnale di prescrizione'. Part 01 changed the same phrase (row 545) to "regulatory ('prescrizione') sign". Class B wording; align in a later pass.
- Row 822: the reason is right in outcome. The rule also allows passing a tram on either side on a one-way carriageway (art. 148); worth naming.
- Row 648: a roundabout also has a danger triangle, not only the blue sign. The answer still holds.
- Rows 837, 841, 847, 848: "has no such sign" reads oddly; the answer and the reason hold.

### Final counts

| | Count |
|---|---|
| Entries checked by the first auditor | 298 |
| Class A after verification | 2 |
| Class B after verification | 6 |
| Entries in fix-02.json | 8 |
| Wrong fixes corrected | 0 |
| Missed Class A added | 0 |
