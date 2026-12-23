# w5-r2 review: SME (v0.6 round 2: same-rule card, error review, booking, update and Help wording)

Read at `f5a4c68` (main), against round 1 (`w5-r1-sme.md`), D-55 to D-59, `docs/test-reports/v0.6-r1-fixes.md`,
`docs/PLAN.md`, `docs/reviews/parent-model-reuse.md` and the wave 4 reports. New since round 1: S0, W3, W5, W2.9 and
the release plan (`6fc217b..f5a4c68`). No file of Track E's learning code changed in that range (`booking.ts`,
`goals.ts`, `select.ts`, `content/` and the `sameRuleFor` body are as in round 1), so the round 1 pairing check on
`content/quiz.json` still holds as evidence.

## Verdict

- **Blockers: 2 (B1, B2).** Both are round 1 majors M1 and M2 on the same-rule card. The card ships on, with no flag.
  Round 1 asked for them before the v0.6.0 tag. They are not fixed, have no tests, and D-59 does not list them as
  open. D-59 R1 makes `v0.6.0-rc.1` the release candidate, cut "once round 2 passes", and `v0.6.0` follows it. A
  candidate must carry the learning content that will ship, so I hold both for the rc tag too.
- Majors: 2 (M1, M2).
- Minors: 4.
- The S0, W3 and W5 strings (round 1 m4) are confirmed in both languages, apart from M1 and the minors below.

