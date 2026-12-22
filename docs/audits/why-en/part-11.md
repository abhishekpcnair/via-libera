# DEF-28 audit of the English Why, part 11

Scope: rows 3300..3599 of content/quiz.json (checked=1 only), chapters 7 and 8, all with a figure.
Every figure in scope was opened (index.json entry and SVG): 225, 226, 228, 230, 231, 236, 238, 239, 240, 242, 243, 245, 247, 248, 250, 256, 265, 270, 273, 252, 163, 164, 284, 144, 251, 275, 276, 278, 279, 280, 283, 285, 288.

## Counts

| Item | Count |
|---|---|
| Entries checked | 298 |
| Class A (contradicts answer, wrong rule, wrong figure detail) | 1 |
| Class B (unclear English or explains another statement) | 15 |
| Fixes written to fix-11.json | 16 |
| No change needed | 282 |

Rows 3327 and 3595 are checked=0 and were skipped.

## Class A

### 1741bf2cea (row 3308, figure 226, VERO)

- Statement: Il segnale raffigurato consente, sulle strade extraurbane, di viaggiare a 70 km/h
- Old: A recommendation of 70 is allowed out of town.
- New: The 60 on the sign is only advice, not a limit, so 70 km/h is still allowed on out-of-town roads where the speed limit is higher.
- Reason: The old text spoke of 'a recommendation of 70'. The figure shows 60; 70 km/h is allowed because the sign is advisory, not because 70 is recommended.

## Class B

### 4b43e4ee48 (row 3305, figure 226, VERO)

- Statement: Il segnale raffigurato consente di viaggiare a 50 km/h
- Old: It permits 50 km/h; it is only a recommendation.
- New: The sign advises not to exceed 60 km/h, so driving at 50 km/h is fine.

### 0c7c0eb60e (row 3306, figure 226, VERO)

- Statement: Il segnale raffigurato può essere abbinato con un pannello che indica la lunghezza del tratto di strada dove si consiglia di non superare la velocità indicata
- Old: A plate can give the length of stretch where the speed is recommended.
- New: A plate under the sign can give the length of the stretch of road where the speed is recommended.

### feea597544 (row 3328, figure 230, VERO)

- Statement: Il segnale raffigurato ricorda di non sostare e di non fermarsi in galleria, salvo diversa segnalazione
- Old: Do not park or stop in a tunnel unless signalled.
- New: The sign reminds you not to stop or park in the tunnel, unless other signs say you may.

### 1a3a5852ee (row 3356, figure 238, VERO)

- Statement: Il segnale raffigurato consente la svolta a destra
- Old: Right turn is allowed; the route to the left goes via it.
- New: The sign only says the direct left turn is not possible; turning right at the junction is still allowed.

### 8c1fae40f8 (row 3437, figure 250, FALSO)

- Statement: Il segnale raffigurato preannuncia l'obbligo di svoltare subito a destra per i veicoli rappresentati
- Old: It is advice, not an obligation, and is not 'subito'.
- New: It is an advance notice of a recommended diversion: advice, not an obligation, and the turn is further ahead, not immediate ('subito').

### ec216a36e2 (row 3456, figure 265, FALSO)

- Statement: Il segnale raffigurato indica che è possibile iniziare a sostare dalle ore 8.45
- Old: 45 is a bus line, not a time.
- New: 8 and 45 are the numbers of the bus lines that stop nearby, not a time of day.

### 82c9daca34 (row 3467, figure 273, VERO)

- Statement: Il segnale raffigurato indica impianti che consentono, ai veicoli che hanno i servizi igienico-sanitari, lo scarico dei residui organici e delle acque bianche e sporche
- Old: They discharge organic waste and clean and dirty water.
- New: These facilities let vehicles with on-board toilets and sinks empty organic waste and clean and dirty water.

### a2cb174913 (row 3482, figure 163, VERO)

- Statement: Il segnale raffigurato si trova al confine di Stato con un Paese dell'Unione Europea
- Old: It stands at the EU border.
- New: It stands at the state border with another European Union country.

### 7dc7f3c183 (row 3490, figure 164, VERO)

- Statement: Il segnale raffigurato preavvisa confine di Stato con un Paese che fa parte dell'Unione Europea
- Old: It warns of an EU border ahead.
- New: It gives advance notice of the state border with another European Union country.

### 5a7b97d82d (row 3491, figure 164, VERO)

- Statement: Il segnale raffigurato è posto sulle strade che portano al confine di Stato con un Paese dell'Unione Europea
- Old: It is placed on roads leading to an EU border.
- New: It is placed on roads that lead to the state border with another European Union country.

### 591f66c025 (row 3493, figure 164, VERO)

- Statement: Il segnale raffigurato non obbliga ad arrestarsi per il controllo doganale al confine di Stato
- Old: You do not have to stop for customs at an EU border.
- New: At the border with another European Union country you do not have to stop for a customs check.

