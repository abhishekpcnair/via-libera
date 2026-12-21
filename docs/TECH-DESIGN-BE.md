**English** · [Italiano](it/TECH-DESIGN-BE.md)

# Tech design: back end (model, store, content, CI)

Owner: Back-end engineer. Covers `src/model`, `src/store`, `tools/`, `.github/workflows`. Decisions cited as D-nn are in `DECISIONS.md`.

## 1. Ground rules
- `src/model` is pure TS: no DOM, no Dexie, no `Date.now()`, no `Math.random()`. Every entry point takes `clock: {now: number; tzOffsetMin: number}` and `rng: () => number` (seeded in tests and in the simulator). `dayOf(ts, clock)` is the only date function. Elapsed time is clamped at 0, so a changed device clock cannot give a negative interval.
- The model returns codes and numbers, never sentences. Example: `{reason: "share", chapter: 13, rank: 1}`. The UI turns them into text through `t()`.
- The answer log is the only truth. `replay(B, priors, events, clock)`, with events sorted by (ts, sid, seq), is the only definition of engine state. The live state is updated one answer at a time and must equal a replay (property test). `itemState` is a cache.
- Progress is keyed by `qid`. An event with an unknown `qid` or an unknown mode is kept and ignored.

## 2. Shared types (`src/model/types.ts`)
```ts
type Qid = string;                       // 10 hex chars
type Row = [ch: number, text: string, ans: 0|1, fig: number, sub: number, qid: Qid];
type Mode = "c"|"d"|"p"|"w"|"g"|"f"|"x"|"r"|"s";   // "c" = knowledge check (new). Old codes v, k, t, sd are not written.
interface Ev { sid: string; seq: number; qid: Qid; ok: 0|1; ms: number; changed: 0|1|2; mode: Mode; ts: number; dk?: 1 }  // dk = "Non lo so"
// Session {id, day, mode, activeMs, n, testId?, startedAt?, deadline?, abandoned?}
// Test {id, date, errors, secs?, aided?, order?}
interface Gauss { mu: number; v: number }
interface Clock { now: number; tzOffsetMin: number }
```

## 3. v0.1 port (`src/model/legacy/` plus shared modules)
Ported one-to-one from `patente-web.html`. Frozen after v0.1: it is the parity target and the baseline the new engine must beat.

| Module | Functions |
|---|---|
| `bank.ts` | `indexBank(raw): Bank`, `subKey(c, s)` |
| `marks.ts` | `markSplit(text, lang)`, `markUnits(text)`, `readingCause(row, B)` |
| `draw.ts` | `examDraw(B, rng)`, `pickFrom`, `siblings`, `smartDraw(B, m, ci, n, rng)` |
| `legacy/rates.ts` | `chapterRates(B, ev, now)`, `passChance(B, pc)`, `theilSen(pts)` |
| `legacy/mistakes.ts` | `buildMistakes(B, ev, cards, prefs, now)` (`LADDER` = 1/3/7/14/30 days stays here; `cards` is passed only by the parity test) |
| `legacy/model.ts` | `buildModel(B, ev, sessions, cards, tests, prefs, now): LegacyModel` |
| `legacy/plan.ts` | `todayPlan(B, m, rng)`, `dayState`, `revisionSuggestions(B, m)`, `timeLeft(B, m)` |
| `milestones.ts` | `milestones(B, input): Mile[]`, `currentMile(miles)` |

- `flatten` and the outbox go away: the store writes each answer at once.
- `examDraw`: 30 items by the quota table; in a quota-2 chapter the two items come from different subtopics and different figures (D-32).
- Gate: all checks of `modeltest.js` and `guidecheck.js`, rewritten as Vitest. The port PR maps each old check name to its case; the Tester reports the count.
- **Golden parity** (D-36): `tools/golden.mjs` runs the original page code in a Node `vm` (with `Math.random` and `Date.now` stubbed) on 20 synthetic simulator histories and writes inputs and outputs (block ids, modes, sizes, E, milestone) to `tests/model/golden/`. No source code or personal data enters the repo. CI compares the port against them; random draws are compared as sets under quota, deterministic blocks exactly.
- The owner-history run stays local (`PARITY_DB=<path>`); the Tester records its output hash.

