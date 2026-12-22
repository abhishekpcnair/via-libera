# Why (English) audit, part 23

## Scope
- `content/quiz.json` rows 6900..7138 (0-based), only rows with checked=1: 235 statements (4 rows skipped, checked=0).
- Text audited: `content/lang/en/why.json`, read-only. Every entry in scope was read against its statement and answer, not a sample.
- Chapter 24: overturning on bends, ABS, tyre pressure, tread and tubeless tyres, winter tyres and chains, wheel change, brakes, fire after a crash, windows, suspension, shock absorbers, steering, exhaust, and two-wheeler emergency switch, chain and fluid levels.

## Counts
| Class | Count |
|---|---|
| A (contradicts the answer or the rule, or misdescribes the figure) | 0 |
| B (unclear plain English, or explains a different statement) | 9 |

Fixes written to `fix-23.json`: 9.

## Figure rows checked
None. No row in this range has a figure (figure = 0 on all 239 rows), so no SVG had to be opened.

## Class A
None found. Every Why in scope agrees with its VERO/FALSO answer and states the right rule.

## Class B
- `a40a1675fa` (row 7002, FALSO): "In caso di frenata di emergenza, il conducente deve inserire rapidamente la retromarcia"
  - Old: Engaging reverse while moving can damage the gearbox and is wrong.
  - New: In an emergency you brake hard with the brake pedal. Reverse cannot be engaged while the car moves forward, and trying to would damage the gearbox.
  - Reason: the old text said only that reverse 'is wrong' and never said what to do instead.
- `a2bd80135b` (row 7006, VERO): "Una frenatura poco efficiente o squilibrata può essere causata dalla differente pressione di gonfiaggio dei pneumatici dello stesso asse"
  - Old: Different pressures on one axle brake unevenly.
  - New: Two tyres on the same axle at different pressures grip the road differently, so one side brakes more than the other.
  - Reason: the old sentence ('different pressures ... brake unevenly') was not readable English.
- `236f58006b` (row 7008, VERO): "Una frenatura poco efficiente o squilibrata può essere causata dal carico eccessivo o mal ripartito"
  - Old: An overloaded or badly distributed load affects braking.
  - New: Too much load makes the braking distance longer; a badly spread load makes some wheels brake more than others.
  - Reason: 'an overloaded load' was unclear and the effect on braking was not said.
- `e86db480be` (row 7022, FALSO): "Su discese molto ripide è bene viaggiare con il freno a mano inserito parzialmente"
  - Old: The handbrake must not be used on descents; use engine braking.
  - New: Driving with the handbrake partly on overheats the brakes and wears them out. On a steep descent use a low gear and the engine's braking.
  - Reason: the old text said the handbrake 'must not be used on descents', which reads as if it also applied to a parked vehicle.
- `ffdbe891ac` (row 7040, VERO): "Un veicolo con sospensioni inefficienti può avere come conseguenza l’anomalo orientamento dei proiettori anabbaglianti"
  - Old: Suspension fault can change vehicle attitude and headlight aim.
  - New: With faulty suspension the vehicle no longer sits level, so the dipped headlights point too high or too low.
  - Reason: 'vehicle attitude' is jargon and the sentence was missing words.
- `5cded8c0f6` (row 7084, FALSO): "Il volante deve essere impugnato nella sua parte bassa, con entrambe le mani sotto le razze"
  - Old: Hold the wheel by the sides, hands at the top, not under the spokes.
  - New: Hold the wheel with both hands on its upper half, one on each side (the 9:15 or 10:10 position), not low down under the spokes.
  - Reason: 'by the sides, hands at the top' contradicted itself.
- `b5895b8d4a` (row 7102, FALSO): "La manomissione dell’impianto di scarico non comporta alcuna sanzione, purché si circoli solo nei centri urbani"
  - Old: Tampering is penalised everywhere, not just outside towns.
  - New: Tampering with the exhaust is punished everywhere, in towns as well as outside them.
  - Reason: the old text said 'not just outside towns', while the statement is about driving in towns; it read as an answer to a different statement.
- `99f0d142dc` (row 7112, FALSO): "L'interruttore di emergenza posto sul cavalletto laterale, serve per spegnere il motore del motociclo sulle strade in pendenza"
  - Old: The side stand sensor is different from the emergency switch.
  - New: The emergency switch is on the handlebar, not on the side stand. The stand has its own separate safety sensor.
  - Reason: the old text did not say where the emergency switch is, so it did not show why the statement is false.
- `c2829c8b7e` (row 7123, FALSO): "Nei veicoli a motore a due ruote, la catena di trasmissione non necessita di lubrificazione perché è realizzata in acciaio autolubrificante"
  - Old: Chains need lubricating; there is no self-lubricating steel in the rule.
  - New: The chain does not lubricate itself: it must be lubricated regularly, or it wears quickly and can break.
  - Reason: 'no self-lubricating steel in the rule' was unclear; no rule is involved.

## Notes
- Left as is, correct but thin (they restate the answer in a few words): `8c2048099d` (row 7127, chain tension), `ec05706f3a` (row 7047, suspension and steering), `1d7209966c` (row 6951, "ruotino": the Why says the limit is lower than 120 km/h without giving the figure).
- `9c8a302013` (row 6960, FALSO) says the parking brake is not for braking while moving, and `4ac5803cac` (row 6994, VERO) says it also serves in emergencies. Both match their answers; the pair is only worth knowing about if the two are ever shown together.

## Verification
Second SME pass over rows 6900..7138.

- Scope confirmed: 239 rows, 235 with checked=1, 4 skipped (rows 6911, 6990, 7014, 7029). Figure = 0 on every row, so there is no figure row to check in this part.
- All 9 fixes re-read against statement and answer. 8 stand as written. 1 corrected in `fix-23.json`:
  - `a40a1675fa` (row 7002, FALSO): the fix said "Reverse cannot be engaged while the car moves forward", which is not true as a fact (it can be forced, and that is what does the damage). New: "In an emergency you brake hard with the brake pedal. Engaging reverse while the car moves forward does not stop it and would damage the gearbox."
- Unchanged entries: all 226 were read against statement and answer (the task asked for 40). Missed Class A: 0. Points looked at closely and found correct: 6938 and 6939 (studded tyres, chains on 4x4), 6941 (winter tyres and speed limits), 6951 and 6952 (ruotino), 6986 and 6989 (low pressure wear and heating), 6997, 7001 and 7075 (servo and power steering with engine off), 7072 and 7081 (pull towards the punctured wheel), 7078 and 7082 (steering vibration, front wheels), 7098 (silencer), 7129 (sprockets and type approval), 7130 and 7136 (oil level check on a motorcycle).
- 1 Class B added:
  - `b251efde69` (row 6948, FALSO): "Per smontare una ruota da sostituire bisogna togliere i bulloni, prima di sollevare il veicolo con il martinetto (cric)"
    - Old: Loosen the bolts first with the wheel on the ground, then lift.
    - New: Before lifting you only loosen the bolts, with the wheel still on the ground. You take them out after the vehicle is raised on the jack.
    - Reason: the old text gave the same order as the statement (bolts, then lift) and did not say that loosening is not removing, so it read as if the statement were true.

Final counts after verification: checked 235, Class A 0, Class B 10, fixes in `fix-23.json` 10, wrong fixes corrected 1, missed Class A 0.
