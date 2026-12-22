# D-13 audit of the Italian Why, part 04

## Scope

- `content/quiz.json` rows 1200..1499 (0-based), only rows with checked=1: 296 entries (4 unchecked rows skipped: e6d977c54c, d1831bdffd, 63f0fc31f0, f9df7f17a8).
- Text audited: `content/lang/it/why.json`, every entry in scope read against statement, answer and figure. None missing.
- Topic: chapter 2, prohibition signs (figures 54 to 77 and 932).

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear, or explains a different statement) | 1 |
| C (style only, not fixed) | 3 |
| Fixes written to `fix-04.json` | 1 |

## Figure rows checked

All 296 rows have a figure. 25 figures opened (index entry it/en/mustShow and the SVG): 54, 55, 56, 932, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77.

Every Why that describes the drawing matches the SVG: empty white disc (54), red disc with white bar (55), red and black cars (56), "70 m" with two cars (57), 80 without unit (58), horn with red bar (59), red lorry left (60), horse and cart (61), pedestrian (62), bicycle (63), rider (64), person pushing a cart (65), black car (66), bus (67), lorry without number (68), lorry with 6,5t (69), truck and trailer (70), tractor (71), orange panel (72), explosion (73), tank over blue waves (74), side triangles with 2,30 m (75), top and bottom triangles with 3,50 m (76), arrow with 10 m (77), panel B with two arrows (932). The "no time panel" claims (62, 63) agree with the figures.

## Class A

None.

## Class B

- **832d0aa4c6** (row 1260, fig 56, FALSO): "In presenza del segnale raffigurato è consentito il sorpasso dei veicoli che hanno segnalato l'intenzione di svoltare a destra"
  - Old: Perché anche questi sono veicoli a motore. Il segnale vieta di sorpassarli anche se svoltano a destra.
  - New: Perché il segnale non fa eccezioni per chi svolta a destra. I veicoli a motore non si possono sorpassare, anche se hanno messo la freccia a destra.
  - Reason: the old text starts from "anche questi sono veicoli a motore", which the statement does not say; the point is that the sign has no exception for a vehicle turning right.

## Class C (not fixed)

- c4a773b829, 1d82904dfa, 9bd595a522: "Il divieto vale anche per lui" for tandem, autobus turistico, scuolabus. Colloquial but clear.

## Notes

- Rule choices follow the ministerial answers: overtaking ban (56) excludes motocicli and ciclomotori a due ruote; fig 60 and 68/69 apply to goods vehicles only, so buses and autocaravan are outside; fig 66 covers tricicli and quadricicli a motore as autoveicoli. All are stated consistently with the answer column.

## Verification

Second SME pass on rows 1200..1499.

### How the figures were seen

- The 25 SVGs (54 to 77 and 932) were rendered to PNG and viewed, not read from the index text.
- Every drawing claim in the Italian Why matches the picture: empty disc (54), red disc with white bar (55), red and black cars (56), "70 m" over two cars (57), 80 (58), horn under a red bar (59), red lorry beside a black car (60), horse and cart (61), pedestrian (62), bicycle (63), rider on a motorcycle (64), person pushing a cart (65), black car (66), bus (67), lorry without number (68), lorry with 6,5t (69), lorry and trailer (70), tractor (71), orange panel (72), car with explosion (73), tank over blue waves (74), side triangles with 2,30 m (75), top and bottom triangles with 3,50 m (76), lorry over an arrow with 10 m (77), panel B with an up and a down arrow (932).

### Fixes re-checked

| Fix | Result |
|---|---|
| 832d0aa4c6 (row 1260, fig 56, FALSO) | Correct. Agrees with the answer and the sign. Kept as written. |

- Re-checked: 1. Wrong or still contradicting the answer: 0.

### Unchanged entries checked

All 295 unchanged checked rows were read against statement, answer and figure. The 45 below are the recorded sample, at least one per figure:

- fig 54: 1205, 1209
- fig 55: 1219, 1223
- fig 56: 1226, 1244, 1251
- fig 932: 1228
- fig 57: 1262, 1268
- fig 58: 1287, 1290
- fig 59: 1302, 1308
- fig 60: 1312, 1316, 1320
- fig 61: 1335, 1336
- fig 62: 1343
- fig 63: 1352
- fig 64: 1361, 1366
- fig 65: 1383
- fig 66: 1384, 1385, 1386, 1388, 1390, 1393
- fig 67: 1401
- fig 68: 1411
- fig 69: 1424
- fig 70: 1429, 1431
- fig 71: 1438, 1445
- fig 72: 1454
- fig 73: 1460, 1465
- fig 74: 1474
- fig 75: 1479, 1485
- fig 76: 1496
- fig 77: 1498

### Class A misses: 5 (all fig 66)

The Why said that motor tricycles and quadricycles are autoveicoli. That is a wrong rule, and the bank itself says the opposite: "I quadricicli non sono autoveicoli" is VERO (5ab7b9e572) and "Il triciclo a motore è un autoveicolo" is FALSO (81cfa96664). The polarity was right in all five, so the automatic check could not catch them. The sign bans autoveicoli and also tricicli and quadricicli a motore; the new text says so without calling them autoveicoli.

- **ebdf4b59ef** (row 1384, VERO): "Il segnale raffigurato vieta il transito a tutti gli autoveicoli"
  - Old: Perché il segnale con l'auto nera vieta il transito a tutti gli autoveicoli. Autovetture, autobus, autocarri, tricicli e quadricicli a motore non possono passare.
  - New: Perché il segnale con l'auto nera vieta il transito a tutti gli autoveicoli: autovetture, autobus, autocarri. Il divieto vale anche per i tricicli e i quadricicli a motore.
- **032830f5b6** (row 1385, VERO): "Il segnale raffigurato vieta il transito ai tricicli a motore"
  - Old: Perché i tricicli a motore sono autoveicoli. Il segnale vieta il loro transito.
  - New: Perché il divieto di questo segnale vale per gli autoveicoli e anche per i tricicli a motore. Il triciclo a motore non è un autoveicolo, ma qui non può passare.
- **2732bbac09** (row 1388, VERO): "Il segnale raffigurato vieta il transito ai quadricicli a motore"
  - Old: Perché i quadricicli a motore sono autoveicoli. Il segnale vieta il loro transito.
  - New: Perché il divieto di questo segnale vale per gli autoveicoli e anche per i quadricicli a motore. Il quadriciclo a motore non è un autoveicolo, ma qui non può passare.
- **3ab39e98fc** (row 1390, FALSO): "In presenza del segnale raffigurato è permesso il transito ai quadricicli a motore"
  - Old: Perché i quadricicli a motore sono autoveicoli. Il segnale vieta il loro transito.
  - New: Perché il divieto di questo segnale vale anche per i quadricicli a motore, anche se non sono autoveicoli. Quindi non possono passare.
- **f8aa44695f** (row 1393, FALSO): "In presenza del segnale raffigurato è permesso il transito a tutti i tricicli a motore"
  - Old: Perché i tricicli a motore sono autoveicoli. Il segnale vieta il loro transito.
  - New: Perché il divieto di questo segnale vale anche per i tricicli a motore, anche se non sono autoveicoli. Quindi non possono passare.

The auditor's note "fig 66 covers tricicli and quadricicli a motore as autoveicoli" is withdrawn: the scope of the sign is right, the classification is not.

### Other observations (not fixed)

- Class C: 6602c2f648 (row 1386) and e2be0be72d (row 1389) say the sign bans "solo gli autoveicoli". The conclusion is right for motorcycles and vehicles without a motor; the wording is loose next to the five fixes above.
- Outside this task: the English Why of ebdf4b59ef lists motor tricycles and quadricycles among "autoveicoli". Same error, to be fixed in the English audit. Not edited here.

### Counts after verification

| Item | Count |
|---|---|
| Fixes re-checked | 1 |
| Wrong fixes corrected | 0 |
| Class A misses added | 5 |
| Class A in rows 1200..1499 (was 0) | 5 |
| Class B | 1 |
| Fixes in `fix-04.json` | 6 |