## 4. New engine (v0.2)

### 4.1 `ability.ts`: Bayesian IRT with hierarchical shrinkage
```ts
interface Ability { g: Gauss; ch: Gauss[]; sub: Record<string, Gauss>; read: Gauss; day: string }
initAbility(B): Ability
pCorrect(a: Ability, it: ItemView): number                     // posterior mean, clamped to [0.02, 0.98]
update(a: Ability, item: Gauss, it: ItemView, ev: Ev): { a: Ability; item: Gauss }
decay(a: Ability, days: number): Ability
sampleTheta(a: Ability, rng): Ability                          // for Thompson sampling
replay(B, priors, evs: Ev[], clock): { a: Ability; items: Map<Qid, ItemState> }
```
- Skill is a sum of offsets: `θ = g + ch[c] + sub[c:s]`. `ch` and `sub` have zero-mean Gaussian priors (sd 0.7, 0.5). `g` has sd 1.0 and a mean `g.mu` that carries the baseline: it starts at the value that gives a new learner a mean P(wrong) of 0.2, and the SME and BE re-set it at v0.2 from the simulator's novice persona (D-19).
- `logit P = θ − b_i + trap_i · read`. `trap_i` is 1 when `markSplit` finds a negation, absolute or limiting word. `read` is the reading skill; a changed-to-wrong answer (`changed = 1`) counts double for it.
- Update: one extended-Kalman step per answer over the diagonal Gaussians; means and variances both move.
- Item difficulty: `b_i = b0_i + δ_i`, with `δ_i ~ N(0, 0.25)` updated in the same step. `δ` ships only if the v0.2 ablation shows a gain (D-22).
- `decay` widens variances per idle day (capped at the prior).
- Review answers (`r`, `s`) update FSRS and `δ_i`, not θ.
- **"Non lo so"** (`dk`) updates θ as "does not know" and is never a reading slip. It is not a mistake: the item enters review labelled "new to you" (D-06).

### 4.2 Difficulty priors (`content/priors.json`)
```ts
interface Priors { version: number; items: Record<Qid, [b0: number, trap: 0|1]> }
```
- The formula, features and weights are in `EXAM-AND-CONTENT.md` section 6, which is the only spec. `b0` is centred at 0 and clamped to ±1.5.
- Source of the ratings: `content-src/sme-ratings.json`, `{"c:s": {r, why}}`, 656 entries, `r` from 1 to 5, owned by the SME.
- `trap` is 1 for the neg, abs and lim classes.

### 4.3 `fsrs.ts`
```ts
interface Mem { s: number; d: number; last: number; due: number; reps: number; lapses: number }
grade(ev: Ev, pace: Pace): 1|2|3                // wrong = Again; right but changed or slow = Hard; right = Good
review(m: Mem | null, g: 1|2|3, clock, p: FsrsParams): Mem
retrievability(m: Mem, clock): number
refit(reviews: ReviewLog[], p: FsrsParams): FsrsParams
```
- Scheduler: `ts-fsrs` (MIT, pinned) behind this wrapper, default weights, target retention 0.9. It stays only if it adds less than 15 KB gzip; otherwise the two formulas are ported with its test vectors.
- "Slow" compares time per character with the learner's median, and is never used in the learner's first 100 answers.
- Tracked: every item answered wrong at least once (plus "new to you" items). Tracking is per item; `decay` covers subtopics.
- Closed at stability ≥ 21 days with right answers on 3 different days, or 2 right answers plus 1 right answer on a sibling with the opposite answer.
- `refit` is off in v1 unless the ablation shows a log-loss gain for the fast-forgetter persona. If it ships it runs inside `replay` at fixed event counts (300, then every 100), so state stays a pure function of the log.
- Item recall joins skill. The formula is chosen on the simulator between `R + (1 − R)·σ(θ − b)` and `max(σ(θ − b), 0.5 + 0.5·R)`; the tracked-items gate in TEST-PLAN section 5 decides.

