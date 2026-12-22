# English Why audit, part 04 (DEF-28)

Scope: quiz.json rows 1200..1499, checked=1 only. Chapter 2, figures 54-77 and 932.

## Counts

| | |
|---|---|
| Rows in range | 300 |
| Checked rows audited | 296 |
| Skipped (checked=0) | 4 (rows 1300, 1315, 1318, 1443) |
| Figure rows | 296 |
| Class A | 1 |
| Class B | 7 |
| Fixes in fix-04.json | 8 |

Every row has a figure. All 25 figures were checked against fig/index.json and the SVG (symbol, colours, printed values 70 m, 80, 6,5t, 2,30 m, 3,50 m, 10 m, labels A/B). No Why describes a figure detail that the drawing does not show.

## Class A

### accd67d85a (row 1248, fig 56, FALSO)
- Statement: Il segnale raffigurato consente il sorpasso tra autovetture se non vi è la striscia bianca continua
- Old: The sign alone bans overtaking motor vehicles, with or without a continuous line; only two-wheelers like motorcycles, mopeds and bicycles may be passed.
- New: The sign alone bans overtaking motor vehicles, with or without a continuous line. Only motorcycles, mopeds and vehicles without a motor (bicycles, carts) may be overtaken.
- Reason: Old text said only two-wheelers may be passed. Wrong rule: animal-drawn and hand-drawn vehicles may also be overtaken (rows 1237, 1241-1243 are VERO).

## Class B

### 0df81c3ccf (row 1225, fig 55, FALSO)
- Statement: Il segnale raffigurato è un DIVIETO DI TRANSITO
- Old: "Divieto di transito" is the empty red disc; this one has a white bar.
- New: "Divieto di transito" is the white disc with a red border and nothing inside; this sign is a red disc with a white bar, "senso vietato".
- Reason: "Empty red disc" could be read as the all-red disc shown here.

### 135e133b34 (row 1381, fig 65, FALSO)
- Statement: Il segnale raffigurato vale, per tutti i veicoli, durante le ore di mercato
- Old: It bans hand-drawn vehicles only, not at market hours.
- New: It bans only hand-drawn vehicles, and at all times; it is not a ban on all vehicles during market hours.
- Reason: Old wording "not at market hours" was unclear.

### 032830f5b6 (row 1385, fig 66, VERO)
- Statement: Il segnale raffigurato vieta il transito ai tricicli a motore
- Old: Motor tricycles are motor vehicles, so banned.
- New: The sign covers motor tricycles along with cars, buses and lorries; only two-wheelers (motorcycles, mopeds) stay allowed.
- Reason: "Motor vehicles, so banned" would also ban motorcycles, which this sign allows.

### 2732bbac09 (row 1388, fig 66, VERO)
- Statement: Il segnale raffigurato vieta il transito ai quadricicli a motore
- Old: Motor quadricycles are motor vehicles, so banned.
- New: The sign covers motor quadricycles along with cars, buses and lorries; only two-wheelers (motorcycles, mopeds) stay allowed.
- Reason: Same as above.

### 94da0dc07d (row 1448, fig 71, FALSO)
- Statement: Il segnale raffigurato è obbligatorio in corrispondenza degli accessi privati
- Old: This is a prohibition, not an obligation, and it is not tied to private entrances.
- New: There is no rule that puts this sign at private entrances; it is placed wherever agricultural machines must not pass.
- Reason: Old text read "obbligatorio" as the type of sign; the statement says the sign must be installed at private entrances.

### 5a6c230f01 (row 1464, fig 73, FALSO)
- Statement: In presenza del segnale raffigurato è consentito il transito ai veicoli che trasportano prodotti facilmente infiammabili, purché non esplosivi
- Old: The ban covers flammable products too, so only 'non-explosive' is not enough to pass.
- New: The ban covers easily flammable products too, even when they are not explosive.
- Reason: Old sentence was hard to follow.

### f4082cde89 (row 1474, fig 74, FALSO)
- Statement: Il segnale raffigurato vieta il transito alle cisterne vuote
- Old: The ban depends on the cargo, not on whether a tank is empty.
- New: An empty tank carries nothing that can pollute water, so it is not banned.
- Reason: Old text did not say why an empty tank may pass.

## Notes

