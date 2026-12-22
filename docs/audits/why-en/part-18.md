# DEF-28 English Why audit, part 18

Scope: quiz.json rows 5400..5699 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 286 |
| Unchecked, skipped | 14 (rows 5401, 5430, 5450, 5452, 5456, 5500, 5510, 5511, 5527, 5528, 5535, 5559, 5597, 5633) |
| Figure rows | 14 (5 figures: 279, 302, 303, 304, 305, each opened: index.json entry and SVG) |
| Class A | 3 |
| Class B | 5 |
| Fixes written to fix-18.json | 8 |

No figure defects found: every SVG matches its index.json entry and the statements that use it.

## Class A

### 28c1d51e0b (row 5501, no figure, answer FALSO)

- Statement: Chiunque non abbia potuto evitare la caduta o lo spargimento di materie pericolose deve, tra l'altro, eseguire segnali manuali atti a segnalare il pericolo, solo dalla parte dove è stato posto il segnale triangolare mobile di pericolo
- Old: Hand signals must warn on both sides, not only where the sign is.
- New: Hand signals are needed on the side where the triangle has not been placed; the triangle already warns the other side.
- Reason: Old text said hand signals must warn on both sides. Wrong rule: the manual signals cover the side without the triangle, as the sibling statement 542964bf0e (VERO) says.

### 142b1a263b (row 5625, figure 305, answer FALSO)

- Statement: Il pannello in figura deve essere applicato posteriormente agli autobus di massa totale superiore a 3,5 tonnellate
- Old: This panel is for lorries and trailers, not buses.
- New: This yellow panel with a red border goes on the rear of heavy trailers and semi-trailers, not on buses.
- Reason: Old text said the panel is for lorries and trailers. Figure 305 is the yellow, red-bordered trailer panel; lorries over 3.5 t use the striped panel of figure 304.

### fe1afa023a (row 5689, no figure, answer FALSO)

- Statement: L'obbligo di indossare il giubbotto ad alta visibilità si ha quando si sosta fuori dai centri abitati, mentre le bretelle retroriflettenti vanno indossate nelle aree urbane
- Old: The jacket or braces are used together whenever you leave the car on the road, in or out of town.
- New: Jacket and braces are alternatives that meet the same duty. No rule gives the jacket to out-of-town roads and the braces to towns.
- Reason: Old text said jacket or braces are 'used together' and apply 'in or out of town'. They are alternatives, and the duty is set for roads outside built-up areas, so the old text stated a wrong rule.

## Class B

### b1c29ba26f (row 5407, no figure, answer VERO)

- Statement: La sosta è vietata nei sottovia, sotto i sovrapassaggi, sotto i fornici e i portici, salvo diversa segnalazione
- Old: Underpasses, overpasses and arcades are no-parking zones unless signed.
- New: No parking in underpasses, under flyovers, or under archways and arcades, unless signs allow it.
- Reason: Old text listed 'overpasses' as the banned place; the statement is about parking under them, and fornici was dropped.

### 40ce6992a4 (row 5469, no figure, answer FALSO)

- Statement: La sosta di emergenza è l'interruzione della marcia dovuta ad esigenze della circolazione
- Old: That describes an 'arresto'; emergency parking concerns breakdown or illness.
- New: A halt required by traffic is an 'arresto' (a traffic halt). Emergency parking is for a breakdown or illness.
- Reason: The Italian term 'arresto' was used without saying what it means.

### ab8e0b20e3 (row 5514, no figure, answer FALSO)

- Statement: Di notte, quando mancano o sono insufficienti le luci posteriori di posizione, è obbligatorio presegnalare velocipedi, ciclomotori e motocicli fermi con il segnale triangolare mobile di pericolo anche nei centri abitati
- Old: The triangle rule for lights missing applies outside built-up areas, not in towns.
- New: Bicycles, mopeds and motorcycles do not have to use the triangle, and the rule applies only outside built-up areas.
- Reason: Old text explained only the built-up-area part and missed that the statement is about two-wheelers, which are exempt.

### 9a401831f5 (row 5589, no figure, answer FALSO)

- Statement: Il numero delle persone trasportabili sulle autovetture può raggiungere il massimo di dieci
- Old: The maximum depends on the registration document, not a fixed ten.
- New: A car has at most nine seats including the driver; the registration document gives the exact number.
- Reason: Old text ('not a fixed ten') left open that a car could carry ten or more.

### 9d521ae3db (row 5690, no figure, answer FALSO)

- Statement: Il giubbotto retroriflettente ad alta visibilità serve per chiedere aiuto agli automobilisti in transito
- Old: It is for being seen, not for asking for lifts.
- New: The jacket is for being seen on the road, not for asking passing drivers for help.
- Reason: Old text spoke of 'asking for lifts'; the statement is about asking for help.

## Verification

Second SME pass. Each fix was read against the statement, the answer, the Italian Why and, for figure rows, the rendered SVG. The five figures (279, 302, 303, 304, 305) were rendered to PNG and looked at, next to their index.json entries.

| Count | Value |
|---|---|
| Fixes re-checked | 8 |
| Wrong fixes | 0 |
| Unchanged entries re-checked | 278 (all checked rows in the range, not only 40; includes the 13 unchanged figure rows) |
| Missed Class A | 0 |
| Class B added | 0 |
| Final Class A | 3 |
| Final Class B | 5 |
| Entries in fix-18.json | 8 (file unchanged) |

### Fixes re-checked

- 28c1d51e0b (row 5501): fix kept. Hand signals cover the side without the triangle; agrees with 542964bf0e (row 5496, VERO). Class A stands.
- 142b1a263b (row 5625, figure 305): fix kept. The render is a plain yellow panel with a red border, the trailer and semi-trailer panel; the striped panel of figure 304 is the one for lorries over 3.5 t. Agrees with row 5622 and with the Italian Why. Class A stands.
- fe1afa023a (row 5689): fix kept. Jacket and braces are alternatives; the old "used together" stated a wrong rule. Class A stands.
- b1c29ba26f, 40ce6992a4, ab8e0b20e3, 9a401831f5, 9d521ae3db: fixes kept; each agrees with the statement and the answer. ab8e0b20e3 now names the two-wheeler exemption, and 9a401831f5 gives the nine-seat limit.

### Figure rows

- 302 (rows 5613 to 5616): square red and white diagonal stripes, four fixing holes. The Why texts call it the square panel for a rear projection. Correct.
- 304 (rows 5610, 5617, 5621, 5624): wide yellow and red striped strip. Why texts give lorries over 3.5 t and send projecting loads to the square red and white panel. Correct.
- 279 (row 5618): red and white chevrons, blue disc, white arrow down-right. The Why calls it the road-works vehicle panel and gives no direction. Correct.
- 305 (rows 5619, 5622): yellow field, red border. Why texts give trailers of road trains and articulated lorries. Correct.
- 303 (rows 5620, 5623): orange plate, 33 over 1203. Why texts give dangerous goods. Correct.

### Notes

- Counts confirmed from quiz.json: 286 checked rows, 14 of them with a figure, 14 unchecked rows skipped.
- Loose but not wrong, left unchanged: 5605 ("cars" for autoveicoli), 5522 (names the jacket only, not the braces), 5688 ("one for the driver"; the duty falls on whoever gets out).
