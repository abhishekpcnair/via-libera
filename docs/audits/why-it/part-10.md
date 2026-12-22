# D-13 audit of the Italian Why, part 10

## Scope

- `content/quiz.json` "q", rows 3000..3299 (0-based), only rows with checked=1: 296 rows (rows 3032, 3162, 3223, 3277 have checked=0 and are out of scope).
- Text audited: `content/lang/it/why.json[qid]`. All 296 rows have a Why.
- Every entry was read against its statement and answer, not a sample.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 0 |
| B (unclear Italian or different statement) | 0 |
| C (style only, not fixed) | 7 |
| No finding | 289 |

Fixes written to `fix-10.json`: 0 (the file is an empty object).

## Figure rows checked

All 296 rows have a figure. 32 figures, each opened in `content/fig/index.json` (it/en alt, mustShow) and as SVG:
272, 253, 254, 282, 166, 167, 168, 169, 170, 171, 172, 214, 173, 174, 182, 183, 186, 187, 189, 193, 194, 197, 200, 207, 210, 216, 217, 218, 219, 220, 224, 225.

Points verified against the SVG where the Why describes the drawing:

- 272: orange panel, black TAXI, no lights.
- 253, 254: blue service sign, white square, black handset / black pump with hose; no cross-out bar, no GPL text.
- 282: yellow ground, straight arrow with the bypass loop on the right, works triangle on the main route, NOVARA, lower plate "2 km" between two up arrows (length of the detour).
- 166: white panel, SS 32 SORA NAPOLI box above the straight arrow, right branch to "centro" (bull's-eye) and "stazione" (train); no P, no level-crossing symbol.
- 167: lower (first) junction has the right arrow to via Gemona and the no-entry disc on the left; upper (second) junction goes left to ospedale and the AUSTRIA box, right to centro and the TRIESTE box.
- 168: ring with three exits; right (first) to the blue S.LAZZARO / SS9 FORLI' box, straight (second) to the green tangenziale / autostrade box, left to Mazzini, Bologna, centro.
- 169: no-lorries disc on the straight arrow (PESCARA, AVEZZANO, centro), left arrow to green A24 ROMA - L'AQUILA; no bus symbol, no mass figure.
- 170: blue panel, PORTO TORRES straight, right branch to S. GIOVANNI with the steam-train triangle, brown nuraghe Speranza box on the left.
- 171: blue panel, dashed lane line, BARI with left-turn arrow in the left lane, PESCARA with straight arrow in the right lane.
- 172: white panel, two dashed lane lines, TERNI left, SS 4 Salaria and brown Terminillo in the middle, centro and via Cintia right; no distances.
- 214, 210: white bed and red cross on blue with arrow to the left / red cross on white with arrow to the right; in both the arrow is below the symbol.
- 173: green panel, A1 BOLOGNA with the straight arrow, left arrow to the white box with aeroplane and Linate; no distance.
- 174: white panel, MILANO above the straight arrow, right branch to centro with bull's-eye.
- 182: "uscita FROSINONE" header, blue panel of places served, Circeo and Campocatino on brown, "500 m" plate below.
- 183: MONTECOMPATRI crossed by the red bar, blue panel with S. CESAREO 7 (first row), FROSINONE 63, NAPOLI 190.
- 186: "area pedonale", blue disc with pedestrian, panel with four rows (disabled, police/ambulance/fire in emergency, goods with hours, residents).
- 187: "zona traffico limitato", red-ring disc, panel with three admitted rows (disabled, police/emergency, goods with hours) and no residents row, so the Why of 7230a984ad and 10211a445b list the right categories.
- 189: green "aperto" panel, chained tyre inside a blue disc (obligation).
- 193: red "chiuso" panel, winter tyre and chained tyre with no blue disc (advice), "fino a ... TRAFOI" panel at the bottom.
- 194: tall blue rectangle, two carriageways and the overpass bar, no red bar.
- 197: I oval, ITALIA, flag; 50 with town skyline in the first row, 90 with the skyline crossed in red, 110 with the blue road symbol, 130 with the green one.
- 200: green shield, A25.
- 207: white plate TARANTO, no arrow, no red bar.
- 216: blue waves on the brown panel, plate "fiume Arno".
- 217: brown panel with the i and the bed, "150 m" plate, no red cross.
- 218: blue square, white triangle, pedestrian on stripes.
- 219: two children with schoolbags on orange.
- 220: white SOS on red.
- 224, 225: white stem with red bar on top / straight road on the left with the right branch closed by a red bar.

## Class A

None.

## Class B

None.

## Class C (not fixed)

- 21cdcd7c11 (fig. 170) and 8b04bbd398 (fig. 173): "scritta/scritto sulla freccia diritta"; the name is above (170) or beside the head of (173) the straight arrow. "sopra la freccia" / "accanto alla freccia" would be more exact; the meaning is clear.
- 5e9437a1e4, 99f0be80c2, 5657acfa45 (fig. 167): "divieto di accesso" for the red disc with the white bar; the Codice name is "senso vietato". Same wording as the figure alt, and the conclusion (no left turn at the first junction) is right.
- c82c803250 (fig. 193): "la strada fino a Trafoi è difficile" is an inference from the advised chains, not something written on the sign; the conclusion (prudence) is right.
- 2277d0de4d (fig. 193): "i pneumatici" where the statement has "gli pneumatici"; both forms are in use.

## Verification

Second SME pass on rows 3000..3299.

### How the figures were seen

All 32 SVG files of the range were rendered in a browser (four sheets of eight) and read next to the statements, the answers and the Italian Why. `content/fig/index.json` (it alt, mustShow) was read as well.

### Fixes re-checked

- `fix-10.json` holds no fixes (empty object), so there was nothing to re-check: 0 re-checked, 0 wrong.
- The file is unchanged.

### Unchanged entries checked

All 296 in-scope Why were read once against statement and answer. 44 of them, covering every one of the 32 figures, were checked point by point against the rendered drawing:

| Fig. | Rows (qid) | Point checked |
|---|---|---|
| 272 | 3001 (32aaae576f) | plain orange panel, no lights |
| 253 | 3006 (53001e01e7), 3010 (da8b67c537) | blue service sign, handset, no red bar |
| 254 | 3021 (3f3e4863b2) | pump with hose, no GPL text |
| 282 | 3027 (ea61a55c03), 3033 (637ed8c8bd) | "2 km" between two up arrows is the length of the detour |
| 166 | 3037 (7aa7e365ae), 3045 (4ae7333e36) | stazione with train symbol on the right branch, no level-crossing symbol |
| 167 | 3047 (5e9437a1e4), 3052 (99f0be80c2) | red disc on the left of the lower (first) junction; AUSTRIA on the left of the upper (second) |
| 168 | 3061 (942c75cc6a), 3062 (585185788f) | right exit to SS9 FORLI', straight exit to tangenziale |
| 169 | 3071 (5d5648a788), 3075 (2fa73136e7) | no-lorries disc on the straight arrow, no mass figure, no bus |
| 170 | 3085 (dfd5b40406) | steam-train triangle on the right branch |
| 171 | 3095 (70fd1a2c28) | dashed lane line |
| 172 | 3104 (39dbbce476), 3112 (10045584a4) | brown Terminillo in the middle lane, dashed lines |
| 214 | 3115 (e47c5229f7) | arrow below the bed and cross, pointing left |
| 173 | 3123 (21db84436f) | left arrow to the aeroplane and Linate box |
| 174 | 3132 (1c536b74df) | MILANO above the straight arrow |
| 182 | 3145 (c053254ded), 3146 (42d8748c39) | Circeo and Campocatino on brown, "500 m" plate |
| 183 | 3153 (9bb4eb5004), 3160 (3265c458c6) | S. CESAREO 7 in the first row, NAPOLI 190 |
| 186 | 3166 (cf43e3cf4c) | goods row with hours |
| 187 | 3175 (7230a984ad), 3180 (10211a445b) | three admitted rows, no residents row |
| 189 | 3188 (2e93af22ba) | chained tyre inside a blue disc |
| 193 | 3194 (7f4e5f59aa), 3199 (a8a0ed83f5) | two tyre symbols with no blue disc, "fino a TRAFOI" |
| 194 | 3203 (f4a6ffdf82) | two carriageways and overpass bar |
| 197 | 3213 (d32d7dcb0a), 3214 (f7b23de4dc) | 90 with the crossed skyline, 110 with the blue road symbol |
| 200 | 3224 (7ec513a0e5) | green shield A25 |
| 207 | 3237 (71068b10e4) | no arrow |
| 210 | 3240 (1ecf950142) | arrow below the red cross, pointing right |
| 216 | 3253 (c228e49cc7) | waves and "fiume Arno" plate |
| 217 | 3258 (49f43dcde4) | i and bed on brown, "150 m", no red cross |
| 218 | 3262 (45152b6378) | blue square, white triangle, pedestrian on stripes |
| 219 | 3270 (cf4ee53a52) | two children with schoolbags on orange |
| 220 | 3282 (ecd37ed95c) | white SOS on red, no handset |
| 224 | 3285 (449b15c500) | white stem, red bar on top |
| 225 | 3295 (c5de9d3d07) | straight road on the left, right branch closed by the red bar |

### Result

- Class A misses found: 0. No fix added.
- Every Why checked agrees with the answer, states the right rule and describes the drawing as it is drawn.
- The seven Class C notes of the auditor are confirmed as style only. The two "sulla freccia diritta" cases (170, 173) do not misdescribe the figure in a way that changes the reading: the name sits at the head of the straight arrow.
- Rows 3032, 3162, 3223, 3277 (checked=0) have no Why and stay out of scope.

### Counts

| Item | Count |
|---|---|
| Fixes re-checked | 0 |
| Fixes found wrong and corrected | 0 |
| Unchanged entries checked against the figure | 44 |
| New Class A fixes added | 0 |
