# DEF-28 English Why audit, part 14

Scope: quiz.json rows 4200..4499 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 296 |
| Unchecked, skipped | 4 (rows 4230, 4317, 4376, 4497) |
| Figure rows | 23 (11 figures, each opened: index.json entry and SVG) |
| Class A | 4 |
| Class B | 6 |
| Fixes written to fix-14.json | 10 |

Figures opened: 676, 40, 554, 502, 559, 601, 602, 599, 558, 562, 552. No figure defects found: every SVG matches its index.json entry and the statements that use it.

## Class A

### e05735b3e6 (row 4379, no figure, answer FALSO)

- Statement: Il carico deve essere sistemato sugli autoveicoli in modo da sporgere dalla parte anteriore del veicolo di più dei tre decimi della sua lunghezza
- Old: The front overhang is much more limited; only the rear may reach three tenths of the length.
- New: The load may not stick out at the front at all. Only at the rear may it overhang, by up to three tenths of the vehicle's length.
- Reason: Old text said the front overhang is 'much more limited', which implies some front overhang is allowed. The rule is that the load may not project beyond the front of the vehicle; only the rear overhang (up to three tenths) is permitted.

### 5afaaf4fdc (row 4406, no figure, answer FALSO)

- Statement: Quando, giunti in prossimità di un incrocio, ci accorgiamo di aver sbagliato la corsia di preselezione cerchiamo di retrocedere, con prudenza, fino al punto in cui cessano le strisce continue di corsia
- Old: Reversing on a road is dangerous and forbidden; never reverse to correct a wrong lane choice.
- New: Reversing near a junction with traffic behind you is dangerous. Do not go back to correct a wrong lane; follow the direction your lane allows.
- Reason: Old text said reversing on a road is forbidden. That is the wrong rule: reversing is allowed with care (the same chapter has vehicle S reversing out of a parking bay, figure 676). It is wrong here because of the junction and the traffic behind.

### 7f516abc08 (row 4471, figure 559, answer FALSO)

- Statement: Su una strada a due carreggiate separate, in figura, si deve percorrere la carreggiata di destra per la marcia normale e quella di sinistra per il sorpasso
- Old: Both lanes of a carriageway are for normal driving; you use the right-hand lane and overtake on the left lane of the same carriageway.
- New: The left carriageway carries traffic in the opposite direction. You stay on the right-hand carriageway and overtake using the lanes further left on that same carriageway.
- Reason: Old text spoke of 'both lanes of a carriageway'. Figure 559 shows three lanes on each carriageway, and the old text did not say why the statement is false: the left carriageway is for the opposite direction.

### 432ab0342d (row 4473, no figure, answer FALSO)

- Statement: Nelle strade a quattro carreggiate separate, quelle centrali sono riservate al sorpasso
- Old: The central carriageways are not reserved for overtaking; you keep to the right-hand one in your direction.
- New: The central carriageways are not reserved for overtaking. They carry normal traffic, and you overtake within the carriageway you are on.
- Reason: Old text said you keep to the right-hand carriageway in your direction. No such rule exists for four carriageways: the central ones are ordinary running carriageways (normally for through traffic), so the old reason stated a wrong rule.

## Class B

### 0989a64c42 (row 4257, no figure, answer VERO)

- Statement: La distanza minima di sicurezza se si viaggia a 30 km/h è di circa 9 metri
- Old: At 30 km/h you cover about 8 m per second; the minimum distance is about 9 m.
- New: At 30 km/h you cover about 8.3 m in one second of reaction time; the quiz rounds this up to about 9 m.
- Reason: Old text gave 8 m and 9 m in one sentence without linking them.

### 1c3888519b (row 4394, no figure, answer FALSO)

- Statement: L'uso corretto della strada comporta che si proceda a velocità elevata per non creare intralcio
- Old: High speed is dangerous; you adjust speed to conditions, and travel too fast is itself a danger.
- New: High speed is dangerous. You match your speed to the conditions; you do not speed up to keep out of the way.
- Reason: 'travel too fast is itself a danger' was not clear English.

### c573683a0c (row 4433, no figure, answer FALSO)

- Statement: Quando ad un incrocio urbano, al segnale di via libera, il veicolo che precede tarda a riprendere la marcia, è opportuno tirare il freno a mano e scendere per cercare un agente del traffico che prenda i dovuti provvedimenti
- Old: Do not apply the handbrake and leave; just wait patiently, as you may be blocking the junction.
- New: Do not leave your vehicle to look for an officer: an empty car blocks the junction. Wait patiently.
- Reason: Old text did not say clearly what blocks the junction.

### f505e79e62 (row 4434, no figure, answer FALSO)

