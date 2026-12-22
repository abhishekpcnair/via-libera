# DEF-28 English Why audit, part 20

Scope: quiz.json rows 6000..6299 (0-based), checked=1 only.

| Count | Value |
|---|---|
| Rows in range | 300 |
| Checked entries audited | 279 |
| Unchecked, skipped | 21 (rows 6034, 6037, 6125, 6148, 6160, 6179, 6203, 6207, 6208, 6209, 6213, 6235, 6244, 6257, 6260, 6274, 6278, 6284, 6292, 6293, 6294) |
| Figure rows | 0 (no row in this range has a figure) |
| Class A | 2 |
| Class B | 8 |
| Fixes written to fix-20.json | 10 |

Chapters covered: 18 (belts, child restraints, airbag, helmet, protective clothing) and 19 (documents, licence categories, withdrawal, review, revocation, suspension).

## Class A

### 93fbd5e778 (row 6163, no figure, answer FALSO)

- Statement: La patente di categoria A1 consente al conducente che ha meno di 18 anni di trasportare un passeggero, ma solo se lo stesso è maggiorenne
- Old: An A1 holder under 18 faces limits on passengers, and the passenger being an adult is not the exception the statement claims.
- New: An A1 holder may carry a passenger whenever the registration document provides a passenger seat; neither the rider being under 18 nor the passenger's age changes that.
- Reason: Old text said an A1 holder under 18 'faces limits on passengers'. That is the wrong rule: A1 starts at 16 and the only condition for a passenger is that the seat is provided on the registration document (art. 170). The statement is false because the adult-passenger condition does not exist.

### b15af12c02 (row 6199, no figure, answer FALSO)

- Statement: Il titolare della patente di categoria B1 che intende conseguire la patente di categoria B dovrà sostenere solo un esame teorico integrativo
- Old: B1 to B means more than a short theory exam: a full new licence path is needed.
- New: A B1 holder who wants B takes only the practical driving test; no extra theory exam is required, because the B1 theory already covers it.
- Reason: Old text said 'a full new licence path is needed'. That is the wrong rule: the B1 holder is exempt from theory and sits only the driving test. The statement is false because it names a theory exam instead of the practical one.

## Class B

| qid | row | Old | New | Reason |
|---|---|---|---|---|
| ee0ae963d7 | 6009 | On such motorcycles the passenger must wear a helmet too. | On a motorcycle without a safety cell and restraints, the passenger must wear a helmet too. | 'On such motorcycles' pointed to another statement. |
| fa8f404a78 | 6100 | Motorcycle boots avoid loose laces, not add double ones. | Motorcycle boots have no loose laces at all, so they do not use double laces. | Broken grammar ('avoid loose laces, not add double ones'). |
| dcdba768e2 | 6101 | Soles are made of resistant but not steel material. | The sole is tough and non-slip, but it is not made of steel. | Awkward wording ('resistant but not steel material'). |
| 743b32d7e5 | 6149 | AM validity abroad is a different matter: the licence is not simply valid across the EU for 14-year-olds. | At 14 the AM licence is valid for mopeds only in Italy; other EU countries need not recognise it until the holder turns 16. | Old text only said validity abroad 'is a different matter' without giving the rule. |
| abdd8dfe3f | 6172 | A2 power limit is 35 kW, and not derived from more than double power. | A2 allows up to 35 kW, not 25, and the motorcycle must not derive from a version with more than double the power, not triple. | Telegraphic and hard to follow. |
| b2bf301ad0 | 6173 | Going from A2 to A needs two years with A2 at 20; neither AM nor age over 24 is required. | Moving from A2 to A needs only two years with A2, so it is possible from age 20; neither an AM licence nor being over 24 is required. | 'needs two years with A2 at 20' was unclear. |
| beb1a80e7a | 6239 | BE can be done with B, and the age is not 21. | BE can be taken together with B, but the minimum age is 18, not 21. | Old text said the age 'is not 21' without giving the real one. |
| f0e491c9f5 | 6241 | An expired licence means the holder is driving unlicensed, so it is withdrawn. | A licence whose validity has expired is withdrawn on the spot and returned once it is renewed. | Old text called it 'driving unlicensed', which is a different offence and confuses the reason. |

## Notes

- Row 6261 (e6f6b2c90a): the Why is correct but could add that the trigger is three offences of at least 5 points within twelve months. Left unchanged.
- Row 6298 (834ba5f96b): correct; loss of moral requirements leads to revocation, which the text does not say. Left unchanged.

## Verification

Second SME pass. Each fix was read against the statement, the answer key and the audited Italian Why. No row in 6000..6299 has a figure (the `figure` column is 0 for all 300), so no figure check applies here.

### Fixes re-checked (10)

| qid | row | Verdict |
|---|---|---|
| 93fbd5e778 | 6163 | Correct. A1 starts at 16; the passenger needs only a seat on the registration document. Agrees with the answer (FALSO) and the Italian Why. |
| b15af12c02 | 6199 | Correct. The B1 theory counts for B; only the driving test on a car is taken. Agrees with the Italian Why. |
| ee0ae963d7 | 6009 | Correct. |
| fa8f404a78 | 6100 | Correct; consistent with row 6095. |
| dcdba768e2 | 6101 | Correct. |
| 743b32d7e5 | 6149 | Correct. Other EU states may refuse an AM licence held under 16. Kept as written. |
| abdd8dfe3f | 6172 | Correct; consistent with row 6165. |
| b2bf301ad0 | 6173 | Correct; consistent with rows 6169 and 6182. |
| beb1a80e7a | 6239 | Correct. Minimum age for BE is 18. |
| f0e491c9f5 | 6241 | Correct. Expired validity means withdrawal until renewal, not driving unlicensed. |

Wrong fixes: 0. Both Class A calls stand.

### Unchanged entries checked for missed Class A (40)

Rows 6036, 6044, 6083, 6122, 6127, 6129, 6150, 6153, 6156, 6161, 6162, 6164, 6174, 6177, 6181, 6184, 6186, 6187, 6190, 6195, 6196, 6197, 6198, 6205, 6211, 6214, 6216, 6217, 6234, 6236, 6245, 6248, 6261, 6268, 6276, 6277, 6283, 6288, 6290, 6299. The other unchanged checked rows were also read for polarity against the answer key; none contradicts it.

Missed Class A: 0.

One more Class B found and added to `fix-20.json`:

| qid | row | Old | New | Reason |
|---|---|---|---|---|
| 03ad22cf2e | 6216 | With B, trailer rules cap the combination at 3,500 kg (or 4,250 kg with code 96). | With B a trailer over 3,500 kg can never be towed. If the trailer is over 750 kg, the combination must stay within 3,500 kg, or 4,250 kg with code 96. | Old text applied the 3,500 kg cap to every trailer. With a light trailer (up to 750 kg) plain B already allows up to 4,250 kg (rows 6201, 6208). Now matches the Italian Why. |

### Notes

- Row 6288 (7d75e546ef): the Why follows the answer key (suspension for driving a seized vehicle). Art. 213 as amended in 2018 provides revocation. Same open answer-key question as in the Italian audit, part 20; not a Why defect. Left unchanged.
- Rows 6261 and 6298: agree with the first auditor, left unchanged.

### Final counts

| Count | Value |
|---|---|
| Checked entries audited | 279 |
| Class A | 2 |
| Class B | 9 |
| Fixes in fix-20.json | 11 |
| Wrong fixes corrected | 0 |
| Missed Class A | 0 |

Class B is 9 in a sample of 300, above the D-13 limit of 6; all 9 have a fix in the fix file.
