# DEF-28 English Why audit, part 12

Scope: quiz.json rows 3600..3899 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 298 |
| Unchecked, skipped | 2 (rows 3622, 3663) |
| Figure rows | 298 (75 figures, each opened: index.json entry and SVG) |
| Class A | 2 |
| Class B | 5 |
| Fixes written to fix-12.json | 7 |

No figure defects found: every SVG matches its index.json entry and the statements that use it.

## Class A

### 0acc88f3ce (row 3759, figure 959, answer FALSO)

- Statement: Il segnale raffigurato evidenzia il punto in cui finisce l'area destinata al parcheggio
- Old: A single side arrow only points to the parking area; it does not say the area ends there.
- New: The arrow points left, which marks where the parking area starts. The end is shown by an arrow pointing right or down.
- Reason: Old text said a single side arrow only points to the parking area. That is the wrong rule: on a horizontal plate a single left arrow means start and a single right arrow means end (figures 128 B, 130 B, 957). Figure 959 has a left arrow.

### 52a064e213 (row 3740, figure 954, answer VERO)

- Statement: Il segnale raffigurato vieta la sosta ai veicoli indicati
- Old: The parking ban applies to the vehicles indicated.
- New: The sign bans stopping, which also bans parking; the plate limits it to the articulated lorries shown.
- Reason: Old text called the sign a parking ban. Figure 954 is the no-stopping disc (red X), not the no-parking disc of figure 941; the statement is true because a stopping ban includes parking.

## Class B

### 59be55d0bc (row 3712, figure 964, answer FALSO)

- Statement: Il segnale raffigurato indica l’orario di apertura di una zona a traffico limitato
- Old: It concerns passing by pedestrians only, not the opening hours of a limited traffic zone.
- New: The sign marks a pedestrian path that applies on public holidays in the hours shown; it is not the opening time of a limited traffic zone.
- Reason: 'It concerns passing by pedestrians only' was unclear.

### 27f3bffde7 (row 3736, figure 961, answer FALSO)

- Statement: Il segnale raffigurato è riservato ai veicoli per il soccorso stradale
- Old: Nothing shows a reservation for recovery vehicles; the hours only limit when a sign applies.
- New: The crossed hammers mean working days, not recovery vehicles: the plate says when the parking sign applies.
- Reason: Old text did not say what the hammer symbol means, which is the trap.

### 1ef7d8f159 (row 3768, figure 956, answer FALSO)

- Statement: Il segnale raffigurato indica la fine della zona destinata al parcheggio
- Old: It shows continuation; the end of the parking zone has a different sign.
- New: Two opposite arrows mean the parking zone continues; its end is shown by a single arrow pointing right.
- Reason: 'A different sign' was vague; the difference is in the plate.

### 0220646c3f (row 3872, figure 139, answer VERO)

- Statement: Il pannello integrativo raffigurato indica che in caso di pioggia si può trovare del fango sulla strada
- Old: It indicates mud may be on the road after rain.
- New: It indicates there may be mud on the road when it rains.
- Reason: Old text said 'after rain'; the statement says in case of rain.

### 763fddbcb8 (row 3690, figure 121, answer VERO)

- Statement: Il pannello integrativo raffigurato, posto sotto un segnale di obbligo o divieto, indica la distanza dalla quale inizia la prescrizione
- Old: Under a mandatory or prohibition sign, it says from what distance the requirement begins.
- New: Under a mandatory or prohibition sign, it gives the distance from the sign to the point where the requirement starts.
- Reason: 'From what distance the requirement begins' was unclear.

## Notes

- 52a064e213 is classed A on the figure-detail rule (wrong sign named); the old text did not contradict the answer.
- The title element of content/fig/968.svg still says 'Discesa pericolosa' while the drawing and index.json show an ascent. Not a Why defect and no statement depends on it; left for the figure owner.

## Verification

Second SME pass. Each fix was read again against the statement, the answer, the Italian Why and the rendered SVG. All 73 figures in the range were rendered and looked at (the table above says 75; the range holds 73 distinct figures).

| Count | Value |
|---|---|
| Fixes re-checked | 7 |
| Wrong fixes | 0 |
| Unchanged entries re-checked | 291 (all checked rows in the range, not only 40; every one is a figure row) |
| Missed Class A | 0 |
| Class B added | 1 |
| Final Class A | 2 |
| Final Class B | 6 |
| Entries in fix-12.json | 8 |

### Fixes re-checked

- 0acc88f3ce (figure 959): fix kept. The SVG arrow sits at the left end and points left. Left arrow = start agrees with figure 128 B (row 3758) and with the right arrow = end of figures 957, 952, 915 and 130 B. Class A stands.
- 52a064e213 (figure 954): fix kept. The disc has the red X (no stopping), unlike figure 941. Class A stands on the figure-detail rule.
- 59be55d0bc, 27f3bffde7, 1ef7d8f159, 0220646c3f, 763fddbcb8: fixes kept; each agrees with the figure (964 cross, 961 hammers, 956 two arrows, 139 rain, 121 no arrows) and with the answer.

### Added

#### f3a8399814 (row 3665, figure 295, answer FALSO), Class B

- Statement: Il delineatore raffigurato indica una curva pericolosa a sinistra
- Old: The arrows show a bend to the right, not to the left.
- New: The arrow points right, so the bend is to the right, not to the left.
- Reason: Figure 295 has one chevron, not several. Direction and answer were already right, so not Class A.

### Notes

- content/fig/index.json, figure 959: mustShow and note say the left arrow gives the "direction of the parking area". By figure 128 B it marks the start. No statement depends on it; left for the figure owner, together with the title of 968.svg.
- Direction-dependent figures checked on the render: 293 (left), 295 (right), 299 (down-right), 288 (lorry under the right arrow), 289 (yellow), 290 (white left, red right), 968 (wedge rising to the right), and all start, continuation and end panels.
