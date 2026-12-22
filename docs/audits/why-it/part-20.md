# D-13 audit of the Italian Why, part 20

## Scope

- content/quiz.json "q" rows 6000..6299 (0-based), only rows with checked=1: 279 rows. 21 rows are not checked and were skipped (6034, 6037, 6125, 6148, 6160, 6179, 6203, 6207, 6208, 6209, 6213, 6235, 6244, 6257, 6260, 6274, 6278, 6284, 6292, 6293, 6294).
- Chapters: 18 (belts, child restraints, airbag, helmet, motorcycle clothing) and 19 (documents, plates, licence categories AM to BE, code 96, withdrawal, revision, revocation, suspension).
- Text audited: content/lang/it/why.json[qid]. Every entry was read against its statement and answer; none missing.

## Counts

| Class | Count |
|---|---|
| A (polarity, wrong rule, wrong figure description) | 1 |
| B (unclear Italian, or explains another statement) | 1 |
| C (style only, not fixed) | 4 |

Fixes written: 2 (fix-20.json).

## Figure rows checked

0. No row in this range has a figure, so there was no index.json entry or SVG to compare.

## Class A

### 93fbd5e778 (row 6163, answer FALSO)

Statement: "La patente di categoria A1 consente al conducente che ha meno di 18 anni di trasportare un passeggero, ma solo se lo stesso è maggiorenne"

- Old: "Non esiste una regola sull'età del passeggero. Il passeggero si può portare se il suo posto è previsto sulla carta di circolazione del motociclo."
- New: "Il passeggero non deve essere maggiorenne. Con la A1 si può portare un passeggero se il suo posto è previsto sulla carta di circolazione del motociclo."
- Reason: the first sentence states a rule that is not true. There is a rule on the passenger's age (children under 5 cannot be carried on two-wheeled motor vehicles, art. 170). The polarity was right; the new text only denies what the statement claims (passenger must be an adult).

## Class B

### b15af12c02 (row 6199, answer FALSO)

Statement: "Il titolare della patente di categoria B1 che intende conseguire la patente di categoria B dovrà sostenere solo un esame teorico integrativo"

- Old: "Per passare dalla B1 alla B non basta un esame di teoria integrativo. Bisogna fare il percorso previsto per la patente B, con la prova di guida."
- New: "Un esame di teoria non basta. Per passare dalla B1 alla B bisogna superare la prova di guida su un'autovettura."
- Reason: "il percorso previsto" is vague and does not tell the learner what is actually required. The point is the driving test, said directly.

## Class C (noted, not fixed)

- 667e626702 (row 6027): "funziona insieme a lei", slightly awkward pronoun for the belt.
- cdc74c77d5 (row 6095): says "pedali" where the statement says "pedivelle".
- 53e8654b9f (row 6256): "esame di guida" for "esame di idoneità tecnica" (simplified).
- 834ba5f96b (row 6298): correct, but could add that losing the moral requirements leads to revocation, not suspension.

## Verification

Second SME pass over rows 6000..6299.

### How it was checked

- Both fixes re-read against the statement, the answer key and the rule.
- Figure rows: column `figure` is 0 for all 300 rows, confirmed by script. No SVG to open.
- All 277 unchanged checked rows were read once for polarity. The 40 below were then checked in detail against the rule: 6001, 6003, 6029, 6036, 6039, 6044, 6050, 6055, 6078, 6083, 6101, 6122, 6128, 6135, 6149, 6150, 6155, 6161, 6169, 6172, 6177, 6186, 6187, 6196, 6198, 6205, 6211, 6214, 6216, 6217, 6231, 6234, 6236, 6239, 6248, 6261, 6268, 6276, 6281, 6290.

### Fixes re-checked: 2, both corrected

- 93fbd5e778 (row 6163): "Il passeggero non deve essere maggiorenne" also reads as "the passenger must not be an adult", which is a wrong rule. Now: "Non serve che il passeggero sia maggiorenne. ..." The rest is kept.
- b15af12c02 (row 6199): "Un esame di teoria non basta" says a theory exam is needed plus a driving test. The theory exam is the same for B1 and B, so the B1 holder takes only the driving test. Now: "Non serve un altro esame di teoria: quello della B1 vale anche per la B. Per passare alla B bisogna superare la prova di guida su un'autovettura."

### Class A missed: 2 (same wrong rule, fixes added)

Both state that with licence B the car and trailer together may not exceed 3,500 kg. That limit applies only to a trailer over 750 kg. With a light trailer the combination can reach 4,250 kg without code 96 (rows 6201 and 6208 say so). The answer polarity is right in both; the stated rule is wrong.

- 03ad22cf2e (row 6216, FALSO)
  - Old: "Con la patente B un rimorchio di oltre 3.500 kg non si può trainare. Il complesso non deve superare 3.500 kg, o 4.250 kg con il codice 96."
  - New: "Con la patente B un rimorchio di oltre 3.500 kg non si può trainare. Se il rimorchio pesa più di 750 kg, il complesso non deve superare 3.500 kg, o 4.250 kg con il codice 96."
- 592bc8d9f6 (row 6217, FALSO)
  - Old: "Con la patente B il complesso auto più rimorchio arriva al massimo a 3.500 kg, o a 4.250 kg con il codice 96. Per 4.500 kg serve la patente BE."
  - New: "Con la patente B e un rimorchio oltre 750 kg, il complesso arriva al massimo a 3.500 kg, o a 4.250 kg con il codice 96. Per 4.500 kg serve la patente BE."

### Noted, not fixed

- 7d75e546ef (row 6288): the Why follows the answer key (suspension for driving a seized vehicle). Art. 213 as amended in 2018 provides revocation. This is a question for the bank's answer key, not for the Why.

### Counts after verification

| Class | Count |
|---|---|
| A | 3 (rows 6163, 6216, 6217) |
| B | 1 (row 6199) |
| C | 4 |

Fixes in fix-20.json: 4. With them applied, no Class A is known to remain in this range.