### 4.4 `expected.ts`
```ts
chapterPWrong(B, a, items, clock): number[]     // mean over ALL bank items of each chapter
expectedErrors(pw: number[], quota: number[]): number            // E = Σ quota_c · pw_c
errorDist(pw, quota): number[]                  // Poisson-binomial over 30 draws
passChance(pw, quota, max = 3): number
expected(B, a, items, clock, rng, n = 200): { mid: number; lo: number; hi: number }   // 10th–90th percentile over sampled θ
```
- The 30 draws follow the quota exactly. The legacy `passChance`, with its 5 size-weighted extras, stays in `legacy/` only.
- In E and pass chance P(correct) is floored at 0.5: at the exam the learner must answer, and a guess is right half the time.
- The UI shows a range whenever `hi − lo > 2` (D-04). `expected` is computed for Result, Today and Progress only.

### 4.5 `select.ts`
```ts
score(c: Candidate, ctx): number
buildPlan(B, st: EngineState, prefs, clock, rng, available?: (q: Qid) => boolean): Plan
nextCheckItem(B, a, asked: Qid[], rng, available?): Qid
type Reason = "share" | "due" | "explore" | "contrast" | "mock" | "rules" | "check";   // closed list
interface Block { id: string; mode: Mode; items: Qid[]; minutes: number; reason: Reason; chapter?: number; rank?: number; exam?: true }
```
- Score = expected drop in E per minute:
  `quota_c × share_sub × P(wrong) × gain(p) / seconds_i + β · sd(θ_sub)`.
  - `gain(p)` peaks at P(correct) ≈ 0.7 and scales with the learner's fitted learning rate.
  - A due review scores `quota_c × (1 − R) / n_c / seconds_i`.
  - `seconds_i` comes from the learner's median time, adjusted for figure and length.
- The block's `reason` is the largest term of its score (`share`, `due`, `explore`, `contrast`); `rank` is the chapter's rank by share of E.
- Thompson sampling: one `sampleTheta` draw per block; scores use the draw.
- Caps: 10 items per block; reviews ≤ 40% of slots; new items from at most 2 subtopics (when a subtopic runs out the block fills from the same chapter); one true `siblings` item for each false one (up to 20% of the block); no figure twice in a block; no qid again within 3 days unless due.
- Mock blocks use `examDraw`. Gap between mocks: 7 days until M2, 3 after M2, 2 from M4.
- `rules` blocks come from `revisionSuggestions`. A `check` block ("Finish the check") is step 1 while the check is partial.
- `nextCheckItem` (60 items): first one per chapter in quota order, then the subtopic with the largest `quota × variance`, and the item with `b` nearest θ.
- **The day's plan is built once** and stored in `kv.plan` with its day and seed (hash of the day and the event count at build time). It is rebuilt only on a new day, a finished step, a minutes or date change, or a restore (D-21). Check answers count toward day one.

### 4.6 `goals.ts`
```ts
learningCurve(series: [answers: number, E: number][]): Curve     // E(n) = floor + (E0 − floor)·exp(−n/N0)
hoursNeeded(st, curve, targetE = 1.8): { lo: number; mid: number; hi: number; firstGuess: boolean }
planGoal(st, prefs, clock): GoalStatus
dailyTarget(dayMinutes: number[], budget: number, secs: number): { answers: number; minutes: number }
type GoalStatus =
  | { kind: "noDate"; lo: string; hi: string }
  | { kind: "onTrack"; date: string }
  | { kind: "unreachable"; date: string; planned: number; effective: number; addMinutes?: number; moveTo: string }
  | { kind: "past"; date: string }
```
- `targetE` is a constant: the bar never moves. "Ready" and "Book the exam" are defined in D-05.
- `N0` is a default taken from the simulator until 5 study days exist (`firstGuess: true`: the UI shows the wide range and no single date), then fitted with `theilSen` on log(E − floor).
- **Effective minutes** (D-09): once 5 study days exist, the lower of the setting and the measured daily mean over the last 14 calendar days (skipped days count 0). `planGoal` judges reachability on effective minutes and returns both numbers.
- `unreachable` when `hi` hours do not fit into days left × effective minutes. `addMinutes` is rounded up to 5 and omitted when the new total would pass 120. `moveTo` is always present. So there are one or two options, never zero.
- `prefs.goalKeptAt` records "Keep my plan"; the status stays `unreachable`.
- `dailyTarget`: the 20th percentile of the last 14 active days, never above the budget (0.8 × budget before 5 days).