- Statement: Quando ad un incrocio urbano, al segnale di via libera, il veicolo che precede tarda a riprendere la marcia, è opportuno cercare di sgombrare al più presto la carreggiata, anche invertendo il senso di marcia
- Old: Reversing direction is unnecessary and dangerous; the correct choice is to wait patiently.
- New: A U-turn here is unnecessary and dangerous; the correct choice is to wait patiently.
- Reason: 'Reversing direction' could be read as driving in reverse; the statement means a U-turn.

### db6b682ec8 (row 4444, no figure, answer FALSO)

- Statement: Allorché di notte, su strada extraurbana, incrociamo un veicolo con fari a luce abbagliante accesi, occorre cercare di ripararsi gli occhi con le mani
- Old: Shielding your eyes with your hands takes them off the wheel; instead look away from the beam.
- New: Covering your eyes means taking your hands off the wheel; look away from the beam instead.
- Reason: 'takes them off the wheel' was ambiguous (eyes or hands).

### f34f0b52ff (row 4495, figure 552, answer VERO)

- Statement: Su carreggiate a tre corsie per senso di marcia, come in figura, i veicoli a motore devono, di norma, percorrere la corsia più libera a destra
- Old: On three lanes per direction motor vehicles normally use the free right-hand lane.
- New: With three lanes per direction you normally use the free lane furthest to the right; the other lanes are for overtaking.
- Reason: 'the free right-hand lane' did not carry the meaning of 'la corsia più libera a destra'.

## Verification

Second SME pass. Each fix was read again against the statement, the answer, the Italian Why and, for figure rows, the rendered SVG. All 11 figures in the range were rendered and looked at, and each index.json entry was read.

| Count | Value |
|---|---|
| Fixes re-checked | 10 |
| Wrong fixes | 0 |
| Unchanged entries re-checked | 286 (all checked rows in the range, not only 40; includes all 21 unchanged figure rows) |
| Missed Class A | 0 |
| Class B added | 1 |
| Final Class A | 4 |
| Final Class B | 7 |
| Entries in fix-14.json | 11 |

Final Class B is 7, one above the D-13 limit of 6 in 300. The Tester and the PO should see this.

### Fixes re-checked

- e05735b3e6 (row 4379): fix kept. On motor vehicles the load may not project at the front; the rear limit is three tenths. Agrees with rows 4374 and 4376. Class A stands.
- 5afaaf4fdc (row 4406): fix kept. Reversing is not forbidden as such (rows 4341 to 4350, 4418). The new text gives the reason that applies here. Class A stands.
- 7f516abc08 (row 4471, figure 559): fix kept. The render shows a green median and three lanes on each carriageway, so "both lanes" misdescribed the figure. Class A stands.
- 432ab0342d (row 4473): fix kept. With four carriageways two serve each direction, so "keep to the right-hand one" was not the rule. Class A stands.
- 0989a64c42, 1c3888519b, c573683a0c, f505e79e62, db6b682ec8: fixes kept; each agrees with the statement, the answer and the Italian Why.
- f34f0b52ff (row 4495, figure 552): fix kept. The render shows one carriageway, a double solid centre line and three lanes per direction.

### Added

#### 5dc044623c (row 4340, no figure, answer FALSO), Class B

- Statement: Se il veicolo che precede è un autocarro, si deve diminuire la distanza di sicurezza, in quanto i veicoli pesanti hanno uno spazio di frenatura molto più lungo rispetto agli altri veicoli
- Old: Heavy vehicles brake over longer distances, so you should increase, not reduce, the distance.
- New: Behind a lorry you increase the distance, not reduce it: it hides the road ahead, so you see a danger later.
- Reason: The old reason does not follow. A longer braking distance of the vehicle ahead is not why you keep further back. The Italian Why gives the real reason: the lorry blocks the view. The answer was right, so not Class A.

### Notes

- Figure rows checked on the render: 676 (S nose-in in a slanted bay, rear to a two-way road), 40 (give way triangle, point down), 554 (three lanes C, B, A), 502 (two lanes, broken centre line), 559 (two carriageways, three lanes each), 558 (two carriageways, lanes A and B), 562 (three carriageways, centre one two-way), 552 (three lanes per direction), 601 (N and A leave the centre on their right), 599 (A and G go round the centre), 602 (H goes round the centre). The roundabout signs of 602 were confirmed in the SVG source (two blue discs with three arrows); the renderer used here drew them as plain blue discs.
- Row 4220 (7b188c0639), not counted: "single-carriageway" stands for "a una corsia per senso di marcia". The statement carries the exact condition and the answer is not affected.