### 11dfdef246 (row 3498, figure 164, FALSO)

- Statement: Il segnale raffigurato obbliga ad arrestarsi per il controllo doganale all'ingresso nel territorio di un Paese europeo
- Old: No stop is required for customs at an EU border.
- New: At the border with another European Union country no stop for a customs check is required.

### c89f94485b (row 3525, figure 251, FALSO)

- Statement: Il segnale raffigurato obbliga gli autocarri a svoltare a destra
- Old: It advises, not requires.
- New: It only advises lorries to turn right; it does not oblige them.

### c02859c054 (row 3556, figure 279, VERO)

- Statement: Il segnale raffigurato indica il lato dal quale il veicolo su cui è posto deve essere sorpassato
- Old: The arrows show the side for overtaking.
- New: The arrow shows on which side you must pass the vehicle that carries the sign.

### 813bde895b (row 3560, figure 279, FALSO)

- Statement: Il segnale raffigurato indica di sorpassare l'ostacolo sulla sinistra
- Old: The sign shows the side to pass on; it is not necessarily the left.
- New: The arrow points down to the right: you pass the work vehicle on the right, not on the left.

## Notes

- Figure 279: the SVG arrow points down to the right, so the Why for 813bde895b now says "on the right" instead of "not necessarily the left".
- Figure 238: the route goes straight across the junction, then right round the block; the old Why for 1a3a5852ee said the route to the left goes via the right turn.
- Figures 163 and 164: "EU border" could be read as the outer border of the Union, where customs stops do apply; reworded to "border with another European Union country".

## Verification

Second SME pass, 2026-12-22. All 33 figures were rendered from the SVG files to PNG and viewed, and the index.json entries were read next to them.

### Fixes re-checked (16)

Each fix was read against the Italian statement, the answer key and the picture.

- Figure 226 (white 60 on a blue square): 4b43e4ee48, 0c7c0eb60e and 1741bf2cea are correct. The Class A rating of 1741bf2cea stands: the old text named a recommendation of 70, the sign shows 60.
- Figure 230: feea597544 is correct and keeps "salvo diversa segnalazione".
- Figure 238 (route goes straight over the cross street, then right three times round the block and out to the left): 1a3a5852ee is correct. The sign bans nothing, so the right turn stays allowed.
- Figure 250 (arrow up, then right; road train and articulated lorry): 8c1fae40f8 is correct.
- Figure 265 (P, bus, red discs 8 and 45): ec216a36e2 is correct.
- Figure 273: 82c9daca34 is correct.
- Figures 163 (ITALIA) and 164 (FRANCE, 1 km): a2cb174913, 7dc7f3c183, 5a7b97d82d, 591f66c025 and 11dfdef246 are correct.
- Figure 251 (yellow panel, arrow to the right, lorry): c89f94485b is correct.
- Figure 279 (one white arrow pointing down to the right): c02859c054 and 813bde895b are correct. "On the right" matches the picture and the FALSO answer.

Wrong fixes: 0. The fix file is unchanged.

### Unchanged entries checked for missed Class A

All 282 unchanged entries were read against the rendered figures. These 54, at least one per figure, were checked in detail against statement, answer and picture:

3300, 3303, 3310, 3313, 3316, 3324, 3326, 3332, 3342, 3345, 3352, 3362, 3364, 3367, 3375, 3382, 3385, 3389, 3395, 3396, 3399, 3404, 3406, 3411, 3421, 3433, 3436, 3445, 3449, 3452, 3458, 3461, 3465, 3477, 3485, 3489, 3492, 3500, 3503, 3505, 3508, 3520, 3521, 3535, 3539, 3551, 3562, 3564, 3567, 3571, 3578, 3581, 3590, 3596.

Figure details that the Whys rely on and that match the pictures:

- 242: the lorry ban disc is on the left arrow only.
- 243: 90 on the left lane, 60 on the middle lane, none on the right. The 50, 80 and 100 km/h Whys are right.
- 247 and 248: one lane to two, three lanes to two.
- 280: left lane closed, three lanes to two. 285: right lane closed, two lanes to one.
- 283: the 7t disc is on the straight route to Lucca, the bypass is on the right.
- 284: blue disc with a straight arrow, so the direction is compulsory, for the two vehicle types shown.
- 288: a car under each arrow, the lorry under the right arrow only.
- 144: "1° tornante".

Missed Class A: 0. No fixes added.

Not counted, for the editor: 3433 says "lorries" where the statement says road trains and articulated lorries, and 3500 leaves out "compulsory". Neither changes the meaning.

### Final counts

| Item | Count |
|---|---|
| Entries checked | 298 |
| Class A | 1 |
| Class B | 15 |
| Fixes in fix-11.json | 16 |
| Wrong fixes | 0 |
| Missed Class A | 0 |