### 4.7 `milestones.ts`
Ids `M0`–`M5`; names are i18n keys. E and chapter rates come from `expected.ts`. Thresholds (D-20):
- `M0` Check: the check is finished, or ended early with 25 answers or more.
- `M1` Trap words: the ported rule.
- `M2` All topics: 7% for the five quota-2 chapters, 10% elsewhere.
- `M3`, `M4`: as ported.
- `M5` Book the exam: E ≤ 1.8, `hi` ≤ 3.0, and the last 3 mocks, on 3 different days, each with 2 errors or fewer.

### 4.8 `view.ts`: what the UI reads
Typed selectors over the engine state, agreed with FE before v0.3: `resultView`, `todayView`, `debriefNext`, `mistakesView`, `progressView`, `hasWhy(qid, lang)`. The UI never calls `replay` or `buildPlan`.

## 5. Store (`src/store`, Dexie)
| Table | Key and indexes | Row |
|---|---|---|
| `events` | `++id, &[sid+seq], qid, ts, day` | `Ev` + `day` |
| `sessions` | `&id, day` | `Session` + `done` |
| `tests` | `&id, date` | `Test` |
| `prefs` | `&key` | `{ key, value, ts }` |
| `words` | `&word` | `{ word, n, q, d, own, ts }` |
| `itemState` | `&qid, due` | `{ qid, delta: Gauss, mem }` (cache) |
| `kv` | `&key` | `schema, engine, ability, plan, checkState, liveSession, lastBackupAt, persist, bank` |

No `cards` table and no `deviceId` (D-22, D-24).

### Contract with the UI (D-21)
```ts
openStore(): Promise<Engine>
engine.getState(): Snapshot            // immutable; { version, events, sessions, tests, prefs, words, ability, items, plan, checkState }
engine.subscribe(cb: () => void): () => void
engine.answer(ev: Ev): void            // sync swap of the snapshot, then one Dexie transaction
engine.amendLastCheckAnswer(ev: Ev)    // the check's "Change my last answer", live check session only
inspectBackup(file: unknown): BackupInfo    // answers, last date, new sessions, problems; no writes
importBackup(file: unknown): Promise<ImportReport>   // merge only
exportBackup(): Promise<BackupV1>
resetAll(): Promise<void>              // Dexie and the localStorage mirrors
```
- `openStore()` loads once into memory. `answer` applies one `update()` step to the cached ability, swaps the snapshot, then writes one transaction (event, session, `itemState`, `kv.ability`). A failed write rolls the snapshot back and raises a store error.
- Full replay only after an engine or bank change, or an import.
- **One writer**: a Web Lock is taken at start. A second window gets a "locked" state and writes nothing. On `versionchange` the old tab closes its database and reports "reload needed".
- `checkState` is `none`, `partial` or `done`.
- `navigator.storage.persist()` is called by the FE (`platform/`), once when the Result is shown; the answer is stored in `kv.persist`.

### Migrations (`src/store/migrate.ts`)
- `db.version(n).stores(...).upgrade(tx => ...)`. Additive only from the first deployed tag (v0.5.0); before that the schema may be reset.
- A change to `kv.engine` or the bank version (manifest hash of `quiz.json` plus `priors.json`) clears `itemState` and `kv.ability`, then runs `replay`.
- Each deployed schema version has a fixture database in `tests/store/fixtures/`; every upgrade path is tested with `fake-indexeddb`, including a blocked upgrade and a database newer than the app.

