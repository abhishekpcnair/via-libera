# DEF-28 English Why audit, part 21

Scope: quiz.json rows 6300..6599 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 289 |
| Unchecked, skipped | 11 (rows 6304, 6315, 6324, 6326, 6329, 6338, 6351, 6391, 6457, 6458, 6459) |
| Figure rows | 0 |
| Class A | 0 |
| Class B | 6 |
| Fixes written to fix-21.json | 6 |

No row in this range has a figure, so no SVG check applied. Every checked entry has a Why text (0 missing).

## Class A

None. No Why in this range contradicts its answer or states a wrong rule.

## Class B

### 607af456c7 (row 6335, no figure, answer FALSO)

- Statement: Circolare con un’autovettura dotata di otto posti compreso il conducente con patente di categoria C comporta una perdita di punti sulla patente
- Old: A C licence covers more than an 8-seat car, so there is no offence.
- New: A car with eight seats including the driver is a category B vehicle, and a C licence holder also holds B, so there is no offence and no points are lost.
- Reason: Old text ('A C licence covers more than an 8-seat car') did not say why there is no offence.

### c868c62680 (row 6408, no figure, answer FALSO)

- Statement: In presenza di tratti di strada ghiacciati è opportuno non usare le catene, ma gomme chiodate sulle ruote anteriori
- Old: Chains or winter tyres suit ice; studded tyres only on front wheels is not the advice.
- New: Studded tyres must be fitted on all the wheels, never only on the front ones, and chains are suitable on ice, so the advice is wrong.
- Reason: Old text was hard to follow and did not state that studded tyres go on all wheels.

### 10bafc7783 (row 6431, no figure, answer FALSO)

- Statement: Dopo un incidente stradale è obbligatorio, solo di notte, apporre il segnale mobile di pericolo in prossimità del veicolo
- Old: The statement is wrong: the sign is not limited to night use after an accident, and it is not an automatic duty in every case.
- New: 'Solo di notte' makes it false: outside built-up areas the triangle is also needed by day, whenever the stopped vehicle cannot be seen from far enough away.
- Reason: Old text was vague ('not an automatic duty in every case') and did not give the rule.

### 4b0c523680 (row 6433, no figure, answer FALSO)

- Statement: Dopo un incidente stradale, è obbligatorio segnalare il veicolo fermo con il segnale mobile di pericolo anche nei centri abitati
- Old: The statement overstates the rule: the portable danger sign is not simply compulsory after every accident, wherever you are. Use it as the rules require.
- New: The warning triangle is compulsory only outside built-up areas, so 'anche nei centri abitati' makes the statement false.
- Reason: Old text never said where the triangle is required; the learner could not tell why the statement is false.

### 8b8bbd9bdb (row 6445, no figure, answer FALSO)

- Statement: Quando si deve far scendere un passeggero, bisogna tenere presente che l'apertura della portiera di destra è priva di qualsiasi rischio e pericolo
- Old: 'Priva di qualsiasi rischio' is wrong: the right-hand door opens towards the kerb or traffic side too, and passing vehicles or cyclists can still be hit.
- New: 'Priva di qualsiasi rischio' is wrong: opening the right-hand door can still hit pedestrians, cyclists or obstacles on that side, so check before opening.
- Reason: Old text ('opens towards the kerb or traffic side too') was confusing.

### 2820d41de7 (row 6517, no figure, answer FALSO)

- Statement: Se un infortunato della strada ha un'abbondante emorragia esterna non si può assolutamente dargli da bere acqua
- Old: The word "absolutely" makes it false: the key actions are stopping the bleeding and calling for help; a blanket ban wording is the trap.
- New: 'Assolutamente' makes it false: a conscious person who has lost a lot of blood may be given a little water. Only an unconscious person must never be given a drink.
- Reason: Old text talked about 'a blanket ban wording' without saying whether water may be given.


## Verification

Second SME pass over rows 6300..6599.

- Fixes re-checked: 6 of 6 against statement and answer key. All 6 are correct and stay as written; fix-21.json is unchanged. Wrong fixes: 0.
  - 607af456c7: eight seats including the driver is within category B, and C requires B. Correct.
  - c868c62680: studded tyres go on all wheels; chains are suitable on ice. Correct.
  - 10bafc7783, 4b0c523680: the triangle is required outside built-up areas, by day too when the vehicle cannot be seen from far enough away (art. 162). Correct.
  - 8b8bbd9bdb: correct and clearer than the old text.
  - 2820d41de7: agrees with the answer key and with de7990820e (no drink for an unconscious person). Correct.
- Figures: no checked row in the range has a figure (the only figure rows, 6457, 6458 and 6459, are checked=0 and out of scope), so no SVG was opened.
- Unchanged entries re-checked for missed Class A: all 283 unchanged checked entries were read against statement and answer. The 40 recorded for the sample are rows 6302, 6305, 6306, 6311, 6313, 6327, 6328, 6331, 6332, 6333, 6336, 6337, 6341, 6348, 6349, 6352, 6358, 6371, 6380, 6384, 6387, 6402, 6406, 6429, 6436, 6437, 6447, 6448, 6449, 6460, 6484, 6486, 6493, 6501, 6508, 6539, 6547, 6552, 6575, 6598.
- Missed Class A: 0. No fix added.

Final counts for this part: checked 289, Class A 0, Class B 6, fixes 6, wrong fixes 0, missed A 0. Within the D-13 limits (A = 0, B at most 6 in 300).