- Fig 66 (no autoveicoli): several Whys say "X are motor vehicles, so banned" for taxis, buses and lorries. True for those, left as is; the two rows where the reason mattered (tricycles, quadricycles) are fixed.
- Fig 70: rows 1434 and 1435 say "it bans trailers"; the ban is on motor vehicles towing a trailer. Clear enough in context, not changed.

## Verification

Second SME pass on rows 1200..1499. Two entries in fix-04.json were corrected.

How the figures were seen: the SVG source of figures 54, 55, 56, 57, 58, 60, 66, 68, 69, 70, 75, 76, 77 and 932 was read (shapes, fills, text), together with content/fig/index.json for all 25 figures. The pictures were not rendered. Figure 54 is a white disc with a red border and nothing inside; 55 a full red disc with a white bar; 57 prints "70 m", 58 "80", 69 "6,5t", 75 "2,30 m", 76 "3,50 m", 77 "10 m"; 60 and 68 print no number; 932 has disc A (red car left, black car right) and panel B with an up arrow and a down arrow.

### Fixes re-checked (8)

| Row | qid | Answer | Result |
|---|---|---|---|
| 1225 | 0df81c3ccf | FALSO | Correct. Matches figures 54 and 55. |
| 1248 | accd67d85a | FALSO | Correct. Agrees with rows 1237 and 1240 to 1243 (VERO). |
| 1381 | 135e133b34 | FALSO | Correct. |
| 1385 | 032830f5b6 | VERO | Wrong, corrected. "Only two-wheelers (motorcycles, mopeds) stay allowed" contradicts row 1389 (VERO: vehicles without a motor may pass). It is the same error that made row 1248 Class A. |
| 1388 | 2732bbac09 | VERO | Wrong, corrected. Same sentence, same reason. |
| 1448 | 94da0dc07d | FALSO | Correct. |
| 1464 | 5a6c230f01 | FALSO | Correct. |
| 1474 | f4082cde89 | FALSO | Correct. |

Corrected text:

- 032830f5b6: The sign bans motor tricycles along with cars, buses and lorries. Motorcycles, two-wheeled mopeds and vehicles without a motor are not banned.
- 2732bbac09: The sign bans motor quadricycles along with cars, buses and lorries. Motorcycles, two-wheeled mopeds and vehicles without a motor are not banned.

The new text agrees with rows 1386, 1387 and 1389 (VERO) and with 1390 and 1393 (FALSO).

Wrong fixes: 2.

### Unchanged entries checked

All 288 unchanged checked rows are figure rows. Each was read against statement, answer and figure description (more than the 40 asked for).

Missed Class A: 0. Points looked at closely and found correct:

- Fig 56 (1226 to 1260): motorcycles, mopeds and vehicles without a motor may be overtaken; the ban binds every driver, a motorcyclist included (1244, 1254).
- Fig 60 (1309 to 1324): the ban is for goods vehicles over 3.5 t and covers overtaking motorcycles too (1316 VERO, 1317 and 1319 FALSO); buses, cars and motorhomes are not covered.
- Fig 57 and 58: 70 is a minimum distance in metres, 80 a maximum speed in km/h; no Why swaps them.
- Fig 63 to 65: pedal quadricycles and tandems are banned with bicycles (1352, 1353); mopeds pass under 63 and 64 (1351, 1369).
- Fig 68 and 69: goods vehicles only; buses and motorhomes pass; no Why says a number is printed on figure 68.
- Fig 70: carrello-appendice passes (1429), caravan and boat trailer do not (1432, 1436).
- Fig 75 to 77: a vehicle exactly at the limit may pass (1479, 1490, 1499); height is from the road surface (1487, 1496).
- Fig 932 (1228): the Why does not describe the panel wrongly.

Not Class A, left for a later pass:

- 1260: the Why says "They are motor vehicles"; the statement says only "veicoli". The answer and the conclusion are right.
- 1392, 1394, 1395: "X are motor vehicles, so banned" (already in the Notes above).

### Final counts

| Item | Count |
|---|---|
| Checked rows audited | 296 |
| Class A | 1 |
| Class B | 7 |
| Entries in fix-04.json | 8 |
| Wrong fixes corrected | 2 |
| Missed Class A added | 0 |