## 6. Backup (`src/store/backup.ts`)
```json
{ "format": "via-libera-backup", "version": 1, "app": "0.2.0", "exportedAt": 0, "bank": "ab-2021",
  "sessions": [], "events": [["sid", 0, "qid", 1, 4200, 0, "p", 1766000000000, 0]],
  "tests": [], "prefs": { "minutes": { "v": 30, "ts": 0 } }, "words": {} }
```
- Event tuple: `[sid, seq, qid, ok, ms, changed, mode, ts, dk]` (9 fields). `day` lives on the session.
- No derived data, no device id, no cards. `migrateBackup(file)` is a chain of pure v(n) → v(n+1) steps.
- **File-level faults** (not JSON, wrong format, truncated, a newer `version`) refuse the whole file; nothing is written.
- **Session-level faults**: a session with a bad event is skipped and counted; the report says so in plain words.
- Merge rules, copied from `server.py`:
  - **`append_log`**: a session id already in the store is skipped whole, so importing twice changes nothing. One exception: if the incoming copy has more answers (a crash cut the local one), it replaces that session.
  - **Validation**: `qid` 1–40 chars, `ok` 0/1, `ms` ≥ 0, `changed` 0/1/2, `dk` 0/1, `mode` in the `Mode` list or kept as unknown, `ts` > 0, session `day` a real date.
  - **`merge_prefs`**: key by key. A map value (`hidden`, `revised`, `whyFlag`, `noteHide`) merges key by key; `null` removes; anything else replaces. A key is applied only when its `ts` is newer.
  - **`tests`, `words`**: upsert by id; newer `ts` wins.
- There is no "replace" mode: Reset then Restore covers it.
- After import: rebuild the caches with `replay`, then rebuild the plan.
- A golden backup with a `dk` event is in `tests/store/fixtures/` from v0.1.

### Legacy `db.json`
`tools/legacy-to-backup.mjs` (Node, not in the app) turns the owner's `db.json` into a normal backup file. It is used for the local owner-history run only.

## 7. Content pipeline
`npm run content:build -- --src ../patente-src/bank` writes `content/`, which is committed. `npm run content:check` validates the committed files and needs no source folder (CI runs it). Copying and hashing `content/` into `dist/content/` is a Vite build step that reads only `content/`.
1. **Bank**: read `quiz.json`; drop the 146 rows not matched to the 2021 list; dedupe from `content-src/dedupe.json` (qid → kept `chapter:subtopic`, chosen by the SME). Fail on a duplicate qid that is not listed or whose text or answer differs, a bad answer, a missing figure, a chapter count other than 25, a quota sum other than 30, or a row count other than 6,984 (3,504 true).
2. **Emit**: `quiz.json`, `img/` (lossless), `manifest.json` (bank version, the three counts, `listCheckedOn`, the packs each milestone requires, sha256 per file).
3. **Language packs**: `lang/en/{meaning,why,gloss,topics}.json` from the bank and `content-src/`; `lang/it/{why,notes,traps}.json` and `lang/en/notes.json` from `content-src/` (checked by the SME). `bank/notes.json` is never read. `meaning`, `why.en` and `why.it` must cover 100% of the 6,984 ids and no other id; `gloss` is exempt. A pack not yet required by the manifest is skipped.
4. **Priors**: features plus `content-src/sme-ratings.json` → `priors.json`. Fail if a subtopic has no rating.
5. **Polarity check**: flags every Why whose wording disagrees with the answer key, for SME review.
6. **Privacy guard**: never reads `deck.psv`, `progress.json` or `data/`. The `check` job scans the whole repo tree and fails on "SIDA", "Revenge" or "Past mock" outside `docs/`.
7. Sorted keys: the same input gives byte-identical output.

## 8. Simulated learners (`tools/simulate`)
```ts
simulate(opts: { seed: number; persona: Persona; days: number; minutes: number; policy: "legacy" | "engine" }): { events: Ev[]; tests: Test[]; truth: Truth }
```
- Truth: hierarchical θ*; item `b* = b0 + N(0, 0.5)`, so the shipped priors are imperfect; a reading slip rate; guessing on true/false; a gain per exposure; power-law forgetting (not the FSRS curve); skipped days; lognormal answer times. The check counts toward day one.
- Personas, learner counts, metrics, limits and where they run: **`TEST-PLAN.md` section 5** is the only definition. The Tester owns `tests/calibration/personas.ts` and the held-out seeds.
- v0.2 delivers an ablation table (full engine, then each part off: item δ, FSRS refit, Thompson sampling, reading skill, idle decay). A part with no gain beyond seed noise is switched off for v1.
- Vitest benches on a 20,000-event fixture: `replay`, `buildPlan`, one `update`, `expected` (budgets in PRD section 5).