**Way out (PO's choice, either one closes B1 and B2 for the rc):**
1. Fix B1 and B2 as below, with their unit tests. I then re-run the pairing check and confirm the D-56 heading.
2. Or put the card behind a flag, off for `v0.6.0-rc.1` and `v0.6.0`, in a D-56 amendment. The card then waits for
   the fix like `errSiblings` does.

## Blockers

### B1. The same-rule card often shows a statement on a different rule (round 1 M1, not fixed)

- **Where**: `src/app/api.ts:1032-1045` (`sameRuleFor`), called at `api.ts:1252-1258`. Heading `en.json:66`,
  `it.json:66`.
- **What**: the sibling is still any VERO statement of the same ministry subtopic, at random. Round 1 measured that 14%
  of the 19,100 figureless pairs share no content word, and most pairs do in broad subtopics ("Psicologia traffico"
  794 of 1,378). Example: a miss on the 60 km/h urban limit item can show "La velocità deve essere diminuita in caso
  di forte vento laterale".
- **Why it blocks**: the heading says "True, on the same rule" under a wrong verdict. When the link is not there, the
  learner looks for one that does not exist, which is the trap for the low-literacy and weak-Italian personas. My D-56
  confirmation was conditional on this fix ("Confirmed, but only with M1 fixed"). The card is content in my veto area,
  and D-56 is not confirmed while it shows unrelated rules.
- **Fix** (unchanged from round 1):
  - When the missed statement has a figure, prefer siblings with the same figure.
  - Otherwise rank by shared content words (Italian text, stop words out), and require at least one shared word.
  - If no sibling qualifies, return null. No card.
  - Unit test with both round 1 examples: the unrelated sibling is never picked.

### B2. The fallback pool can hand the learner the answer to an open mistake (round 1 M2, not fixed)

- **Where**: `src/app/api.ts:1043-1044` (`const from = unseen.length ? unseen : pool`).
- **What**: when every VERO sibling has been seen or shown, the card draws from the whole pool. That pool includes
  tracked mistakes that are not closed, and readings shown in the last 14 days.
- **Why it blocks**: D-06 closing needs spaced, unaided right answers. A reading that shows the answer to an open
  mistake shortly before it is due weakens that retrieval and can close it falsely. A false close changes the Mistakes
  count and the "Mistakes under control" stop, which are part of how a learner judges readiness. That is exam accuracy.
- **Fix**: in the fallback, leave out `tracked && !closed` items and items in `shownMap()`. If nothing is left, return
  null. Unit test: with every sibling an open mistake, there is no card.

## Majors

### M1. Italian Help names the Windows warning differently from the doc (and likely from Windows)

- **Where**: `src/i18n/it.json:271` (`settings.help.step2`): «PC protetto da Windows». `docs/WINDOWS.md:121` (IT
  section): "Windows ha protetto il PC". EN `en.json:271`: "Windows protected your PC".
- **What**: the app and the doc give two different titles for the same SmartScreen screen. As far as I know, Italian
  Windows 10 and 11 title it "Windows ha protetto il PC", as the doc says. Round 1 checked the doc's wording only;
  the Help string predates v0.6 but first reaches learners now, with the installer.
- **Why it matters**: this is the one step where a learner must recognise a warning screen and act against it ("Esegui
  comunque"). A title that does not match what is on screen makes a weak-Italian learner stop, or think the file is
  harmful. The button names ("Ulteriori informazioni", "Esegui comunque") are right.
- **Fix**: `it.json:271` to «Windows ha protetto il PC». The Tester confirms the title on the `v0.6.0-rc.1` Windows run
  (the SmartScreen screen cannot be captured on an unsigned runner build, so a note from a manual install on an
  Italian Windows is enough). Not a blocker for the rc. Needed before `v0.6.0`.

### M2. The SME majors are not tracked anywhere

- **Where**: `docs/DECISIONS.md` D-59 "Not changed" (and `docs/it/DECISIONS.md`), `docs/test-reports/v0.6-r1-fixes.md`
  "Not done here".
- **What**: both list the open round 1 majors of the Tester and UX, but not the SME's (M1 to M4). Round 1 M3 and M4
  (rule card title, opposite sibling always first) are conditions for turning on `TUNE.errSiblings`, and nothing
  records that.
- **Fix**: the PO adds to D-59 (both languages): SME M1 and M2 open for the v0.6.0 tag (B1, B2 here); SME M3 and M4 are
  conditions for `errSiblings` in v0.9, with my subtopic-to-note mapping in `content/lang/it/notes.json`.

## Minors

- **m1** `it.json:317` (`settings.help.updatesBody`): `\"Cerca aggiornamenti\"` uses straight quotes. Every other Italian
  Help string quotes a control with «» (`it.json:263`, `269`, `271`). Use «Cerca aggiornamenti».
- **m2** `en.json:317`, `it.json:317`: "To check now: About, then ..." / "Informazioni, poi ...". About is reached through
  Settings, and the doc says "Settings, then About" (`WINDOWS.md:75`, `142`). Optional: "Settings, then About, then
  \"Check for updates\"." / "Impostazioni, poi Informazioni, poi «Cerca aggiornamenti».". The PO's call: the line also
  sits in Help, one tap from Settings.
- **m3** `docs/WINDOWS.md:66` and `:139`: "once a day, at launch" / "Una volta al giorno, all'avvio". The updater also
  checks when the local day changes while the app stays open (D-59, hourly look). "once a day: at launch, or when a new
  day starts while it is open" would match the code. Small, but the doc claims each sentence is tested.
- **m4** `en.json:95` (round 1 m2, not fixed): "Same rules as your mistakes, new questions." English uses "statements".
  It ships off (`errSiblings`), so it can wait for v0.9.

## Strings confirmed (round 1 m4, D-53)

| Key | EN | IT | Ruling |
|---|---|---|---|
| `update.ready` | A new version is ready. | È pronta una nuova versione. | Confirmed |
| `update.install` / `update.notNow` | Update / Not now | Aggiorna / Non ora | Confirmed |
| `update.installing` | Updating. The app restarts by itself. | Aggiornamento in corso. L'app si riavvia da sola. | Confirmed |
| `update.failed` | The update did not finish. Your progress is safe. Try again later. | L'aggiornamento non è riuscito. I tuoi progressi sono al sicuro. Riprova più tardi. | Confirmed. "Safe" is true: the data sits in the WebView profile, which NSIS does not touch, and the store reopens on a failure after the close (`api.ts` `closeForUpdate`). The rehearsal's negative phase is its test |
| `update.check` / `update.checking` | Check for updates / Checking… | Cerca aggiornamenti / Controllo in corso… | Confirmed |
| `update.latest` | You have the latest version. | Hai già l'ultima versione. | Confirmed |
| `update.offline` | Could not check. Are you online? | Controllo non riuscito. Sei connesso a internet? | Confirmed. "connesso" follows `error.content` (`it.json:100`); the neutral form waits for the general gendered-strings pass |
| `update.readyVersion` | Version {version} is ready. | La versione {version} è pronta. | Confirmed |
| `settings.about.updates`, `settings.help.updates` | Updates | Aggiornamenti | Confirmed |
| `settings.help.updatesBody` | (see m1, m2) | (see m1, m2) | Confirmed in content: "once a day" and "never during a session" match `updater.ts` and D-54 |
| Help numbered steps (`it.json:260`, `269-273`) | | | Confirmed, apart from M1 (`step2`). «Mantieni», «Mantieni comunque» are Edge's Italian labels |

`docs/WINDOWS.md` now quotes the shipped strings in both sections (`:72-75`, `:141-142`).

## What I checked and found unchanged and right

- Booking (`booking.ts`, `goals.ts`): not changed since round 1. D-05 bar, D-34 abandoned mocks, n ≥ 30 and 3 distinct
  days stand. No booking rule uses `fresh` or `missedSubs`. My ruling #9 entry stays with the unseen-first draw.
- The same-rule card shows only after a wrong practice answer, never after "Non lo so", in the check or a mock
  (`api.ts:1252`). Its statement is `lang="it"` and EN users get the sibling's meaning. These parts are right; B1 and
  B2 are only about which sibling is drawn.
- `TUNE.errSiblings`, `TUNE.unseenDraw` stay off. The D-58 verdicts stand as accepted in round 1.
- The update notice never shows on day one or with the goal card (`Today.tsx` `NoticeSlot`), so it never pushes the
  exam-date warning out of the slot. That is the order I want: the goal card is about the exam, the update is not.

## Before the `v0.6.0-rc.1` tag (SME)

- [ ] B1 and B2 fixed with their unit tests, or the card off behind a flag by a D-56 amendment. Then I re-run the
  pairing check.
- [ ] M2: D-59 lists the SME majors.

Before `v0.6.0`: M1 (`it.json:271`, confirmed on an Italian Windows). Minors at the owners' pace.
Before `TUNE.errSiblings` may be turned on (v0.9): round 1 M3 and M4.