## 9. CI (`.github/workflows`)
| File | Trigger | Concurrency | Jobs |
|---|---|---|---|
| `pr.yml` | `pull_request` (all) | `pr-${{ github.ref }}`, cancel older | `changes` (path filter) → `check` on ubuntu when code paths changed: `npm ci` (setup-node 22, npm cache), typecheck, lint, Vitest `model` and `store` projects and benches, `content:check`, `vite build`, size check; `calibration-quick` (40 learners, report only) when `src/model/**`, `content/priors.json` or `tools/simulate/**` changed → `gate` (always runs; passes at once on docs-only changes) |
| `main.yml` | `push` to `main`, code paths | per ref, cancel older | `check` → `build` → size check → upload the site as an artifact. No deploy. |
| `release.yml` | `push` tags `v*.*.*` | `release-${{ github.ref }}`, no cancel | `verify` → `smoke` → `windows` → `windows-smoke` → `publish` → `pages` |
| `e2e-manual.yml` | `workflow_dispatch` | per ref | all Playwright journeys, layout checks, the gate run; report as an artifact |
| `update-proof.yml` | `workflow_dispatch` | per ref | Windows update proof (D-08) |

- Code paths: `src/**`, `content/**`, `tools/**`, `tests/**`, `package*.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.*`, `index.html`, `public/**`, `src-tauri/**`, the workflow files.
- `gate` is the required status in branch protection.
- Default permissions `contents: read`; only `release.yml` gets write (contents, pages). Third-party actions are pinned by commit SHA.
- Playwright's Chromium is cached under `~/.cache/ms-playwright`, keyed by the Playwright version.

### `release.yml`
1. `verify` (ubuntu): the checks; tag = `package.json` version = `tauri.conf.json` version; the full gate run of TEST-PLAN section 5, with the gate table written to the job summary.
2. `smoke` (ubuntu): Playwright, Chromium only, journeys 1, 3 and 5 against `vite preview`.
3. `windows` (windows-latest): Rust cache, then `tauri-apps/tauri-action` with `--bundles nsis` and `releaseDraft: true`. It uploads the setup `.exe`, its `.sig` and `latest.json`. Installer size check (15 MB).
4. `windows-smoke` (windows-latest): silent install (`setup.exe /S`); assert files under `%LOCALAPPDATA%`, nothing in HKLM or Program Files, installer manifest `asInvoker`; start the app with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`; Playwright `connectOverCDP`; journey 1 (short), journey 3, and one practice block with outbound traffic blocked.
5. `publish` (ubuntu): needs `windows-smoke`; checks the three assets exist, then publishes the draft. Tags with `-rc.N` are marked pre-release, so the updater endpoint (`releases/latest/download/latest.json`) never offers them.
6. `pages` (ubuntu): deploys the web build to GitHub Pages for tags from v0.5.0 that are not `-rc`. This is the only deploy.

### `update-proof.yml`
Builds the tagged version and a second build with version +0.0.1 whose updater endpoint comes from a build-time variable and is served from a local folder. Installs the first, seeds 50 answers, takes the update, and asserts the version, the 50 answers and the same E. Run at v0.6 and at RC; the log goes in the test report.

### Updater key
- Made once during CI setup, on the owner's machine in WSL (a workflow cannot write repo secrets): `npx tauri signer generate -w ~/.tauri/via-libera.key`, with a random password.
- `gh secret set TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. The public key is committed in `src-tauri/tauri.conf.json`.
- The key and password are copied to the owner's local handoff folder before the first release tag. A lost key means installed apps can no longer update.
- `*.key` is in `.gitignore`. The `check` job fails if a file in the tree contains a minisign secret-key header.
- Secrets reach only `release.yml` and `update-proof.yml`; PRs from forks never see them.

### Release rules
- The web origin, base path (`/via-libera/`) and Dexie database name are frozen from the first deployed tag (v0.5.0); the Tauri origin and bundle identifier from 0.6.0. A move needs a release on the old address that prompts a backup first (D-25).
